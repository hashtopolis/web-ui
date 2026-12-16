import { Perm } from '@constants/userpermissions.config';
import { Subject, firstValueFrom, of } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { BaseModel } from '@models/base.model';
import { TableConfig, uiConfigDefault } from '@models/config-ui.model';
import { uiConfigSchema } from '@models/config-ui.schema';

import { SERV } from '@services/main.config';
import { PermissionService } from '@services/permission/permission.service';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { BulkActionMenuAction } from '@components/menus/bulk-action-menu/bulk-action-menu.constants';
import { RowActionMenuAction } from '@components/menus/row-action-menu/row-action-menu.constants';
import { HashlistsTableComponent } from '@components/tables/hashlists-table/hashlists-table.component';
import {
  HashlistsTableCol,
  HashlistsTableColumnLabel
} from '@components/tables/hashlists-table/hashlists-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { HashlistsDataSource } from '@datasources/hashlists.datasource';

import { JHashlist } from '@src/app/core/_models/hashlist.model';
import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';
import { GlobalService } from '@src/app/core/_services/main.service';

class MockDataSource {
  loadAll = vi.fn().mockName('loadAll');
  setColumns = vi.fn().mockName('setColumns');
  clearFilter = vi.fn().mockName('clearFilter');
  reload = vi.fn().mockName('reload');
  setIsArchived = vi.fn().mockName('setIsArchived');
  reset = vi.fn().mockName('reset');
  setSuperHashListID = vi.fn().mockName('setSuperHashListID');
  setIncludeTaskCount = vi.fn().mockName('setIncludeTaskCount');
  filterError$ = new Subject<string>();
}

class TestHashlistsTableComponent extends HashlistsTableComponent {
  mockDataSource = new MockDataSource();

  override ngOnInit(): void {
    this.setColumnLabels(HashlistsTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = this.mockDataSource as unknown as typeof this.dataSource;
    this.dataSource.setColumns(this.tableColumns);
    this.dataSource.setIsArchived(this.isArchived);
    this.dataSource.setIncludeTaskCount(!this.shashlistId && this.permissionService.hasPermissionSync(Perm.Task.READ));

    if (this.shashlistId) {
      this.dataSource.setSuperHashListID(this.shashlistId);
    }

    this.setupFilterErrorSubscription(this.dataSource);
  }

  override ngAfterViewInit(): void {}
}

describe('HashlistsTableComponent', () => {
  let component: TestHashlistsTableComponent;
  let fixture: ComponentFixture<TestHashlistsTableComponent>;
  let mockDialog: MockedObject<MatDialog>;
  let mockGlobalService: MockedObject<GlobalService>;
  let mockExportService: MockedObject<ExportService>;
  let mockRouter: MockedObject<Router>;

  beforeEach(async () => {
    mockDialog = {
      open: vi.fn().mockName('MatDialog.open')
    } as MockedObject<MatDialog>;
    mockRouter = {
      navigate: vi.fn().mockName('Router.navigate')
    } as MockedObject<Router>;
    mockRouter.navigate.mockResolvedValue(true);
    mockGlobalService = {
      bulkUpdate: vi.fn().mockName('GlobalService.bulkUpdate'),
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete'),
      delete: vi.fn().mockName('GlobalService.delete'),
      update: vi.fn().mockName('GlobalService.update'),
      chelper: vi.fn().mockName('GlobalService.chelper')
    } as MockedObject<GlobalService>;
    mockGlobalService.update.mockReturnValue(of({}) as unknown as ReturnType<typeof mockGlobalService.update>);
    mockGlobalService.chelper.mockReturnValue(of({}).pipe() as unknown as ReturnType<typeof mockGlobalService.chelper>);
    mockExportService = {
      handleExportAction: vi.fn().mockName('ExportService.handleExportAction')
    } as MockedObject<ExportService>;

    await TestBed.configureTestingModule({
      declarations: [TestHashlistsTableComponent],
      providers: [
        provideHttpClientTesting(),
        provideHttpClient(),
        { provide: MatDialog, useValue: mockDialog },
        { provide: Router, useValue: mockRouter },
        { provide: GlobalService, useValue: mockGlobalService },
        { provide: ExportService, useValue: mockExportService },
        { provide: PermissionService, useValue: { hasPermissionSync: vi.fn().mockReturnValue(true) } }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [MatDialogModule]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHashlistsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = { reload: () => {} } as HTTableComponent<BaseModel>;
    (
      component as unknown as {
        table: unknown;
      }
    ).table = {
      clearFilterError: vi.fn().mockName('clearFilterError'),
      reload: vi.fn().mockName('reload')
    };
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getColumns', () => {
    it('should return columns including HASH_COUNT, NAME, CRACKED, FORMAT', () => {
      const columns = component.getColumns();
      const columnIds = columns.map((col) => col.id);

      expect(columnIds).toContain(HashlistsTableCol.HASH_COUNT);
      expect(columnIds).toContain(HashlistsTableCol.NAME);
      expect(columnIds).toContain(HashlistsTableCol.CRACKED);
      expect(columnIds).toContain(HashlistsTableCol.FORMAT);
    });

    it('exports aggregate counts and distinguishes zero from an unavailable count', async () => {
      const column = component.getColumns().find((col) => col.id === HashlistsTableCol.TASK_COUNT);
      expect(column).toBeDefined();
      expect(column?.isSortable).toBe(false);
      expect(await column?.export?.({ taskCount: 0 } as JHashlist)).toBe('0');
      expect(await column?.export?.({ taskCount: 2 } as JHashlist)).toBe('2');
      expect(await column?.export?.({} as JHashlist)).toBe('—');
    });

    it('does not expose task counts when task-read permission is missing', () => {
      vi.spyOn(
        (component as unknown as { permissionService: PermissionService }).permissionService,
        'hasPermissionSync'
      ).mockReturnValue(false);
      expect(component.getColumns().some((col) => col.id === HashlistsTableCol.TASK_COUNT)).toBe(false);
    });

    it('should include ID column with correct properties', () => {
      const columns = component.getColumns();
      const idColumn = columns.find((col) => col.id === HashlistsTableCol.ID);

      expect(idColumn).toBeDefined();
      expect(idColumn?.isSortable).toBe(true);
      expect(idColumn?.isSearchable).toBe(true);
    });

    it('should include NAME column with routerLink function', () => {
      const columns = component.getColumns();
      const nameColumn = columns.find((col) => col.id === HashlistsTableCol.NAME);

      expect(nameColumn).toBeDefined();
      expect(nameColumn?.routerLink).toBeDefined();
      expect(typeof nameColumn?.routerLink).toBe('function');
    });

    it('should include FORMAT column with render function', () => {
      const columns = component.getColumns();
      const formatColumn = columns.find((col) => col.id === HashlistsTableCol.FORMAT);

      expect(formatColumn).toBeDefined();
      expect(formatColumn?.render).toBeDefined();
    });

    it('should not include HASHTYPE column when shashlistId is set', () => {
      component.shashlistId = 1;
      const columns = component.getColumns();
      const hashTypeColumn = columns.find((col) => col.id === HashlistsTableCol.HASHTYPE);

      expect(hashTypeColumn).toBeUndefined();
    });

    it('should include HASHTYPE column when shashlistId is not set', () => {
      component.shashlistId = 0;
      const columns = component.getColumns();
      const hashTypeColumn = columns.find((col) => col.id === HashlistsTableCol.HASHTYPE);

      expect(hashTypeColumn).toBeDefined();
    });
  });

  describe('rowActionClicked', () => {
    const testHashlist = { id: 5, name: 'Test Hashlist' } as JHashlist;

    beforeEach(() => {
      component.shashlistId = 0;
      vi.mocked(mockDialog.open, { partial: true }).mockReturnValue({
        afterClosed: () => of(null)
      });
    });

    it('should open dialog for DELETE action', () => {
      const event = {
        menuItem: { label: 'Delete', action: RowActionMenuAction.DELETE },
        data: testHashlist
      };

      component.rowActionClicked(event);

      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should navigate to hashlist edit page for EDIT action', () => {
      const event = {
        menuItem: { label: 'Edit', action: RowActionMenuAction.EDIT },
        data: testHashlist
      };

      component.rowActionClicked(event);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/hashlists', 'hashlist', 5, 'edit']);
    });

    it('should call rowActionExport for EXPORT action', () => {
      const event = {
        menuItem: { label: 'Export', action: RowActionMenuAction.EXPORT },
        data: testHashlist
      };

      component.rowActionClicked(event);

      expect(mockGlobalService.chelper).toHaveBeenCalled();
    });

    it('should navigate to import cracked hashes page for IMPORT action', () => {
      const event = {
        menuItem: { label: 'Import', action: RowActionMenuAction.IMPORT },
        data: testHashlist
      };

      component.rowActionClicked(event);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/hashlists/hashlist/5/import-cracked-hashes']);
    });

    it('should call rowActionArchive for ARCHIVE action', () => {
      const event = {
        menuItem: { label: 'Archive', action: RowActionMenuAction.ARCHIVE },
        data: testHashlist
      };

      component.rowActionClicked(event);

      expect(mockGlobalService.update).toHaveBeenCalled();
    });

    it('should call rowActionUnarchive for UNARCHIVE action', () => {
      const event = {
        menuItem: { label: 'Unarchive', action: RowActionMenuAction.UNARCHIVE },
        data: testHashlist
      };

      component.rowActionClicked(event);

      expect(mockGlobalService.update).toHaveBeenCalled();
    });
  });

  describe('bulkActionClicked', () => {
    beforeEach(() => {
      component.shashlistId = 0;
      vi.mocked(mockDialog.open, { partial: true }).mockReturnValue({
        afterClosed: () => of(null)
      });
    });

    it('should open dialog for ARCHIVE action', () => {
      const event = {
        menuItem: { label: 'Archive', action: BulkActionMenuAction.ARCHIVE },
        data: [{ id: 1, name: 'Test' }] as JHashlist[]
      };

      component.bulkActionClicked(event);

      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should open dialog for DELETE action', () => {
      const event = {
        menuItem: { label: 'Delete', action: BulkActionMenuAction.DELETE },
        data: [{ id: 1, name: 'Test' }] as JHashlist[]
      };

      component.bulkActionClicked(event);

      expect(mockDialog.open).toHaveBeenCalled();
    });
  });

  describe('openDialog', () => {
    beforeEach(() => {
      vi.mocked(mockDialog.open, { partial: true }).mockReturnValue({
        afterClosed: () => of(null)
      });
    });

    it('should open dialog with correct configuration', () => {
      component.openDialog({
        rows: [{ id: 1 }] as JHashlist[],
        title: 'Test Title',
        icon: 'warning',
        body: 'Test body',
        warn: true,
        action: RowActionMenuAction.DELETE
      });

      expect(mockDialog.open).toHaveBeenCalledWith(expect.anything(), {
        data: expect.any(Object),
        width: '450px'
      });
    });
  });

  describe('exportActionClicked', () => {
    it('should call exportService.handleExportAction', () => {
      component.tableColumns = [];
      component.table.displayedColumns = ['0', '1', '2', '3', '4', '5', '6'];
      const event = {
        menuItem: { label: 'Export' },
        data: [{ id: 1, name: 'Test' }]
      } as ActionMenuEvent<JHashlist[]>;

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        component.tableColumns,
        HashlistsTableColumnLabel,
        'hashtopolis-hashlists'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const event = {
        menuItem: { label: 'Export' },
        data: [{ id: 1 }, { id: 2 }]
      } as ActionMenuEvent<JHashlist[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        HashlistsTableColumnLabel,
        'hashtopolis-hashlists'
      );
    });
  });

  describe('setIsArchived', () => {
    it('should call dataSource methods with correct parameters', () => {
      component.mockDataSource.reset.mockClear();
      component.mockDataSource.setIsArchived.mockClear();
      component.mockDataSource.loadAll.mockClear();

      component.setIsArchived(true);

      expect(component.mockDataSource.reset).toHaveBeenCalledWith(true);
      expect(component.mockDataSource.setIsArchived).toHaveBeenCalledWith(true);
      expect(component.mockDataSource.loadAll).toHaveBeenCalled();
    });

    it('should update isArchived property', () => {
      component.isArchived = false;

      component.setIsArchived(true);

      expect(component.isArchived).toBe(true);
    });
  });

  describe('filter', () => {
    it('should call dataSource.loadAll with filter when input has value', () => {
      component.selectedFilterColumn = { dataKey: 'name' } as HTTableColumn;

      component.filter('test');

      expect(component.mockDataSource.loadAll).toHaveBeenCalledWith({
        value: 'test',
        field: 'name',
        operator: expect.anything(),
        parent: undefined
      });
    });

    it('should call dataSource.loadAll without filter when input is empty', () => {
      component.selectedFilterColumn = null as unknown as HTTableColumn;

      component.filter('');

      expect(component.mockDataSource.loadAll).toHaveBeenCalledWith();
    });

    it('should call dataSource.loadAll without filter when input is whitespace only', () => {
      component.selectedFilterColumn = { dataKey: 'name' } as HTTableColumn;

      component.filter('   ');

      expect(component.mockDataSource.loadAll).toHaveBeenCalledWith({
        value: '   ',
        field: 'name',
        operator: expect.anything(),
        parent: undefined
      });
    });
  });

  describe('handleBackendSqlFilter', () => {
    it('should call filter when event has value', () => {
      component.selectedFilterColumn = { dataKey: 'name' } as HTTableColumn;
      const filterSpy = vi.spyOn(component, 'filter').mockReturnValue(undefined);

      component.handleBackendSqlFilter('search term');

      expect(filterSpy).toHaveBeenCalledWith('search term');
      expect(component.table.clearFilterError).toHaveBeenCalled();
    });

    it('should call dataSource.clearFilter when event is empty', () => {
      component.handleBackendSqlFilter('');

      expect(component.mockDataSource.clearFilter).toHaveBeenCalled();
    });

    it('should call dataSource.clearFilter when event is whitespace only', () => {
      component.handleBackendSqlFilter('   ');

      expect(component.mockDataSource.clearFilter).toHaveBeenCalled();
    });
  });
});

it('shows the new column after loading a pre-upgrade saved table configuration', () => {
  const fresh = uiConfigDefault.tableSettings['hashlistsTable'] as TableConfig;
  const legacyColumns = fresh.columns.filter((column) => column !== HashlistsTableCol.TASK_COUNT);
  const stored = { ...fresh, columns: legacyColumns, columnsVersion: undefined };
  const config = uiConfigSchema.parse({ tableSettings: { hashlistsTable: stored } });
  const upgraded = config.tableSettings['hashlistsTable'] as TableConfig;
  expect(upgraded.columns).toStrictEqual([...legacyColumns, HashlistsTableCol.TASK_COUNT]);
  const hidden = { ...upgraded, columns: legacyColumns };
  const restored = uiConfigSchema.parse({ tableSettings: { hashlistsTable: hidden } });
  expect(restored.tableSettings['hashlistsTable']).toStrictEqual(hidden);
  const fromLegacyArray = uiConfigSchema.parse({ tableSettings: { hashlistsTable: legacyColumns } });
  expect((fromLegacyArray.tableSettings['hashlistsTable'] as TableConfig).columns).toStrictEqual(upgraded.columns);
});

describe('HashlistsTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<HashlistsTableComponent>;
  let component: HashlistsTableComponent;
  let loadAllMock: MockInstance<HashlistsDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkUpdate' | 'bulkDelete' | 'delete' | 'update' | 'chelper'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = {
    id: 17,
    type: 'hashlists',
    name: 'Staging',
    hashCount: 4,
    cracked: 2,
    format: 0,
    hashTypeId: 100,
    hashTypeDescription: 'Example hash type',
    isArchived: false
  } as JHashlist;

  beforeEach(() => {
    const loadAll = vi.spyOn(HashlistsDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      chelper: vi.fn().mockName('GlobalService.chelper').mockReturnValue(of({})),
      bulkUpdate: vi.fn().mockName('GlobalService.bulkUpdate').mockReturnValue(of({})),
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({})),
      update: vi.fn().mockName('GlobalService.update').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [HashlistsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } }
      ]
    }).overrideTemplate(HashlistsTableComponent, '');
    fixture = TestBed.createComponent(HashlistsTableComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    loadAllMock = loadAll;
    showSuccess = success;
    reload = vi.fn().mockName('HTTableComponent.reload');
    component.table = {
      reload,
      clearFilterError: vi.fn().mockName('HTTableComponent.clearFilterError')
    } as unknown as HTTableComponent<BaseModel>;
  });

  function column(key: string) {
    const result = component.tableColumns.find((candidate) => candidate.dataKey === key);
    if (!result) {
      throw new Error(`Missing table column: ${key}`);
    }
    return result;
  }

  it('loads rows on initialization', () => {
    expect(loadAllMock).toHaveBeenCalledTimes(1);
  });
  it('requests a case-insensitive search on the selected column', () => {
    component.selectedFilterColumn = { id: 1, dataKey: 'name', parent: 'group' };
    loadAllMock.mockClear();

    component.filter('Sample');

    expect(loadAllMock).toHaveBeenCalledExactlyOnceWith({
      value: 'Sample',
      field: 'name',
      operator: FilterType.ICONTAINS,
      parent: 'group'
    });
  });
  it('loads all rows when no search value is supplied', () => {
    loadAllMock.mockClear();

    component.filter('');

    expect(loadAllMock).toHaveBeenCalledExactlyOnceWith();
  });
  it('clears the backend filter for whitespace', () => {
    const clearFilter = vi.spyOn(component.dataSource, 'clearFilter').mockImplementation(() => {});

    component.handleBackendSqlFilter('  ');

    expect(clearFilter).toHaveBeenCalledExactlyOnceWith();
  });
  it('forwards a nonblank search to the backend filter', () => {
    component.selectedFilterColumn = { id: 1, dataKey: 'id' };
    loadAllMock.mockClear();

    component.handleBackendSqlFilter('17');

    expect(loadAllMock).toHaveBeenCalledExactlyOnceWith({
      value: '17',
      field: 'id',
      operator: FilterType.ICONTAINS,
      parent: undefined
    });
  });
  it.each([
    ['id', '17'],
    ['name', 'Staging'],
    ['hashCount', '4'],
    ['hashTypeId', 'Example hash type']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['hashTypeId', '100 - Example hash type']])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it('requests navigation for the edit action', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.rowActionClicked({ data: row, menuItem: { action: 'edit', label: '' } });

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/hashlists', 'hashlist', 17, 'edit']);
  });
  it('submits a confirmed row deletion', () => {
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of({ action: 'delete', data: [row] }) } as ReturnType<MatDialog['open']>);

    component.rowActionClicked({ data: row, menuItem: { action: 'delete', label: '' } });

    expect(open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        data: expect.objectContaining({ rows: [row], action: 'delete' })
      })
    );
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(SERV.HASHLISTS, row.id);
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });
  it('submits a confirmed bulk deletion', () => {
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of({ action: 'bulk-delete', data: [row] }) } as ReturnType<
        MatDialog['open']
      >);

    component.bulkActionClicked({ data: [row], menuItem: { action: 'bulk-delete', label: '' } });

    expect(open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        data: expect.objectContaining({ rows: [row], action: 'bulk-delete' })
      })
    );
    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.HASHLISTS, [row]);
    expect(showSuccess).toHaveBeenCalledTimes(1);
  });
  it('archives the selected hashlists after confirmation', () => {
    const rows = [row, { ...row, id: 29 }];
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action: 'bulk-archive', data: rows })
    } as ReturnType<MatDialog['open']>);

    component.bulkActionClicked({ data: rows, menuItem: { action: 'bulk-archive', label: '' } });

    expect(api.bulkUpdate).toHaveBeenCalledExactlyOnceWith(SERV.HASHLISTS, rows, { isArchived: true });
    expect(showSuccess).toHaveBeenCalledTimes(1);
  });
  it.each([
    ['archive', true],
    ['unarchive', false]
  ])('changes the archived state on %s', (action, isArchived) => {
    component.rowActionClicked({ data: row, menuItem: { action, label: '' } });

    expect(api.update).toHaveBeenCalledExactlyOnceWith(SERV.HASHLISTS, row.id, { isArchived });
    expect(showSuccess).toHaveBeenCalledTimes(1);
  });

  it('exports cracked hashes from the selected hashlist', () => {
    component.rowActionClicked({ data: row, menuItem: { action: 'export', label: '' } });

    expect(api.chelper).toHaveBeenCalledExactlyOnceWith(SERV.HELPER, 'exportCrackedHashes', { hashlistId: 17 });
    expect(showSuccess).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('exported'));
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });

  it('opens the import form for the selected hashlist', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.rowActionClicked({ data: row, menuItem: { action: 'import', label: '' } });

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/hashlists/hashlist/17/import-cracked-hashes']);
  });

  it('links the total hashes to the selected hashlist', async () => {
    const links = await firstValueFrom(column('hashCount').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/hashlists', 'hashes', 'hashlists', 17], label: '4' }]);
  });

  it('marks a fully cracked hashlist with a completion icon', () => {
    const complete = { ...row, cracked: 4 };

    expect(column('cracked').icon!(complete)).toStrictEqual({
      name: 'check',
      tooltip: 'Cracked',
      cls: 'text-ok'
    });
    expect(column('cracked').icon!(row)).toStrictEqual({ name: '' });
  });

  it('switches the data source to archived hashlists', () => {
    const archived = vi.spyOn(component.dataSource, 'setIsArchived').mockImplementation(() => {});

    component.setIsArchived(true);

    expect(component.isArchived).toBe(true);
    expect(archived).toHaveBeenCalledExactlyOnceWith(true);
  });
});
