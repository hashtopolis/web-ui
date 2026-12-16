import { firstValueFrom, of } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { BaseModel } from '@models/base.model';
import { JHashlist } from '@models/hashlist.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';
import { SuperHashlistsTableComponent } from '@components/tables/super-hashlists-table/super-hashlists-table.component';
import { SuperHashlistsTableColumnLabel } from '@components/tables/super-hashlists-table/super-hashlists-table.constants';

import { SuperHashlistsDataSource } from '@datasources/super-hashlists.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockSuperHashlistsDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestSuperHashlistsTableComponent extends SuperHashlistsTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(SuperHashlistsTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockSuperHashlistsDataSource() as unknown as typeof this.dataSource;
  }
}

describe('SuperHashlistsTableComponent', () => {
  let component: TestSuperHashlistsTableComponent;
  let fixture: ComponentFixture<TestSuperHashlistsTableComponent>;
  let mockExportService: MockedObject<ExportService>;
  let mockHTTable: MockedObject<HTTableComponent<BaseModel>>;

  beforeEach(async () => {
    mockExportService = {
      handleExportAction: vi.fn().mockName('ExportService.handleExportAction')
    } as MockedObject<ExportService>;
    mockHTTable = {
      reload: vi.fn().mockName('HTTableComponent.reload')
    } as MockedObject<HTTableComponent<BaseModel>>;

    await TestBed.configureTestingModule({
      declarations: [TestSuperHashlistsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestSuperHashlistsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose columns for super hashlists', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items = [{ id: 1 }] as JHashlist[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHashlist[]>;
      component.table.displayedColumns = ['0', '1', '3', '5', '6'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        SuperHashlistsTableColumnLabel,
        'hashtopolis-super-hashlists'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1 }, { id: 2 }] as JHashlist[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHashlist[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        SuperHashlistsTableColumnLabel,
        'hashtopolis-super-hashlists'
      );
    });
  });
});

describe('SuperHashlistsTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<SuperHashlistsTableComponent>;
  let component: SuperHashlistsTableComponent;
  let loadAllMock: MockInstance<SuperHashlistsDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkDelete' | 'delete' | 'chelper'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = {
    id: 17,
    type: 'super-hashlists',
    name: 'Staging',
    hashCount: 4,
    cracked: 2,
    hashTypeDescription: 'Example hash type',
    isSecret: true,
    hashlists: [
      { id: 18, name: 'Child' },
      { id: 19, name: 'Other child' }
    ]
  } as JHashlist;

  beforeEach(() => {
    const loadAll = vi.spyOn(SuperHashlistsDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      chelper: vi.fn().mockName('GlobalService.chelper').mockReturnValue(of({})),
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [SuperHashlistsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } }
      ]
    }).overrideTemplate(SuperHashlistsTableComponent, '');
    fixture = TestBed.createComponent(SuperHashlistsTableComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    loadAllMock = loadAll;
    showSuccess = success;
    reload = vi.fn().mockName('HTTableComponent.reload');
    component.table = { reload } as unknown as HTTableComponent<BaseModel>;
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
    ['hashTypeDescription', 'Example hash type'],
    ['hashlists', 'Child|Other child']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['name', 'lock']])('renders the icon for %s', (key, expected) => {
    expect(column(key).icon!(row).name).toBe(expected);
  });
  it('links the hashlists column to the associated record', async () => {
    const links = await firstValueFrom(column('hashlists').routerLink!(row));

    expect(links).toStrictEqual([
      { routerLink: ['/hashlists', 'hashlist', 18, 'edit'], label: 'Child' },
      { routerLink: ['/hashlists', 'hashlist', 19, 'edit'], label: 'Other child' }
    ]);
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
    expect(reload).toHaveBeenCalledExactlyOnceWith();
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

  it('reports the cracked fraction for an incomplete superhashlist', async () => {
    const cracked = column('cracked');

    expect(cracked.render!(row)).toBe('2 (50%)');
    await expect(cracked.export!(row)).resolves.toBe('2 (50%)');
    expect(cracked.icon!({ ...row, cracked: 4 } as JHashlist)).toStrictEqual({
      name: 'check',
      tooltip: 'Cracked',
      cls: 'text-ok'
    });
  });
});
