import { Subject, firstValueFrom, of } from 'rxjs';
import type { Mock, MockedObject } from 'vitest';

import { FocusMonitor } from '@angular/cdk/a11y';
import { Clipboard } from '@angular/cdk/clipboard';
import { SelectionModel } from '@angular/cdk/collections';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectorRef, Injector, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';

import { BaseModel } from '@models/base.model';
import { Filter, FilterType } from '@models/request-params.model';

import { JsonAPISerializer } from '@services/api/serializer-service';
import { GlobalService } from '@services/main.service';
import { PermissionService } from '@services/permission/permission.service';
import { AlertService } from '@services/shared/alert.service';
import { HttpCacheService } from '@services/shared/http-cache.service';
import { AutoRefreshService } from '@services/shared/refresh/auto-refresh.service';
import { UIConfigService } from '@services/shared/storage.service';
import { UiSettingsService } from '@services/shared/ui-settings.service';

import { CoreComponentsModule } from '@components/core-components.module';
import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import {
  COL_ROW_ACTION,
  COL_SELECT,
  HTTableColumn,
  HTTableEditable
} from '@components/tables/ht-table/ht-table.models';

import { BaseDataSource } from '@datasources/base.datasource';
import { UsersDataSource } from '@datasources/users.datasource';

import { LastUpdatedComponent } from '@src/app/shared/widgets/last-updated/last-updated.component';
import { setupDatasource } from '@src/app/testing/datasource-test-setup';
import { provideDisabledMaterialAnimations } from '@src/app/testing/material-animations';
import { mockResponse } from '@src/app/testing/mock-response';

interface TestModel extends BaseModel {
  name: string;
}

class InlineEditDataSource extends BaseDataSource<TestModel> {
  override reload(): void {}
}

function makeComponent() {
  const component = Object.create(HTTableComponent.prototype) as HTTableComponent<TestModel>;

  const selectedRows: TestModel[] = [];
  const mockSelection = new SelectionModel<TestModel>(true, selectedRows);

  const mockDataSource = {
    selection: mockSelection
  } as unknown as BaseDataSource<TestModel>;

  component['dataSource'] = mockDataSource;
  component['bulkActionClicked'] = {
    emit: vi.fn().mockName('emit')
  } as never;
  component['exportActionClicked'] = {
    emit: vi.fn().mockName('emit')
  } as never;

  return { component, mockSelection };
}

describe('HTTableComponent', () => {
  it('clears selection and cursors before emitting a backend filter', () => {
    const { component } = makeComponent();
    const clearSelection = vi.fn().mockName('clearSelection');
    const emit = vi.fn().mockName('backendSqlFilter.emit');
    component.dataSource.clearSelection = clearSelection;
    component.dataSource.pageAfter = 10;
    component.dataSource.pageBefore = 20;
    component.dataSource.index = 2;
    component.filterQueryFormGroup = new FormGroup({ textFilter: new FormControl('worker') });
    component.filterMode = 'backend';
    component.backendSqlFilter = { emit } as never;

    component.emitFilterValue();

    expect(clearSelection).toHaveBeenCalledOnce();
    expect(component.dataSource.pageAfter).toBeNull();
    expect(component.dataSource.pageBefore).toBeNull();
    expect(component.dataSource.index).toBe(0);
    expect(emit).toHaveBeenCalledExactlyOnceWith('worker');
  });

  it('updates sorting and reloads the backend', () => {
    const { component } = makeComponent();
    const reload = vi.fn().mockName('reload');
    const updateTableSettings = vi.fn().mockName('updateTableSettings');
    component.dataSource.sort = { _direction: 'desc' } as never;
    component.dataSource.reload = reload;
    component['uiSettings'] = { updateTableSettings } as never;
    component.filterMode = 'backend';
    component.isDetailPage = false;
    const column = { id: 2, dataKey: 'name', isSortable: true };

    component.onColumnHeaderClick(column);

    const sorting = { id: 2, dataKey: 'name', isSortable: true, direction: 'desc' };
    expect(component.dataSource.sortingColumn).toStrictEqual(sorting);
    expect(updateTableSettings).toHaveBeenCalledExactlyOnceWith(component.name, { order: sorting });
    expect(reload).toHaveBeenCalledOnce();
  });

  it('resets cursor pagination when the page size changes', () => {
    const { component } = makeComponent();
    const setPaginationConfig = vi.fn().mockName('setPaginationConfig');
    const reload = vi.fn().mockName('reload');
    component.dataSource.pageAfter = 10;
    component.dataSource.pageBefore = null;
    component.dataSource.index = 2;
    component.dataSource.pageSize = 25;
    component.dataSource.totalItems = 100;
    component.dataSource.setPaginationConfig = setPaginationConfig;
    component.dataSource.reload = reload;
    component.isDetailPage = true;

    component.onPageChange({ pageIndex: 2, previousPageIndex: 2, pageSize: 50, length: 100 });

    expect(setPaginationConfig).toHaveBeenCalledExactlyOnceWith(50, 100, null, null, 0);
    expect(reload).toHaveBeenCalledOnce();
  });

  it('only toggles rows when selection is enabled', () => {
    const { component } = makeComponent();
    const toggleRow = vi.fn().mockName('toggleRow');
    component.dataSource.toggleRow = toggleRow;
    const row = { id: 1, type: 'task', name: 'Task' };
    component.isSelectable = false;
    component.toggleSelect(row);
    expect(toggleRow).not.toHaveBeenCalled();
    component.isSelectable = true;
    component.toggleSelect(row);
    expect(toggleRow).toHaveBeenCalledExactlyOnceWith(row);
  });

  it('restores saved table settings and initializes filter columns', () => {
    const { component } = makeComponent();
    const getTableSettings = vi.fn().mockName('getTableSettings').mockReturnValue([2, 1]);
    const getTableConfig = vi
      .fn()
      .mockName('getTableConfig')
      .mockReturnValue({ page: 50, start: 5, before: 9, index: 2 });
    component['uiSettings'] = { getTableSettings, getTableConfig } as never;
    component['leadingStickyIds'] = new Set();
    component.tableColumns = [
      { id: 1, dataKey: 'id', isSearchable: true },
      { id: 2, dataKey: 'name', isSearchable: true }
    ];
    component.selectedFilterColumnChanged = { emit: vi.fn().mockName('emit') } as never;
    component.filterMode = 'backend';
    component.stickyLeadingColumns = 2;
    component.ngOnInit();
    expect(component.displayedColumns).toStrictEqual(['2', '1']);
    expect([
      component.defaultPageSize,
      component.defaultStartPage,
      component.defaultBeforePage,
      component.defaultIndex
    ]).toStrictEqual([50, 5, 9, 2]);
    expect(component.selectedFilterColumn).toBe(component.tableColumns[1]);
    expect(component.selectedFilterColumnChanged.emit).toHaveBeenCalledExactlyOnceWith(component.tableColumns[1]);
  });

  it('reloads the current page and refreshes the bulk menu', () => {
    const { component } = makeComponent();
    const reset = vi.fn().mockName('reset');
    const reloadCurrentPage = vi.fn().mockName('reloadCurrentPage');
    const bulkReload = vi.fn().mockName('bulkMenu.reload');
    Object.assign(component.dataSource, { reset, reloadCurrentPage, keepsFilterOnReload: true });
    component.filterQueryFormGroup = new FormGroup({ textFilter: new FormControl('') });
    component.bulkMenu = { reload: bulkReload } as never;

    component.reload();

    expect(reset).toHaveBeenCalledExactlyOnceWith(false);
    expect(reloadCurrentPage).toHaveBeenCalledExactlyOnceWith();
    expect(bulkReload).toHaveBeenCalledOnce();
  });

  it.each([
    ['backend', true, 'alice'],
    ['backend', false, ''],
    ['client', true, '']
  ] as const)('with a %s filter that a reload keeps (%s), leaves the filter text as "%s"', (mode, keeps, text) => {
    const { component } = makeComponent();
    Object.assign(component.dataSource, {
      reset: vi.fn().mockName('reset'),
      reloadCurrentPage: vi.fn().mockName('reloadCurrentPage'),
      keepsFilterOnReload: keeps
    });
    component.filterMode = mode;
    component.filterQueryFormGroup = new FormGroup({ textFilter: new FormControl('alice') });

    component.reload();

    expect(component.filterQueryFormGroup.controls.textFilter.value).toBe(text);
  });

  describe('reload after paging and filtering', () => {
    const filter: Filter = { field: 'name', operator: FilterType.ICONTAINS, value: 'alice' };

    function setup(isDetailPage: boolean) {
      const { dataSource, service } = setupDatasource(UsersDataSource);
      service.getAll.mockReturnValue(
        of(
          mockResponse({
            links: { self: '/test', next: 'http://localhost/users?page[after]=next-cursor' },
            meta: { page: { total_elements: 60 } }
          })
        )
      );
      const component = Object.create(HTTableComponent.prototype) as HTTableComponent<BaseModel>;
      component.dataSource = dataSource as unknown as BaseDataSource<BaseModel>;
      component.isDetailPage = isDetailPage;
      component.filterMode = 'backend';
      component.filterQueryFormGroup = new FormGroup({ textFilter: new FormControl('') });
      component.backendSqlFilter = { emit: () => dataSource.loadAll(filter) } as never;
      component['uiSettings'] = { updateTableSettings: vi.fn().mockName('updateTableSettings') } as never;
      dataSource.pageSize = 25;
      dataSource.loadAll();
      return { component, dataSource, lastRequest: () => service.getAll.mock.lastCall![1] };
    }

    it('keeps a page size selected on a detail page', () => {
      const { component, lastRequest } = setup(true);
      component.onPageChange({ pageIndex: 0, pageSize: 5, length: 60 });
      const displayed = lastRequest();
      expect(displayed).toMatchObject({ page: { size: 5 } });

      component.reload();

      expect(lastRequest()).toStrictEqual(displayed);
      expect(component.dataSource.pageSize).toBe(5);
    });

    it('stays on the second page', () => {
      const { component, lastRequest } = setup(false);
      component.onPageChange({ pageIndex: 1, pageSize: 25, length: 60 });
      const displayed = lastRequest();
      expect(displayed).toMatchObject({ page: { size: 25, after: 'next-cursor' } });

      component.reload();

      expect(lastRequest()).toStrictEqual(displayed);
      expect(component.dataSource.index).toBe(1);
    });

    it('stays on the first filtered page after filtering from the second page', () => {
      const { component, lastRequest } = setup(false);
      component.onPageChange({ pageIndex: 1, pageSize: 25, length: 60 });
      component.filterQueryFormGroup.controls.textFilter.setValue('alice');
      component.emitFilterValue();
      const displayed = lastRequest();
      expect(displayed).toMatchObject({ filter: [filter] });

      component.reload();

      expect(lastRequest()).toStrictEqual(displayed);
      expect(component.dataSource.index).toBe(0);
      expect(component.filterQueryFormGroup.controls.textFilter.value).toBe('alice');
    });
  });

  describe('rendered inline edits', () => {
    let fixture: ComponentFixture<HTTableComponent<TestModel>>;
    let root: HTMLElement;
    let dataSource: InlineEditDataSource;
    const firstRow: TestModel = { id: 1, type: 'task', name: 'First task' };
    const secondRow: TestModel = { id: 2, type: 'task', name: 'Second task' };
    const nextRefreshTimestamp = 1;
    let refresh$: Subject<void>;
    const columns: HTTableColumn[] = [
      { id: 1, editable: (row: TestModel) => ({ data: row, action: 'rename', value: row.name }) },
      {
        id: 2,
        checkbox: (row) => ({ data: row, action: 'toggle', value: 'false' }),
        highlightOnCheckboxEdit: false
      },
      { id: 3, checkbox: (row) => ({ data: row, action: 'toggle', value: 'false' }) }
    ];

    beforeEach(() => {
      const settings: MockedObject<
        Pick<UiSettingsService, 'getTableSettings' | 'getTableConfig' | 'getDateTimeFormat'>
      > = {
        getTableSettings: vi.fn().mockName('UiSettingsService.getTableSettings').mockReturnValue([1, 2, 3]),
        getTableConfig: vi.fn().mockName('UiSettingsService.getTableConfig').mockReturnValue(undefined),
        getDateTimeFormat: vi.fn().mockName('UiSettingsService.getDateTimeFormat').mockReturnValue('yyyy-MM-dd')
      };
      TestBed.configureTestingModule({
        imports: [CoreComponentsModule],
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          provideRouter([]),
          provideDisabledMaterialAnimations(),
          { provide: AlertService, useValue: {} },
          { provide: UiSettingsService, useValue: settings }
        ]
      });
      refresh$ = new Subject<void>();
      fixture = TestBed.createComponent(HTTableComponent<TestModel>);
      root = fixture.nativeElement;
      dataSource = new InlineEditDataSource(
        Injector.create({
          providers: [
            { provide: ChangeDetectorRef, useValue: fixture.changeDetectorRef },
            { provide: GlobalService, useValue: {} },
            { provide: UIConfigService, useValue: {} },
            { provide: PermissionService, useValue: {} },
            { provide: JsonAPISerializer, useValue: {} },
            {
              provide: AutoRefreshService,
              useValue: { nextRefreshTimestamp, refresh$, startAutoRefresh: vi.fn().mockName('startAutoRefresh') }
            },
            { provide: HttpCacheService, useValue: { invalidate: vi.fn().mockName('invalidate') } }
          ]
        })
      );
      fixture.componentRef.setInput('dataSource', dataSource);
      fixture.componentRef.setInput('name', 'tasks');
      fixture.componentRef.setInput('isPageable', true);
      fixture.componentRef.setInput('inlineEditRowLabel', (row: TestModel) => `task #${row.id} (${row.name})`);
      fixture.componentRef.setInput('tableColumns', columns);
      fixture.componentRef.setInput('columnLabels', { 1: 'Name', 2: 'Local toggle', 3: 'Toggle' });
      dataSource.setData([firstRow, secondRow]);
      fixture.detectChanges();
    });

    afterEach(() => {
      TestBed.inject(HttpTestingController).verify();
    });

    function rowAt(index: number): HTMLTableRowElement {
      return root.querySelectorAll<HTMLTableRowElement>('tr[mat-row]')[index];
    }

    function openEditor(index: number): void {
      rowAt(index).querySelector<HTMLElement>('ht-table-editable [role="button"]')!.click();
      fixture.detectChanges();
    }

    function editStatus(): string {
      return root.querySelector('[role="status"]')!.textContent!.trim();
    }

    function highlightedRow(): HTMLTableRowElement | null {
      return root.querySelector('tr.row-inline-edited');
    }

    function saveFirstRow(): Promise<HTTableEditable<TestModel>> {
      openEditor(0);
      const saved = firstValueFrom(fixture.componentInstance.editableSaved);
      root.querySelector<HTMLButtonElement>('button[aria-label="Update Value"]')!.click();
      fixture.detectChanges();
      return saved;
    }

    function reloadWith(rows: TestModel[]): void {
      dataSource.loading = true;
      dataSource.setData(rows);
      dataSource.loading = false;
      fixture.detectChanges();
    }

    it('keeps the row highlighted after cancelling and hides the refresh countdown until the edit closes', () => {
      const countdown: LastUpdatedComponent = fixture.debugElement.query(
        By.directive(LastUpdatedComponent)
      ).componentInstance;
      expect(countdown.nextRefreshTimestamp).toBe(nextRefreshTimestamp);

      openEditor(0);

      expect(highlightedRow()).toBe(rowAt(0));
      expect(countdown.nextRefreshTimestamp).toBeUndefined();

      root.querySelector<HTMLButtonElement>('button[aria-label="Cancel"]')!.click();
      fixture.detectChanges();

      expect(highlightedRow()).toBe(rowAt(0));
      expect(countdown.nextRefreshTimestamp).toBe(nextRefreshTimestamp);
    });

    it('keeps the row highlighted when the edit closes because the focus moves elsewhere', () => {
      openEditor(0);
      root.querySelector('ht-table-editable mat-form-field')!.dispatchEvent(new FocusEvent('focusout'));
      fixture.detectChanges();

      expect(root.querySelector('.editable-input')).toBeNull();
      expect(highlightedRow()).toBe(rowAt(0));
    });

    it('follows a saved task when it reorders and identifies it when it moves off the page', async () => {
      await expect(saveFirstRow()).resolves.toStrictEqual({ data: firstRow, action: 'rename', value: firstRow.name });
      dataSource.setData([secondRow, { ...firstRow }]);
      expect(highlightedRow()).toBe(rowAt(1));
      expect(editStatus()).toBe('');

      dataSource.loading = true;
      dataSource.setData([secondRow, { ...firstRow, type: 'supertask' }]);
      expect(highlightedRow()).toBeNull();
      expect(editStatus()).toBe('');

      dataSource.loading = false;
      fixture.detectChanges();
      expect(editStatus()).toBe('Last selected for editing: task #1 (First task), not shown on this page.');

      dataSource.setData([{ ...firstRow }]);
      expect(highlightedRow()).toBe(rowAt(0));
      expect(editStatus()).toBe('');
    });

    it('stops reporting the row only when it is among the removed rows', async () => {
      await saveFirstRow();
      reloadWith([secondRow]);
      fixture.componentInstance.clearLastEditedRowLabel([secondRow]);
      fixture.detectChanges();
      expect(editStatus()).not.toBe('');

      fixture.componentInstance.clearLastEditedRowLabel([{ ...firstRow }]);
      fixture.detectChanges();
      expect(editStatus()).toBe('');
    });

    it('reports a renamed row by its new name and ignores updates to other rows', async () => {
      await saveFirstRow();
      fixture.componentInstance.updateLastEditedRowLabel({ ...firstRow, name: 'Renamed task' });
      fixture.componentInstance.updateLastEditedRowLabel({ ...secondRow, name: 'Other task' });
      reloadWith([secondRow]);

      expect(editStatus()).toBe('Last selected for editing: task #1 (Renamed task), not shown on this page.');
    });

    it.each(['emitFilterValue', 'clearSearchBox'] as const)(
      'stops reporting the row after %s but highlights it while visible',
      async (changeFilter) => {
        await saveFirstRow();
        fixture.componentInstance[changeFilter]();
        fixture.detectChanges();
        expect(highlightedRow()).toBe(rowAt(0));

        reloadWith([secondRow]);
        expect(editStatus()).toBe('');
      }
    );

    describe('fading out', () => {
      const message = 'Last selected for editing: task #1 (First task), not shown on this page.';

      beforeEach(() => {
        vi.useFakeTimers();
        vi.spyOn(dataSource, 'reload').mockImplementation(() => (dataSource.loading = true));
        dataSource.startAutoRefresh();
      });

      afterEach(() => {
        vi.useRealTimers();
      });

      function editAndCancel(index: number): void {
        openEditor(index);
        root.querySelector<HTMLButtonElement>('button[aria-label="Cancel"]')!.click();
        fixture.detectChanges();
      }

      function finishLoad(rows: TestModel[]): void {
        dataSource.setData(rows);
        dataSource.loading = false;
        fixture.detectChanges();
      }

      function autoReload(rows: TestModel[] = [{ ...firstRow }, { ...secondRow }]): void {
        refresh$.next();
        expect(dataSource.loading).toBe(true);
        finishLoad(rows);
      }

      function clickReload(): void {
        const button = [...root.querySelectorAll('button')].find((b) =>
          /^refresh\s+Reload$/.test(b.textContent!.trim())
        );
        button!.click();
        fixture.detectChanges();
      }

      const fadingRow = () => root.querySelector('tr.row-inline-edited-fading');
      const fadingMessage = () => root.querySelector('[role="status"] .inline-edit-message-fading');

      async function finishFade(): Promise<void> {
        await vi.advanceTimersByTimeAsync(1500);
        fixture.detectChanges();
      }

      it('fades the highlight once the second auto reload has finished', async () => {
        editAndCancel(0);
        autoReload();
        expect(highlightedRow()).toBe(rowAt(0));

        refresh$.next();
        fixture.detectChanges();
        expect(highlightedRow()).toBe(rowAt(0));
        finishLoad([{ ...secondRow }, { ...firstRow }]);
        expect(highlightedRow()).toBeNull();
        expect(fadingRow()).toBe(rowAt(1));

        await finishFade();
        expect(fadingRow()).toBeNull();
      });

      it('fades the message once the second auto reload has finished', async () => {
        editAndCancel(0);
        autoReload([secondRow]);
        expect(editStatus()).toBe(message);
        expect(fadingMessage()).toBeNull();

        autoReload([secondRow]);
        expect(editStatus()).toBe(message);
        expect(fadingMessage()).not.toBeNull();

        await finishFade();
        expect(editStatus()).toBe('');
      });

      it('fades the highlight and the message on the first reload by the user', async () => {
        editAndCancel(0);
        clickReload();
        finishLoad([{ ...firstRow }]);
        expect(fadingRow()).toBe(rowAt(0));
        await finishFade();
        expect(fadingRow()).toBeNull();

        editAndCancel(0);
        clickReload();
        finishLoad([secondRow]);
        expect(fadingMessage()).not.toBeNull();
        await finishFade();
        expect(editStatus()).toBe('');
      });

      it('does not count reloads after a saved edit', () => {
        editAndCancel(0);
        for (let i = 0; i < 3; i++) {
          fixture.componentInstance.reload();
          finishLoad([{ ...firstRow }, { ...secondRow }]);
        }
        expect(highlightedRow()).toBe(rowAt(0));
      });

      it('does not count ticks skipped while an editor is open', () => {
        openEditor(0);
        refresh$.next();
        refresh$.next();
        expect(dataSource.reload).not.toHaveBeenCalled();
        root.querySelector<HTMLButtonElement>('button[aria-label="Cancel"]')!.click();

        autoReload();
        expect(highlightedRow()).toBe(rowAt(0));
      });

      it('starts over when another row is edited, even during the fade', async () => {
        editAndCancel(0);
        autoReload();
        editAndCancel(1);
        autoReload();
        expect(highlightedRow()).toBe(rowAt(1));

        autoReload();
        expect(fadingRow()).toBe(rowAt(1));
        editAndCancel(0);
        await finishFade();
        expect(fadingRow()).toBeNull();
        expect(highlightedRow()).toBe(rowAt(0));
      });

      it('keeps the message cleared when the fade starts', () => {
        editAndCancel(0);
        fixture.componentInstance.clearLastEditedRowLabel();
        autoReload([secondRow]);
        autoReload([secondRow]);
        expect(editStatus()).toBe('');
      });
    });

    it('only moves the highlight for checkbox columns that allow it', async () => {
      await saveFirstRow();
      const toggle = (index: number) => {
        const saved = firstValueFrom(fixture.componentInstance.editableCheckbox);
        rowAt(1).querySelectorAll<HTMLInputElement>('input[type="checkbox"]')[index].click();
        fixture.detectChanges();
        return saved;
      };

      await expect(toggle(0)).resolves.toStrictEqual({ data: secondRow, action: 'toggle', value: 'true' });
      expect(highlightedRow()).toBe(rowAt(0));

      await expect(toggle(1)).resolves.toStrictEqual({ data: secondRow, action: 'toggle', value: 'true' });
      expect(highlightedRow()).toBe(rowAt(1));
    });

    it('exposes and removes the disabled state during a load with auto reload enabled', () => {
      const control = () => rowAt(0).querySelector<HTMLElement>('ht-table-editable [role="button"]')!;
      dataSource.autoRefreshEnabled = true;
      dataSource.loading = true;
      control().click();
      fixture.detectChanges();
      expect(control().getAttribute('aria-disabled')).toBe('true');
      expect(control().hasAttribute('tabindex')).toBe(false);
      expect(root.querySelector('.editable-input')).toBeNull();

      openEditor(0);
      expect(root.querySelector('.editable-input')).toBeNull();
      expect(highlightedRow()).toBeNull();

      dataSource.loading = false;
      fixture.detectChanges();
      expect(control().hasAttribute('aria-disabled')).toBe(false);
      expect(control().tabIndex).toBe(0);
      openEditor(0);
      expect(root.querySelector('.editable-input')).not.toBeNull();
    });
  });

  describe('Angular table lifecycle', () => {
    it('restores pagination, sorting and search, then resets cursors when sorting changes', () => {
      const sortChanges = new Subject<void>();
      const sort = { sort: vi.fn().mockName('sort'), sortChange: sortChanges.asObservable() };
      const settings = {
        getTableConfig: vi
          .fn()
          .mockName('getTableConfig')
          .mockReturnValue({ order: { id: 2, dataKey: 'name', direction: 'asc' }, search: 'alice' }),
        updateTableSettings: vi.fn().mockName('updateTableSettings')
      };
      TestBed.configureTestingModule({
        providers: [
          { provide: MatDialog, useValue: {} },
          { provide: Clipboard, useValue: {} },
          { provide: FocusMonitor, useValue: {} },
          { provide: AlertService, useValue: {} },
          { provide: UiSettingsService, useValue: settings }
        ]
      });
      TestBed.overrideComponent(HTTableComponent, { set: { template: '' } });
      const fixture = TestBed.createComponent(HTTableComponent<TestModel>);
      const component = fixture.componentInstance;
      const setPaginationConfig = vi.fn().mockName('setPaginationConfig');
      component.dataSource = { setPaginationConfig, totalItems: 100 } as never;
      component.matSort = sort as never;
      component.matPaginator = {} as never;
      component.isPageable = true;
      component.defaultPageSize = 25;
      component.defaultStartPage = 10;
      component.defaultBeforePage = 20;
      component.defaultIndex = 2;
      component.ngAfterViewInit();
      expect(component.dataSource.filter).toBe('alice');
      expect(component.dataSource.pageAfter).toBe(10);
      expect(component.dataSource.pageBefore).toBe(20);
      expect(sort.sort).toHaveBeenCalledExactlyOnceWith({ id: '2', start: 'asc', disableClear: false });
      sortChanges.next();
      expect(setPaginationConfig).toHaveBeenCalledExactlyOnceWith(25, 100, null, null, 0);
      expect(settings.updateTableSettings).toHaveBeenCalledExactlyOnceWith(component.name, {
        start: undefined,
        before: undefined,
        page: 25,
        index: 2
      });
      fixture.destroy();
      sortChanges.next();
      expect(setPaginationConfig).toHaveBeenCalledOnce();
    });
  });

  it('forwards row, editable, and checkbox events to their outputs', () => {
    const { component } = makeComponent();
    const row = { id: 2, type: 'task', name: 'Task' };
    const event = { data: row, menuItem: { label: 'Edit', action: 'edit' } };
    const editable = { data: row, action: 'edit', value: 'yes' };
    const rowEmit = vi.fn().mockName('rowAction.emit');
    const inputEmit = vi.fn().mockName('editableSaved.emit');
    const checkboxEmit = vi.fn().mockName('editableCheckbox.emit');
    const linkEmit = vi.fn().mockName('linkClicked.emit');
    component.rowActionClicked = { emit: rowEmit } as never;
    component.editableSaved = { emit: inputEmit } as never;
    component.editableCheckbox = { emit: checkboxEmit } as never;
    component.linkClicked = { emit: linkEmit } as never;
    component.rowAction(event);
    component.editableInputSaved(editable);
    component.editableCheckboxSaved(row, editable, false);
    component.onLinkClicked();
    expect(rowEmit).toHaveBeenCalledExactlyOnceWith(event);
    expect(inputEmit).toHaveBeenCalledExactlyOnceWith(editable);
    expect(checkboxEmit).toHaveBeenCalledExactlyOnceWith(editable);
    expect(linkEmit).toHaveBeenCalledOnce();
  });

  it('delegates selection state and bulk selection to the data source', () => {
    const { component } = makeComponent();
    component.dataSource.isAllSelected = vi.fn().mockName('isAllSelected').mockReturnValue(true);
    component.dataSource.hasSelected = vi.fn().mockName('hasSelected').mockReturnValue(true);
    component.dataSource.indeterminate = vi.fn().mockName('indeterminate').mockReturnValue(false);
    component.dataSource.toggleAll = vi.fn().mockName('toggleAll');
    expect(component.isAllSelected()).toBe(true);
    expect(component.hasSelected()).toBe(true);
    expect(component.indeterminate()).toBe(false);
    component.toggleAll();
    expect(component.dataSource.toggleAll).toHaveBeenCalledOnce();
  });

  it('uses the task color before a row color, and tolerates missing colors', () => {
    const { component } = makeComponent();
    const row = { id: 1, type: 'task', name: 'row', color: '#123456', tasks: [{ color: 'abcdef' }] };
    expect(component.colorBarStyle(row)).toStrictEqual({ 'box-shadow': 'inset 8px 0 0 #abcdef' });
    const withoutTasks = { ...row, tasks: [] };
    expect(component.colorBarStyle(withoutTasks)).toStrictEqual({ 'box-shadow': 'inset 8px 0 0 #123456' });
    expect(component.colorBarStyle({ id: 2, type: 'task', name: 'empty' })).toStrictEqual({});
  });

  it('synchronizes the table and scrollbar and exposes scroll commands', () => {
    const { component } = makeComponent();
    const table = document.createElement('div');
    const bar = document.createElement('div');
    const scrollTo = vi.fn().mockName('scrollTo');
    table.scrollTo = scrollTo;
    Object.defineProperty(table, 'scrollWidth', { value: 500 });
    Object.defineProperty(table, 'clientWidth', { value: 100 });
    component.tableScroll = { nativeElement: table } as never;
    component.tableXScroll = { nativeElement: bar } as never;
    component['cd'] = { markForCheck: vi.fn().mockName('markForCheck') } as never;
    component.atScrollStart = true;
    component.atScrollEnd = false;
    table.scrollLeft = 30;
    component.onTableScroll();
    expect(bar.scrollLeft).toBe(30);
    expect(component.atScrollStart).toBe(false);
    bar.scrollLeft = 40;
    component.onXScroll();
    expect(table.scrollLeft).toBe(40);
    component.scrollToStart();
    component.scrollToEnd();
    expect(scrollTo).toHaveBeenNthCalledWith(1, { left: 0, behavior: 'smooth' });
    expect(scrollTo).toHaveBeenNthCalledWith(2, { left: 500, behavior: 'smooth' });
  });

  it('emits checkbox and temperature actions', () => {
    const { component } = makeComponent();
    const emit = vi.fn().mockName('checkboxChanged.emit');
    const temperature = vi.fn().mockName('temperatureInformationClicked.emit');
    component.checkboxChanged = { emit } as never;
    component.temperatureInformationClicked = { emit: temperature } as never;
    const row = { id: 2, type: 'task', name: 'Task' };
    component.toggleAttack({ checked: true } as never, row, 'cmd' as never);
    component.temperatureInformationEmit();
    expect(emit).toHaveBeenCalledExactlyOnceWith({ row, columnType: 'cmd', checked: true });
    expect(temperature).toHaveBeenCalledOnce();
  });

  it('sorts locally on detail pages without saving settings or reloading', () => {
    const { component } = makeComponent();
    const applyClientFilter = vi.fn().mockName('applyClientFilter');
    const reload = vi.fn().mockName('reload');
    const updateTableSettings = vi.fn().mockName('updateTableSettings');
    component.dataSource.sort = { _direction: 'asc' } as never;
    component.dataSource.applyClientFilter = applyClientFilter;
    component.dataSource.reload = reload;
    component['uiSettings'] = { updateTableSettings } as never;
    component.filterQueryFormGroup = new FormGroup({ textFilter: new FormControl('alice') });
    component.selectedFilterColumn = { id: 1, dataKey: 'name' };
    component.isDetailPage = true;
    component.filterMode = 'client';
    component.onColumnHeaderClick({ id: 2, dataKey: 'name', parent: 'user', isSortable: true });
    expect(component.dataSource.sortingColumn).toMatchObject({
      id: 2,
      dataKey: 'name',
      parent: 'user',
      direction: 'asc'
    });
    expect(applyClientFilter).toHaveBeenCalledExactlyOnceWith('alice', component.selectedFilterColumn);
    expect(reload).not.toHaveBeenCalled();
    expect(updateTableSettings).not.toHaveBeenCalled();
  });

  describe('column settings and filtering', () => {
    it('keeps only available columns in saved order and freezes the first visible data column', () => {
      const { component } = makeComponent();
      component.tableColumns = [{ id: 1 }, { id: 2 }, { id: 3 }];
      component['leadingStickyIds'] = new Set();
      component.isSelectable = true;
      component.stickyLeadingColumns = 1;
      component.contextMenuService = { getHasContextMenu: () => true } as never;

      component.setDisplayedColumns([3, 99, 1]);

      expect(component.displayedColumns).toStrictEqual([COL_SELECT + '', '3', '1', COL_ROW_ACTION + '']);
      expect(component.isLeadingSticky(component.tableColumns[2])).toBe(true);
      expect(component.isLeadingSticky(component.tableColumns[0])).toBe(false);
      expect(component.stickyTrailingEnabled).toBe(true);
      component.setDisplayedColumns([2]);
      expect(component.isLeadingSticky(component.tableColumns[2])).toBe(false);
      expect(component.isLeadingSticky(component.tableColumns[1])).toBe(true);
    });

    it('persists selected columns after confirmation, but leaves settings unchanged on cancellation', () => {
      const { component } = makeComponent();
      component.tableColumns = [{ id: 1 }, { id: 2 }];
      component.columnLabels = { 1: 'Name', 2: 'Status', 3: 'Unavailable' };
      component.displayedColumns = ['1'];
      component['leadingStickyIds'] = new Set();
      component.stickyLeadingColumns = 1;
      const updateTableSettings = vi.fn().mockName('updateTableSettings');
      const detectChanges = vi.fn().mockName('detectChanges');
      const open = vi
        .fn()
        .mockName('dialog.open')
        .mockReturnValueOnce({ afterClosed: () => of(undefined) })
        .mockReturnValueOnce({ afterClosed: () => of(['2', '1']) });
      component.dialog = { open } as never;
      component['uiSettings'] = { updateTableSettings } as never;
      component['cd'] = { detectChanges } as never;

      component.openColumnSelectionDialog();
      expect(updateTableSettings).not.toHaveBeenCalled();
      expect(open).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          data: {
            availableColumns: { 1: 'Name', 2: 'Status' },
            selectedColumns: ['1']
          }
        })
      );
      component.openColumnSelectionDialog();
      expect(component.displayedColumns).toStrictEqual(['2', '1']);
      expect(updateTableSettings).toHaveBeenCalledExactlyOnceWith(component.name, { columns: [2, 1] });
      expect(detectChanges).toHaveBeenCalledOnce();
    });

    it('chooses searchable columns and reapplies a client filter when the column changes', () => {
      const { component } = makeComponent();
      const columns = [
        { id: 1, dataKey: 'id', isSearchable: true },
        { id: 2, dataKey: 'name', isSearchable: true },
        { id: 3, dataKey: 'secret' }
      ];
      const emit = vi.fn().mockName('selectedFilterColumnChanged.emit');
      const applyClientFilter = vi.fn().mockName('applyClientFilter');
      component.tableColumns = columns;
      component.selectedFilterColumnChanged = { emit } as never;
      component.dataSource.applyClientFilter = applyClientFilter;
      component.filterQueryFormGroup = new FormGroup({ textFilter: new FormControl('alice') });
      component.filterMode = 'client';
      component.initFilterableColumns();
      component.onFilterColumnChange();
      expect(component.filterableColumns).toStrictEqual(columns.slice(0, 2));
      expect(emit).toHaveBeenCalledExactlyOnceWith(columns[1]);
      expect(applyClientFilter).toHaveBeenCalledExactlyOnceWith('alice', columns[1]);
      component.tableColumns = [columns[0], columns[2]];
      component.initFilterableColumns();
      expect(component.selectedFilterColumn).toBe(columns[0]);
    });

    it('applies and clears client filters without emitting backend requests', () => {
      const { component } = makeComponent();
      const applyClientFilter = vi.fn().mockName('applyClientFilter');
      const emit = vi.fn().mockName('backendSqlFilter.emit');
      component.dataSource.clearSelection = vi.fn().mockName('clearSelection');
      component.dataSource.applyClientFilter = applyClientFilter;
      component.backendSqlFilter = { emit } as never;
      component['cd'] = { markForCheck: vi.fn().mockName('markForCheck') } as never;
      component.filterQueryFormGroup = new FormGroup({ textFilter: new FormControl('alice') });
      component.selectedFilterColumn = { id: 1, dataKey: 'name' };
      component.filterMode = 'client';
      component.emitFilterValue();
      component.clearSearchBox();
      expect(applyClientFilter).toHaveBeenNthCalledWith(1, 'alice', component.selectedFilterColumn);
      expect(applyClientFilter).toHaveBeenNthCalledWith(2, '', null);
      expect(emit).not.toHaveBeenCalled();
      expect(component.filterQueryFormGroup.controls.textFilter.value).toBe('');
    });

    it.each([
      ['not valid integer', 'Only numeric values allowed'],
      ['not valid', 'Invalid filter value'],
      ['Server unavailable', 'Server unavailable']
    ])('shows and clears filter error %s', (error, expected) => {
      const { component } = makeComponent();
      component.filterQueryFormGroup = new FormGroup({ textFilter: new FormControl('bad') });
      const markForCheck = vi.fn().mockName('markForCheck');
      component['cd'] = { markForCheck } as never;
      component.setFilterError(error);
      expect(component.filterError).toBe(expected);
      expect(component.filterQueryFormGroup.controls.textFilter.errors).toStrictEqual({ filterError: expected });
      expect(component.filterQueryFormGroup.controls.textFilter.touched).toBe(true);
      component.clearFilterError();
      expect(component.filterError).toBeNull();
      expect(component.filterQueryFormGroup.controls.textFilter.errors).toBeNull();
      expect(markForCheck).toHaveBeenCalledTimes(2);
    });
  });

  describe('pagination and selection', () => {
    it.each([
      [3, 10, null, 3],
      [1, null, 20, 1],
      [0, null, null, 0]
    ])('sets cursor for page %i', (pageIndex, after, before, expectedIndex) => {
      const { component } = makeComponent();
      component.dataSource.pageAfter = 10;
      component.dataSource.pageBefore = 20;
      component.dataSource.index = 2;
      component.dataSource.pageSize = 25;
      component.dataSource.totalItems = 100;
      component.dataSource.setPaginationConfig = vi.fn().mockName('setPaginationConfig');
      component.dataSource.reload = vi.fn().mockName('reload');
      const updateTableSettings = vi.fn().mockName('updateTableSettings');
      component['uiSettings'] = { updateTableSettings } as never;
      component.isDetailPage = false;
      component.onPageChange({ pageIndex, previousPageIndex: 2, pageSize: 25, length: 100 });
      expect(component.dataSource.setPaginationConfig).toHaveBeenCalledExactlyOnceWith(
        25,
        100,
        after,
        before,
        expectedIndex
      );
      expect(updateTableSettings).toHaveBeenCalledExactlyOnceWith(component.name, {
        start: after ?? undefined,
        before: before ?? undefined,
        page: 25,
        index: expectedIndex
      });
      expect(component.dataSource.reload).toHaveBeenCalledOnce();
    });

    it('uses explicit file selection when present and otherwise asks the data source', () => {
      const { component } = makeComponent();
      const row = { id: 2, type: 'task', name: 'Selected' };
      const isSelected = vi.fn().mockName('isSelected').mockReturnValue(false);
      component.dataSource.isSelected = isSelected;
      component.isCmdFiles = [2];
      expect(component.isSelected(row)).toBe(true);
      expect(isSelected).not.toHaveBeenCalled();
      component.isCmdFiles = [];
      expect(component.isSelected(row)).toBe(false);
      expect(isSelected).toHaveBeenCalledExactlyOnceWith(row);
      component.isCmdPreproFiles = [2];
      expect(component.isPreproSelected(row)).toBe(true);
    });
  });

  describe('bulkAction', () => {
    it('should emit bulkActionClicked with selected rows as data', () => {
      const { component, mockSelection } = makeComponent();

      const row1: TestModel = { id: 1, type: 'task', name: 'Task A' };
      const row2: TestModel = { id: 2, type: 'task', name: 'Task B' };
      mockSelection.select(row1, row2);

      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Delete', action: 'delete' },
        data: { id: 0 } as BaseModel
      };

      component.bulkAction(event);

      expect(component['bulkActionClicked'].emit).toHaveBeenCalledWith(
        expect.objectContaining({
          data: [row1, row2]
        })
      );
    });

    it('should preserve menuItem from original event', () => {
      const { component } = makeComponent();

      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Archive', action: 'archive' },
        data: { id: 0 } as BaseModel
      };

      component.bulkAction(event);

      expect(component['bulkActionClicked'].emit).toHaveBeenCalledWith(
        expect.objectContaining({
          menuItem: { label: 'Archive', action: 'archive' }
        })
      );
    });

    it('should replace dummy data object with actual selected rows', () => {
      const { component, mockSelection } = makeComponent();

      const selectedRow: TestModel = { id: 5, type: 'task', name: 'Real Task' };
      mockSelection.select(selectedRow);

      const dummyData = { id: 0 } as BaseModel;
      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Delete', action: 'delete' },
        data: dummyData
      };

      component.bulkAction(event);

      const emittedEvent = (component['bulkActionClicked'].emit as Mock).mock.lastCall![0];
      expect(emittedEvent.data).not.toBe(dummyData);
      expect(emittedEvent.data).toStrictEqual([selectedRow]);
    });

    it('should emit empty array when no rows are selected', () => {
      const { component } = makeComponent();

      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Delete', action: 'delete' },
        data: { id: 0 } as BaseModel
      };

      component.bulkAction(event);

      expect(component['bulkActionClicked'].emit).toHaveBeenCalledWith(
        expect.objectContaining({
          data: []
        })
      );
    });
  });

  describe('exportAction', () => {
    it('should emit exportActionClicked with selected rows as data', () => {
      const { component, mockSelection } = makeComponent();

      const row1: TestModel = { id: 1, type: 'task', name: 'Task A' };
      const row2: TestModel = { id: 2, type: 'task', name: 'Task B' };
      mockSelection.select(row1, row2);

      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Excel', action: 'export-excel' },
        data: { id: 0 } as BaseModel
      };

      component.exportAction(event);

      expect(component['exportActionClicked'].emit).toHaveBeenCalledWith(
        expect.objectContaining({
          data: [row1, row2]
        })
      );
    });

    it('should preserve menuItem from original event', () => {
      const { component } = makeComponent();

      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'CSV', action: 'export-csv' },
        data: { id: 0 } as BaseModel
      };

      component.exportAction(event);

      expect(component['exportActionClicked'].emit).toHaveBeenCalledWith(
        expect.objectContaining({
          menuItem: { label: 'CSV', action: 'export-csv' }
        })
      );
    });

    it('should replace dummy data object with actual selected rows', () => {
      const { component, mockSelection } = makeComponent();

      const selectedRow: TestModel = { id: 5, type: 'task', name: 'Real Task' };
      mockSelection.select(selectedRow);

      const dummyData = { id: 0 } as BaseModel;
      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Excel', action: 'export-excel' },
        data: dummyData
      };

      component.exportAction(event);

      const emittedEvent = (component['exportActionClicked'].emit as Mock).mock.lastCall![0];
      expect(emittedEvent.data).not.toBe(dummyData);
      expect(emittedEvent.data).toStrictEqual([selectedRow]);
    });

    it('should emit empty array when no rows are selected', () => {
      const { component } = makeComponent();

      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Excel', action: 'export-excel' },
        data: { id: 0 } as BaseModel
      };

      component.exportAction(event);

      expect(component['exportActionClicked'].emit).toHaveBeenCalledWith(
        expect.objectContaining({
          data: []
        })
      );
    });

    it('should emit data as an iterable array (regression: rawData is not iterable)', () => {
      const { component, mockSelection } = makeComponent();

      const row: TestModel = { id: 7, type: 'task', name: 'Iterable Task' };
      mockSelection.select(row);

      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Excel', action: 'export-excel' },
        data: { id: 0 } as BaseModel
      };

      component.exportAction(event);

      const emittedEvent = (component['exportActionClicked'].emit as Mock).mock.lastCall![0];
      expect(Array.isArray(emittedEvent.data)).toBe(true);
      expect(() => {
        for (const _ of emittedEvent.data) {
          /* iteration must not throw */
        }
      }).not.toThrow();
    });

    it('should emit the same selected rows as bulkAction (parity)', () => {
      const { component, mockSelection } = makeComponent();

      const row1: TestModel = { id: 11, type: 'task', name: 'Shared A' };
      const row2: TestModel = { id: 12, type: 'task', name: 'Shared B' };
      mockSelection.select(row1, row2);

      const bulkEvent: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Delete', action: 'delete' },
        data: { id: 0 } as BaseModel
      };
      const exportEvent: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Excel', action: 'export-excel' },
        data: { id: 0 } as BaseModel
      };

      component.bulkAction(bulkEvent);
      component.exportAction(exportEvent);

      const bulkData = (component['bulkActionClicked'].emit as Mock).mock.lastCall![0].data;
      const exportData = (component['exportActionClicked'].emit as Mock).mock.lastCall![0].data;
      expect(exportData).toStrictEqual(bulkData);
    });

    it('should emit the current selection, not a stale snapshot', () => {
      const { component, mockSelection } = makeComponent();

      const initialRow: TestModel = { id: 21, type: 'task', name: 'Initial' };
      mockSelection.select(initialRow);

      const event: ActionMenuEvent<BaseModel> = {
        menuItem: { label: 'Excel', action: 'export-excel' },
        data: { id: 0 } as BaseModel
      };
      component.exportAction(event);

      const newRow: TestModel = { id: 22, type: 'task', name: 'Added Later' };
      mockSelection.select(newRow);
      component.exportAction(event);

      const emitSpy = component['exportActionClicked'].emit;
      expect(emitSpy).toHaveBeenNthCalledWith(1, expect.objectContaining({ data: [initialRow] }));
      expect(emitSpy).toHaveBeenNthCalledWith(2, expect.objectContaining({ data: [initialRow, newRow] }));
    });

    it('should not mutate the original event object', () => {
      const { component, mockSelection } = makeComponent();

      const selectedRow: TestModel = { id: 31, type: 'task', name: 'Selected' };
      mockSelection.select(selectedRow);

      const originalData = { id: 0 } as BaseModel;
      const originalMenuItem = { label: 'Excel', action: 'export-excel' };
      const event: ActionMenuEvent<BaseModel> = {
        menuItem: originalMenuItem,
        data: originalData
      };

      component.exportAction(event);

      expect(event.data).toBe(originalData);
      expect(event.menuItem).toBe(originalMenuItem);
    });
  });

  describe('copyCellValue', () => {
    const row: TestModel = { id: 1, type: 'task', name: 'Task A' };
    const copy = { label: 'Task name', value: (data: BaseModel) => (data as TestModel).name };

    function makeCopyComponent(copied: boolean) {
      const { component } = makeComponent();
      const clipboard = {
        copy: vi.fn().mockName('Clipboard.copy').mockReturnValue(copied)
      };
      const alertService = {
        showSuccessMessage: vi.fn().mockName('AlertService.showSuccessMessage'),
        showErrorMessage: vi.fn().mockName('AlertService.showErrorMessage')
      };
      const focusMonitor = {
        focusVia: vi.fn().mockName('FocusMonitor.focusVia')
      };
      component['clipboard'] = clipboard as never;
      component['alertService'] = alertService as never;
      component['focusMonitor'] = focusMonitor as never;
      return { component, clipboard, alertService, focusMonitor };
    }

    /** Click event on a copy button; screen coordinates of 0 mean the click was triggered via keyboard */
    function clickOn(button: HTMLElement, screenX = 100, screenY = 100): MouseEvent {
      const event = new MouseEvent('click', { screenX, screenY });
      Object.defineProperty(event, 'currentTarget', { value: button });
      return event;
    }

    it('should copy the configured value and show a success message', () => {
      const { component, clipboard, alertService } = makeCopyComponent(true);

      component.copyCellValue(copy, row, clickOn(document.createElement('button')));

      expect(clipboard.copy).toHaveBeenCalledExactlyOnceWith('Task A');
      expect(alertService.showSuccessMessage).toHaveBeenCalledExactlyOnceWith(
        'Task name successfully copied to clipboard.'
      );
      expect(alertService.showErrorMessage).not.toHaveBeenCalled();
    });

    it('should show an error message when copying fails', () => {
      const { component, alertService } = makeCopyComponent(false);

      component.copyCellValue(copy, row, clickOn(document.createElement('button')));

      expect(alertService.showErrorMessage).toHaveBeenCalledExactlyOnceWith('Could not copy task name to clipboard.');
      expect(alertService.showSuccessMessage).not.toHaveBeenCalled();
    });

    it('should attribute the refocused button to the mouse after a mouse click', () => {
      const { component, focusMonitor } = makeCopyComponent(true);
      const button = document.createElement('button');

      component.copyCellValue(copy, row, clickOn(button));

      expect(focusMonitor.focusVia).toHaveBeenCalledExactlyOnceWith(button, 'mouse');
    });

    it('should attribute the refocused button to the keyboard after a keyboard activation', () => {
      const { component, focusMonitor } = makeCopyComponent(true);
      const button = document.createElement('button');

      component.copyCellValue(copy, row, clickOn(button, 0, 0));

      expect(focusMonitor.focusVia).toHaveBeenCalledExactlyOnceWith(button, 'keyboard');
    });
  });

  describe('HTTableComponent template', () => {
    let uiSettings: MockedObject<UiSettingsService>;
    let dataSource: MockedObject<BaseDataSource<TestModel>>;

    beforeEach(async () => {
      uiSettings = {
        getTableSettings: vi.fn().mockName('UiSettingsService.getTableSettings').mockReturnValue([1]),
        getTableConfig: vi.fn().mockName('UiSettingsService.getTableConfig').mockReturnValue(null),
        updateTableSettings: vi.fn().mockName('UiSettingsService.updateTableSettings')
      } as MockedObject<UiSettingsService>;
      dataSource = {
        loading$: of(false),
        connect: vi.fn().mockName('BaseDataSource.connect').mockReturnValue(of([])),
        disconnect: vi.fn().mockName('BaseDataSource.disconnect'),
        setPaginationConfig: vi.fn().mockName('BaseDataSource.setPaginationConfig')
      } as unknown as MockedObject<BaseDataSource<TestModel>>;

      await TestBed.configureTestingModule({
        imports: [CoreComponentsModule],
        providers: [
          provideHttpClient(),
          provideRouter([]),
          provideDisabledMaterialAnimations(),
          { provide: UiSettingsService, useValue: uiSettings }
        ]
      }).compileComponents();
    });

    it.each([true, false])('renders the header checkbox when sortable is %s', async (isSortable) => {
      const fixture = TestBed.createComponent(HTTableComponent);
      const change = vi.fn().mockName('headerCheckbox.change');

      fixture.componentRef.setInput('name', 'accessPermissionGroupsUserTable');
      fixture.componentRef.setInput('columnLabels', { 1: 'Read' });
      fixture.componentRef.setInput('tableColumns', [
        {
          id: 1,
          isSortable,
          headerCheckbox: {
            state: signal({ checked: false, indeterminate: false, disabled: false }),
            change
          }
        }
      ]);
      fixture.componentRef.setInput('dataSource', dataSource);

      fixture.autoDetectChanges();
      await fixture.whenStable();

      const sort = vi.spyOn(fixture.componentInstance.matSort, 'sort');
      const headerClick = vi.spyOn(fixture.componentInstance, 'onColumnHeaderClick').mockImplementation(() => {});

      const root: HTMLElement = fixture.nativeElement;
      const checkbox = root.querySelector<HTMLInputElement>('input[aria-label="Select all Read"]')!;
      const sortButton = root.querySelector<HTMLButtonElement>('button[aria-label="Sort by Read"]');

      expect(checkbox.tabIndex).toBe(0);
      expect(checkbox.closest('button, [role="button"]')).toBeNull();
      expect(sortButton !== null).toBe(isSortable);

      checkbox.click();

      expect(change).toHaveBeenCalledExactlyOnceWith(true);
      expect(sort).not.toHaveBeenCalled();
      expect(headerClick).not.toHaveBeenCalled();

      const space = new KeyboardEvent('keydown', { key: ' ', keyCode: 32, bubbles: true, cancelable: true });
      expect(checkbox.dispatchEvent(space)).toBe(true);
      expect(sort).not.toHaveBeenCalled();

      if (sortButton) {
        expect(sortButton.tabIndex).toBe(0);
        sortButton.click();
        await fixture.whenStable();

        expect(sort).toHaveBeenCalledTimes(1);
        expect(headerClick).toHaveBeenCalledTimes(1);
        expect(change).toHaveBeenCalledTimes(1);
        expect(sortButton.closest('th')?.getAttribute('aria-sort')).toBe('ascending');
        expect(sortButton.hasAttribute('aria-sort')).toBe(false);
      }
    });
  });
});
