import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  TemplateRef,
  ViewChild,
  ViewContainerRef,
  inject
} from '@angular/core';
import { SafeUrl } from '@angular/platform-browser';

import { BaseModel } from '@models/base.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';

import { HTTableColumn, HTTableRouterLink } from '@components/tables/ht-table/ht-table.models';

@Component({
  selector: 'app-ht-table-link',
  templateUrl: './ht-table-type-link.component.html',
  styleUrl: './ht-table-type-link.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class HTTableTypeLinkComponent implements OnDestroy {
  @Input() element: BaseModel;
  @Input() tableColumn: HTTableColumn;

  @Output() linkClicked = new EventEmitter();

  /** Template rendered into a CDK overlay so the hover preview escapes the table's scroll container. */
  @ViewChild('graphPreviewTpl', { static: true }) graphPreviewTpl: TemplateRef<unknown>;

  private previewImageCache = new Map<number, SafeUrl>();
  private pendingPreviewLoads = new Set<number>();
  private previewLoadErrors = new Set<number>();
  private objectUrls: string[] = [];
  private overlayRef?: OverlayRef | undefined;
  private gs = inject(GlobalService);
  private cdr = inject(ChangeDetectorRef);
  private overlay = inject(Overlay);
  private vcr = inject(ViewContainerRef);

  onLinkClicked() {
    this.linkClicked.emit();
  }

  onActionClicked(link: HTTableRouterLink) {
    link.onClick?.();
    this.linkClicked.emit();
  }

  ngOnDestroy(): void {
    this.closePreview();
    for (const objectUrl of this.objectUrls) {
      URL.revokeObjectURL(objectUrl);
    }
    this.objectUrls = [];
  }

  /** Hover-in: prefetch the image and open the preview overlay anchored to the hovered link. */
  showPreview(link: HTTableRouterLink, event: MouseEvent): void {
    this.prefetchVisualGraph(link);
    if (!link.visualGraph?.enabled) {
      return;
    }
    this.closePreview();
    const origin = event.currentTarget as HTMLElement;
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(origin)
      .withPositions([
        { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -8 },
        { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: 8 }
      ])
      .withPush(true);
    this.overlayRef = this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      panelClass: 'graph-preview-overlay'
    });
    this.overlayRef.attach(new TemplatePortal(this.graphPreviewTpl, this.vcr, { $implicit: link }));
  }

  /** Hover-out: tear down the preview overlay. */
  hidePreview(): void {
    this.closePreview();
  }

  private closePreview(): void {
    this.overlayRef?.dispose();
    this.overlayRef = undefined;
  }

  prefetchVisualGraph(link: HTTableRouterLink): void {
    const graph = link.visualGraph;
    if (!graph?.enabled || !graph.taskId) {
      return;
    }

    if (this.previewImageCache.has(graph.taskId) || this.pendingPreviewLoads.has(graph.taskId)) {
      return;
    }

    this.pendingPreviewLoads.add(graph.taskId);
    this.previewLoadErrors.delete(graph.taskId);

    this.gs.ghelperBlob(SERV.HELPER, 'getTaskProgressImage', { task: graph.taskId }).subscribe({
      next: (blob) => {
        this.pendingPreviewLoads.delete(graph.taskId);
        const isImageBlob = !!blob?.type && blob.type.startsWith('image/');
        // Guard against HTML/JSON responses returned as blobs (auth errors, backend errors).
        if (!blob || blob.size === 0 || !isImageBlob) {
          this.previewLoadErrors.add(graph.taskId);
          this.cdr.markForCheck();
          return;
        }

        const objectUrl = URL.createObjectURL(blob);
        this.objectUrls.push(objectUrl);
        this.previewImageCache.set(graph.taskId, objectUrl);
        this.cdr.markForCheck();
      },
      error: () => {
        this.pendingPreviewLoads.delete(graph.taskId);
        this.previewLoadErrors.add(graph.taskId);
        this.cdr.markForCheck();
      }
    });
  }

  getVisualGraphPreview(link: HTTableRouterLink): SafeUrl | null {
    const taskId = link.visualGraph?.taskId;
    if (!taskId) {
      return null;
    }
    return this.previewImageCache.get(taskId) ?? null;
  }

  hasVisualGraphLoadError(link: HTTableRouterLink): boolean {
    const taskId = link.visualGraph?.taskId;
    return !!taskId && this.previewLoadErrors.has(taskId);
  }

  onVisualGraphImageError(link: HTTableRouterLink): void {
    const taskId = link.visualGraph?.taskId;
    if (!taskId) {
      return;
    }

    this.previewLoadErrors.add(taskId);
    this.previewImageCache.delete(taskId);
    this.cdr.markForCheck();
  }

  /**
   * TrackBy function for HTTableRouterLink items in an ngFor loop.
   *
   * This function helps Angular identify each item uniquely to optimize DOM updates
   * by avoiding re-rendering of unchanged items.
   *
   * Since HTTableRouterLink does not have a unique `id`, this function uses the
   * joined `routerLink` array as a unique key. If `routerLink` is empty, it falls back
   * to the `label`. If neither is available, it returns the index as a last resort.
   *
   * @param index - The index of the item in the iterable.
   * @param item - The HTTableRouterLink item.
   * @returns A unique identifier for the item (string, number, or index).
   */
  trackByFn(index: number, item: HTTableRouterLink): string | number {
    if (item.routerLink && item.routerLink.length) {
      return item.routerLink.join('-');
    }
    if (item.label) {
      return item.label;
    }
    return index;
  }
}
