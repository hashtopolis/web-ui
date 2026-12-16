import { HttpStatus } from '@constants/http.config';
import { BehaviorSubject, Observable, Subject, Subscription } from 'rxjs';

import { CollectionViewer, DataSource, SelectionModel } from '@angular/cdk/collections';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Injectable, Injector } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';

import { BaseModel, DynamicModel } from '@models/base.model';
import { DEFAULT_PAGE_SIZE, TableSortDirection } from '@models/config-ui.model';
import { Filter } from '@models/request-params.model';

import { JsonAPISerializer } from '@services/api/serializer-service';
import { GlobalService } from '@services/main.service';
import { IParamBuilder } from '@services/params/builder-types.service';
import { PermissionService } from '@services/permission/permission.service';
import { HttpCacheService } from '@services/shared/http-cache.service';
import { AutoRefreshService } from '@services/shared/refresh/auto-refresh.service';
import { UIConfigService } from '@services/shared/storage.service';

import { HTTableColumn, SortingColumn } from '@components/tables/ht-table/ht-table.models';

import { environment } from '@src/environments/environment';

/**
 * BaseDataSource is an abstract class for implementing data sources
 * for Angular Material tables. It provides common functionality for
 * data loading, sorting, filtering, and row selection.
 *
 * @template T - The type of data that the data source holds.
 * @template P - The type of paginator, extending MatTableDataSourcePaginator.
 */
@Injectable()
export abstract class BaseDataSource<
  T extends BaseModel,
  P extends MatPaginator = MatPaginator
> implements DataSource<T> {
  public pageSize = DEFAULT_PAGE_SIZE;
  public currentPage = 0;
  public totalItems = 0;
  public sortingColumn: SortingColumn;
  public pageAfter: number | string | null | undefined = undefined;
  public pageBefore: number | string | null | undefined = undefined;
  public index = 0;
  /**
   * Selection model for row selection in the table.
   */
  public selection = new SelectionModel<T>(true, []);
  /**
   * Reference to the paginator, if pagination is enabled.
   */
  public paginator: P | null;
  /**
   * The filter string to be applied to the table data.
   */
  public filter: string;
  /**
   * Reference to MatSort for sorting support.
   */
  public sort: MatSort;
  public serializer: JsonAPISerializer;
  /**
   * Subject to emit filter errors to parent components
   */
  public filterError$ = new Subject<string>();
  /**
   * Array of subscriptions that will be unsubscribed on disconnect.
   */
  protected subscriptions: Subscription[] = [];
  /**
   * BehaviorSubject to track the loading state.
   */
  protected loadingSubject = new BehaviorSubject<boolean>(false);
  /**
   * BehaviorSubject to track the data for the table.
   */
  protected dataSubject = new BehaviorSubject<T[]>([]);
  /**
   * An array of table columns.
   */
  protected columns: HTTableColumn[] = [];
  /**
   * Max rows in API response
   */
  protected maxResults = environment.config.prodApiMaxResults;
  /**
   * Copy of the original dataSubject data used for filtering
   */
  protected originalData: T[] = [];

  /** Whether {@link reload} applies the current backend filter again. Set to false if a reload drops it. */
  readonly keepsFilterOnReload: boolean = true;

  public autoRefreshEnabled = false;
  lastUpdated: Date;

  protected cdr: ChangeDetectorRef;
  protected service: GlobalService;
  protected uiService: UIConfigService;
  protected permissionService: PermissionService;
  autoRefreshService: AutoRefreshService;
  private cacheService: HttpCacheService;
  private autoRefreshSubscription: Subscription;
  private activeInlineEdits = 0;
  private readonly autoReloadSubject = new Subject<void>();
  /** Emits when an auto reload has started. Ticks skipped because of an open editor or a running load don't count. */
  readonly autoReload$ = this.autoReloadSubject.asObservable();
  /** Cursor of the latest page request, restored by {@link reloadCurrentPage}. */
  private _refreshPageAfter: number | string | null | undefined = undefined;
  private _refreshPageBefore: number | string | null | undefined = undefined;

  // eslint-disable-next-line @angular-eslint/prefer-inject
  constructor(protected injector: Injector) {
    this.cdr = injector.get(ChangeDetectorRef);
    this.service = injector.get(GlobalService);
    this.uiService = injector.get(UIConfigService);
    this.permissionService = injector.get(PermissionService);
    this.serializer = injector.get(JsonAPISerializer);
    this.autoRefreshService = injector.get(AutoRefreshService);
    this.cacheService = injector.get(HttpCacheService);
  }

  /**
   * Gets the observable for the loading state.
   * @return An observable that emits boolean values representing the loading state.
   */
  get loading$(): Observable<boolean> {
    return this.loadingSubject.asObservable();
  }

  get loading(): boolean {
    return this.loadingSubject.value;
  }

  /**
   * Sets the loading state and triggers change detection.
   * Starting a load also remembers the cursor it requests, so {@link reloadCurrentPage} can repeat it.
   * @param value - The boolean value representing the loading state to be set.
   */
  set loading(value: boolean) {
    if (value) {
      this.rememberRefreshCursor();
    }
    this.loadingSubject.next(value);
    this.cdr.markForCheck();
  }

  /**
   * Gets the original unfiltered data for the table.
   * @returns {T[]} The original unfiltered data.
   */
  getOriginalData(): T[] {
    return this.originalData;
  }

  /**
   * Connect the data source to a collection viewer.
   *
   * @param _collectionViewer - The collection viewer to connect.
   * @returns Observable of the data source.
   */
  connect(_collectionViewer: CollectionViewer): Observable<T[]> {
    return this.dataSubject.asObservable();
  }

  /**
   * Helper method to handle HTTP filter errors and emit them to the UI
   * This centralizes error handling for filter validation across all datasources
   *
   * @param error - The HTTP error response
   */
  protected handleFilterError(error: HttpErrorResponse): void {
    // Handle filter validation errors gracefully
    if (error?.error?.title) {
      this.filterError$.next(error.error.title);
    } else if (error?.status === HttpStatus.FORBIDDEN) {
      this.filterError$.next('Access forbidden. Please check your permissions.');
    } else if (error?.status === HttpStatus.BAD_REQUEST) {
      const message = error?.error?.title || 'Invalid filter parameter';
      this.filterError$.next(message);
    } else if (error?.status) {
      // Fallback: emit error for any HTTP error status
      const message = error?.statusText || error?.message || 'Filter error occurred';
      this.filterError$.next(message);
    }
  }

  /**
   * Disconnect the data source from a collection viewer and unsubscribe.
   *
   * @param _collectionViewer - The collection viewer to disconnect.
   */
  disconnect(_collectionViewer: CollectionViewer): void {
    this.dataSubject.complete();
    this.loadingSubject.complete();

    if (this.autoRefreshSubscription) {
      this.autoRefreshSubscription.unsubscribe();
    }
    for (const sub of this.subscriptions) {
      sub.unsubscribe();
    }
  }

  /**
   * Sets the data for the table.
   *
   * @param data - The data to be set in the data source.
   */
  setData(data: T[]): void {
    this.originalData = data;
    this.dataSubject.next(data);
    this.lastUpdated = new Date();
    this.cdr.detectChanges();
  }

  /**
   * Returns items from originalData matching the given filter value and column.
   * Passing an empty filterValue or null column returns all originalData.
   * With a null/all column the full JSON representation is searched (catches nested fields).
   *
   * @param filterValue - The search string to match against. Case-insensitive. Empty string returns all items.
   * @param selectedColumn - The column to filter on. Null or dataKey 'all' searches the full JSON of each item.
   * @returns A new array of items from originalData that match the filter.
   */
  protected filterItems(filterValue: string, selectedColumn: HTTableColumn | null): T[] {
    if (!filterValue) {
      return [...this.originalData];
    }
    const value = filterValue.toLowerCase();
    return this.originalData.filter((item) => {
      if (!selectedColumn || selectedColumn.dataKey === 'all') {
        return JSON.stringify(item).toLowerCase().includes(value);
      }
      if (!selectedColumn.dataKey) return false;
      const fieldValue = (item as DynamicModel)[selectedColumn.dataKey];
      return fieldValue != null && String(fieldValue).toLowerCase().includes(value);
    });
  }

  /**
   * Sorts an array using the current sortingColumn. Returns a new array without modifying the input.
   * Supports string (locale-aware) and numeric comparisons. Returns the input array unchanged if no
   * sortingColumn is set.
   *
   * @param data - The array to sort.
   * @returns A new sorted array, or the original array reference if no sort is active.
   */
  protected applySorting(data: T[]): T[] {
    if (!this.sortingColumn) return data;
    const isAscending = this.sortingColumn.direction === TableSortDirection.ASC;
    const sortKey = this.sortingColumn.dataKey;
    return [...data].sort((a, b) => {
      const aValue = (a as DynamicModel)[sortKey];
      const bValue = (b as DynamicModel)[sortKey];
      if (aValue == null || bValue == null) return 0;
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        const cmp = aValue.localeCompare(bValue);
        return isAscending ? cmp : -cmp;
      }
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        const cmp = aValue - bValue;
        return isAscending ? cmp : -cmp;
      }
      return 0;
    });
  }

  /**
   * Applies a client-side filter (and sort if sortingColumn is set) and pushes the result to the table.
   * Passing an empty filterValue resets to the full data set. Resets pagination to the first page so
   * filter results are always visible regardless of the previous scroll position.
   *
   * @param filterValue - The search string. Empty string clears the filter and restores all rows.
   * @param selectedColumn - The column to filter on. Null or dataKey 'all' searches all fields.
   */
  applyClientFilter(filterValue: string, selectedColumn: HTTableColumn | null): void {
    // if filter is applied we want to clear selection otherwise non visible items are selected
    let data = this.filterItems(filterValue, selectedColumn);
    if (this.sortingColumn) data = this.applySorting(data);
    this.setPaginationConfig(this.pageSize, data.length, null, null, 0);
    if (this.paginator) this.paginator.firstPage();
    this.dataSubject.next(data);
    this.cdr.markForCheck();
  }

  /**
   * Sets the columns for the table.
   *
   * @param columns - An array of HTTableColumn for defining table columns.
   */
  setColumns(columns: HTTableColumn[]): void {
    this.columns = columns;
  }

  /**
   * Toggle all rows' selection.
   */
  toggleAll() {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.dataSubject.value.forEach((row) => {
        this.selection.select(row);
      });
    }
  }

  /**
   * Checks whether all rows are selected.
   *
   * @returns True if all rows are selected
   */
  isAllSelected(): boolean {
    const numSelected = this.selection.selected ? this.selection.selected.length : 0;
    const numRows = this.dataSubject && this.dataSubject.value ? this.dataSubject.value.length : 0;

    return numSelected > 0 && numSelected === numRows;
  }

  // Checks if a row is selected.
  isSelected(row: T): boolean {
    return this.selection.isSelected(row);
  }

  // Toggle selection for a specific row.
  toggleRow(row: T): void {
    if (this.selection.isSelected(row)) {
      this.selection.deselect(row);
    } else {
      this.selection.select(row);
    }
  }

  /**
   * Checks whether the selection model is in an indeterminate state.
   *
   * @returns True if the selection is in an indeterminate state; otherwise, false.
   */
  indeterminate() {
    return this.selection.hasValue() && !this.isAllSelected();
  }

  /**
   * Checks whether at least one row is selected in the table.
   *
   * @returns True if at least one row is selected; otherwise, false.
   */
  hasSelected(): boolean {
    return this.selection.hasValue();
  }

  /**
   * Sets the pagination configuration for the data source, including page size, current page, and total items.
   * Auto-corrects the pagination state if a deletion causes the current page to become out of bounds.
   *
   * @param pageSize - The number of items to display per page.
   * @param totalItems - The total number of items in the data source.
   * @param pageAfter - the pagination after parameter to retrieve data after this index.
   * @param pageBefore - the pagination before parameter to retrieve data before this index.
   * @param index - the pagination index.
   */
  setPaginationConfig(
    pageSize: number,
    totalItems: number | undefined,
    pageAfter: number | string | null | undefined,
    pageBefore: number | string | null | undefined,
    index: number
  ): void {
    this.pageSize = pageSize;
    this.totalItems = totalItems ?? this.totalItems;

    // Calculate the maximum valid page index (0-based)
    const maxPageIndex = Math.max(0, Math.ceil(this.totalItems / this.pageSize) - 1);

    // Detect if the current page became out of bounds (e.g. last item on the page was deleted)
    if (index > maxPageIndex) {
      // Because this relies on cursor-based pagination (pageAfter/pageBefore),
      // we don't have the exact cursor for the newly calculated maxPageIndex.
      // The safest fallback is to clear cursors and go back to the first page.
      this.index = 0;
      this.pageAfter = undefined;
      this.pageBefore = undefined;

      if (this.paginator) {
        this.paginator.length = this.totalItems;
        this.paginator.pageIndex = this.index;
      }

      // If items still exist in the database, fetch the corrected page data
      if (this.totalItems > 0) {
        // Wrapped in setTimeout to prevent Angular ExpressionChangedAfterItHasBeenChecked errors
        setTimeout(() => this.reload());
      }
      return;
    }

    // Normal state
    this.pageAfter = pageAfter;
    this.pageBefore = pageBefore;
    this.index = index;

    // Sync state to the MatPaginator so the UI correctly reflects the numbers
    if (this.paginator) {
      this.paginator.length = this.totalItems;
      this.paginator.pageIndex = this.index;
    }
  }

  /**
   * Resets the data source by clearing filters, deselecting all rows, and returning to page 1 (if using pagination).
   */
  reset(firstPage: boolean): void {
    this.resetFilter();
    this.resetData();
    this.clearSelection();
    // Return to page 1 if using pagination
    if (firstPage && this.paginator) {
      this.paginator.firstPage();
    }
  }

  clearSelection(): void {
    this.selection.clear();
  }

  resetData(): void {
    this.dataSubject.next(this.originalData);
  }

  resetFilter(): void {
    this.filter = '';
  }

  abstract reload(): void;

  /**
   * Invalidates the HTTP cache and reloads the current page.
   * Use this for explicit user-initiated reloads (e.g. the reload button) so the
   * response is always fetched from the network rather than served from cache.
   */
  forceReload(): void {
    this.cacheService.invalidate();
    this.reload();
  }

  /**
   * Reloads the page that was requested last from the network.
   * A plain {@link reload} would request the next page, as the cursors point there once a page has loaded.
   */
  reloadCurrentPage(): void {
    this.pageAfter = this._refreshPageAfter;
    this.pageBefore = this._refreshPageBefore;
    this.forceReload();
  }

  /**
   * Enable or disable auto-refresh and subscribe to refresh events
   * @param flag - true to enable auto-refresh, false to disable
   */
  toggleAutoRefresh(flag: boolean): void {
    this.autoRefreshEnabled = flag;
    this.subscribeToAutoRefresh();
    this.autoRefreshService.toggleAutoRefresh(flag, { immediate: true });
  }

  /**
   * Stop auto-refresh and unsubscribe from refresh events
   */
  stopAutoRefresh(): void {
    if (this.autoRefreshSubscription) {
      this.autoRefreshSubscription.unsubscribe();
    }
    this.autoRefreshEnabled = false; // Keep the flag in sync
    this.autoRefreshService.stopAutoRefresh();
  }

  /**
   * Start auto-refresh without changing the current settings
   * (used when component is initialized and auto-refresh is already enabled)
   */
  startAutoRefresh(): void {
    this.autoRefreshEnabled = true;
    this.subscribeToAutoRefresh();
    this.autoRefreshService.startAutoRefresh({ immediate: false });
  }

  pauseAutoRefreshForInlineEdit(): () => void {
    this.activeInlineEdits++;
    return () => this.activeInlineEdits--;
  }

  private subscribeToAutoRefresh(): void {
    this.autoRefreshSubscription?.unsubscribe();
    if (!this.autoRefreshEnabled) {
      return;
    }
    this.autoRefreshSubscription = this.autoRefreshService.refresh$.subscribe(() => {
      if (this.activeInlineEdits > 0 || this.loading) {
        return;
      }
      this.reloadCurrentPage();
      this.autoReloadSubject.next();
    });
  }

  /**
   * Must run when a page is requested, not when its response arrives: the HTTP cache can deliver two responses
   * for one request (stale, then revalidated), and the first one already replaces the cursors with the next page's.
   */
  private rememberRefreshCursor(): void {
    this._refreshPageAfter = this.pageAfter;
    this._refreshPageBefore = this.pageBefore;
  }

  applyFilterWithPaginationReset<B extends IParamBuilder>(
    params: B,
    activeFilter: Filter | null | undefined,
    query?: Filter
  ): B {
    if (activeFilter?.value && activeFilter.value.toString().length > 0) {
      // Reset pagination only when filter changes (not during pagination)
      if (query && query.value) {
        this.setPaginationConfig(this.pageSize, undefined, undefined, undefined, 0);
        this.rememberRefreshCursor();
        params.setPageAfter(undefined);
        params.setPageBefore(undefined);
      }

      params.addFilter(activeFilter);
    }
    return params;
  }
}
