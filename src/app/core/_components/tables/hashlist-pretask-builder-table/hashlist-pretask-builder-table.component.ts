import { HTTP_SKIP_ERROR_HEADER_CONFIG } from '@constants/http.config';
import { zCrackerBinaryListResponse } from '@generated/api/zod';
import { Subject, firstValueFrom, lastValueFrom, map, merge, of, switchMap, timer } from 'rxjs';

import { HttpHeaders } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  EventEmitter,
  Injector,
  Input,
  OnDestroy,
  OnInit,
  Output,
  inject
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';

import { JCrackerBinary } from '@models/cracker-binary.model';
import { HashTypeId } from '@models/id.types';
import { JPretask } from '@models/pretask.model';
import { FilterType } from '@models/request-params.model';
import { ResponseWrapper } from '@models/response.model';

import { JsonAPISerializer } from '@services/api/serializer-service';
import {
  CrackerHashtypeSupportService,
  SupportedCrackerBinaryIds,
  buildUnsupportedHashtypeMessage,
  filterSupportedCrackerVersions
} from '@services/crackers/cracker-hashtype-support.service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { RequestParamBuilder } from '@services/params/builder-implementation.service';
import { AlertService } from '@services/shared/alert.service';

import { HashlistPretaskBuilderDataSource } from '@datasources/hashlist-pretask-builder.datasource';

import { StaticChunkingMode } from '@src/app/core/_constants/tasks.config';
import { environment } from '@src/environments/environment';

@Component({
  selector: 'app-hashlist-pretask-builder-table',
  templateUrl: './hashlist-pretask-builder-table.component.html',
  styleUrls: ['./hashlist-pretask-builder-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class HashlistPretaskBuilderTableComponent implements OnInit, OnDestroy {
  @Input({ required: true }) hashlistId: number;

  /** Hashtype of the hashlist, tasks are only created with versions supporting it */
  @Input() hashTypeId: HashTypeId | null = null;
  @Input() hashtypeDescription: string | null = null;

  /** Emitted after at least one task is created, so the host can refresh its tasks table. */
  @Output() created = new EventEmitter<void>();

  dataSource: HashlistPretaskBuilderDataSource;
  pretasks: JPretask[] = [];

  readonly pageSizeOptions = [10, 25, 50, 100];

  readonly filterColumns = [
    { field: 'id', label: 'ID' },
    { field: 'taskName', label: 'Name' },
    { field: 'attackCmd', label: 'Attack command' }
  ] as const;
  selectedFilterColumn: (typeof this.filterColumns)[number] = this.filterColumns[1];
  readonly filterQueryFormGroup = new FormGroup({
    textFilter: new FormControl('', { nonNullable: true })
  });
  filterError: string | null = null;

  selectedPretaskIds = new Set<number>();
  isCreating = false;

  // This is a plain selector table (no ht-table), so it owns its own error messaging via
  // the aggregate result below. Suppress the global error dialog on its write/lookup calls.
  private readonly skipErrorDialog = {
    headers: new HttpHeaders(HTTP_SKIP_ERROR_HEADER_CONFIG)
  };

  private readonly serializer = new JsonAPISerializer();
  /** Picked version per cracker type, null if no version of the type supports the hashtype */
  private readonly crackerVersionByType = new Map<number, number | null>();

  /** Why tasks of the current create run could not be created, shown with the final failure message */
  private readonly failureReasons = new Set<string>();

  /** Lookup of the versions supporting the hashtype, started on the first create */
  private supportLookup: Promise<SupportedCrackerBinaryIds> | null = null;
  private readonly immediateSearch = new Subject<void>();

  private readonly injector = inject(Injector);
  private readonly gs = inject(GlobalService);
  private readonly alert = inject(AlertService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly crackerSupport = inject(CrackerHashtypeSupportService);

  constructor() {
    merge(
      this.filterQueryFormGroup.controls.textFilter.valueChanges.pipe(map(() => false)),
      this.immediateSearch.pipe(map(() => true))
    )
      .pipe(
        switchMap((immediate) => (immediate ? of(null) : timer(500))),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => this.applyFilter());
  }

  ngOnInit(): void {
    this.dataSource = new HashlistPretaskBuilderDataSource(this.injector);
    this.dataSource.pageSize = this.pageSizeOptions[0];
    this.dataSource.filterError$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((error) => {
      this.filterError = error;
    });

    // This datasource is driven manually (not bound to a mat-table), so we own connect/disconnect
    // ourselves. connect() exposes the row BehaviorSubject; loadAll() fills it. CollectionViewer is unused.
    this.dataSource
      .connect(null as never)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((rows) => {
        this.pretasks = rows;
        this.retainSelection(rows);
      });
    this.dataSource.loadAll();
  }

  ngOnDestroy(): void {
    this.dataSource.disconnect(null as never);
  }

  filter(): void {
    this.immediateSearch.next();
  }

  private applyFilter(): void {
    this.filterError = null;
    this.selectedPretaskIds.clear();
    const input = this.filterQueryFormGroup.controls.textFilter.value;
    if (input.trim()) {
      this.dataSource.loadAll({
        field: this.selectedFilterColumn.field,
        operator: FilterType.ICONTAINS,
        value: input
      });
    } else {
      this.dataSource.clearFilter();
    }
  }

  clearSearchBox(): void {
    this.filterQueryFormGroup.controls.textFilter.setValue('');
  }

  toggleSelectAll(checked: boolean): void {
    if (checked) {
      this.selectedPretaskIds = new Set(this.pretasks.map((pretask) => pretask.id));
      return;
    }

    this.selectedPretaskIds.clear();
  }

  togglePretaskSelection(pretaskId: number, checked: boolean): void {
    if (checked) {
      this.selectedPretaskIds.add(pretaskId);
      return;
    }

    this.selectedPretaskIds.delete(pretaskId);
  }

  isAllSelected(): boolean {
    return this.pretasks.length > 0 && this.selectedPretaskIds.size === this.pretasks.length;
  }

  /** Colors are stored without a leading '#' (see InputColorComponent), so re-add it and drop invalid values. */
  hexColor(color?: string | null): string | null {
    const hex = (color ?? '').trim().replace(/^#/, '');
    return /^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(hex) ? `#${hex}` : null;
  }

  onPageChange(event: PageEvent): void {
    let pageAfter = this.dataSource.pageAfter;
    let pageBefore = this.dataSource.pageBefore;
    let index = event.pageIndex;

    if (index > this.dataSource.index) {
      pageBefore = null;
    } else if (index < this.dataSource.index) {
      pageAfter = null;
    }

    if (event.pageSize !== this.dataSource.pageSize || index === 0) {
      index = 0;
      pageAfter = null;
      pageBefore = null;
    }

    this.selectedPretaskIds.clear();
    this.dataSource.setPaginationConfig(event.pageSize, this.dataSource.totalItems, pageAfter, pageBefore, index);
    this.dataSource.reload();
  }

  /**
   * Drops selected ids that are no longer among the loaded rows. The HTTP cache serves a stale list and then
   * re-emits the revalidated one, so clearing the whole selection here would wipe picks made in between.
   */
  private retainSelection(rows: JPretask[]): void {
    const loadedIds = new Set(rows.map((pretask) => pretask.id));
    this.selectedPretaskIds = new Set([...this.selectedPretaskIds].filter((id) => loadedIds.has(id)));
  }

  async createTasksFromSelection(): Promise<void> {
    const selectedPretasks = this.pretasks.filter((pretask) => this.selectedPretaskIds.has(pretask.id));

    if (!selectedPretasks.length) {
      this.alert.showErrorMessage('Select at least one pre-configured task.');
      return;
    }

    this.isCreating = true;
    this.failureReasons.clear();

    try {
      let created = 0;

      for (const pretask of selectedPretasks) {
        const createdTask = await this.createTaskFromPretask(pretask);
        if (createdTask) {
          created++;
        }
      }

      if (created > 0) {
        this.alert.showSuccessMessage(`Created ${created} task(s) from pre-configured tasks.`);
        this.selectedPretaskIds.clear();
        this.created.emit();
      }

      if (created < selectedPretasks.length) {
        // one snackbar at a time: the reasons go into the final message instead of separate toasts
        this.alert.showErrorMessage(
          [`Failed to create ${selectedPretasks.length - created} task(s).`, ...this.failureReasons].join(' ')
        );
      }
    } finally {
      this.isCreating = false;
    }
  }

  private async createTaskFromPretask(pretask: JPretask): Promise<boolean> {
    try {
      const crackerBinaryId = await this.getCrackerVersionIdForType(pretask.crackerBinaryTypeId);
      if (!crackerBinaryId) {
        return false;
      }

      const payload = {
        taskName: pretask.taskName,
        attackCmd: pretask.attackCmd,
        chunkTime: pretask.chunkTime,
        statusTimer: pretask.statusTimer,
        priority: pretask.priority,
        maxAgents: pretask.maxAgents,
        color: pretask.color ?? '',
        isSmall: pretask.isSmall,
        isCpuTask: pretask.isCpuTask,
        useNewBench: pretask.useNewBench,
        skipKeyspace: 0,
        crackerBinaryId,
        isArchived: false,
        notes: '',
        staticChunks: StaticChunkingMode.NONE,
        chunkSize: Number(environment.config.tasks.chunkSize),
        forcePipe: false,
        preprocessorId: 0,
        preprocessorCommand: '',
        files: (pretask.pretaskFiles ?? []).map((file) => file.id),
        hashlistId: this.hashlistId
      };

      await firstValueFrom(this.gs.create(SERV.TASKS, payload, this.skipErrorDialog));
      return true;
    } catch (error) {
      console.error(`Failed to create task from pretask #${pretask.id}:`, error);
      return false;
    }
  }

  private async getCrackerVersionIdForType(crackerBinaryTypeId: number): Promise<number | null> {
    if (this.crackerVersionByType.has(crackerBinaryTypeId)) {
      const cached = this.crackerVersionByType.get(crackerBinaryTypeId) ?? null;
      if (cached === null) {
        this.failureReasons.add(this.unsupportedHashtypeMessage(await this.getSupportedCrackerBinaryIds()));
      }
      return cached;
    }

    try {
      const supported = await this.getSupportedCrackerBinaryIds();
      const requestParams = new RequestParamBuilder()
        .addFilter({ field: 'crackerBinaryTypeId', operator: FilterType.EQUAL, value: crackerBinaryTypeId })
        .create();

      const response: ResponseWrapper = await lastValueFrom(
        this.gs.getAll(SERV.CRACKERS, requestParams, this.skipErrorDialog)
      );
      const crackers: JCrackerBinary[] = this.serializer.deserialize(response, zCrackerBinaryListResponse);

      if (crackers.length === 0) {
        this.failureReasons.add(`No binary version found for pretask type #${crackerBinaryTypeId}.`);
        return null;
      }

      const selectedCracker = filterSupportedCrackerVersions(crackers, supported).at(-1);
      if (!selectedCracker) {
        // remember the miss, so several selected pretasks of this type show the message once
        this.crackerVersionByType.set(crackerBinaryTypeId, null);
        this.failureReasons.add(this.unsupportedHashtypeMessage(supported));
        return null;
      }

      this.crackerVersionByType.set(crackerBinaryTypeId, selectedCracker.id);
      return selectedCracker.id;
    } catch (error) {
      console.error('Failed to load cracker versions:', error);
      this.failureReasons.add(`Failed loading binary versions for type #${crackerBinaryTypeId}.`);
      return null;
    }
  }

  private unsupportedHashtypeMessage(supported: SupportedCrackerBinaryIds): string {
    return buildUnsupportedHashtypeMessage(this.hashTypeId as HashTypeId, this.hashtypeDescription, supported);
  }

  /** Versions supporting the hashtype of the hashlist, null (no filter) without a hashtype */
  private getSupportedCrackerBinaryIds(): Promise<SupportedCrackerBinaryIds> {
    if (this.hashTypeId === null) {
      return Promise.resolve(null);
    }
    this.supportLookup ??= firstValueFrom(this.crackerSupport.getSupportedCrackerBinaryIds(this.hashTypeId));
    return this.supportLookup;
  }
}
