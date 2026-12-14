import { of } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { BaseModel } from '@models/base.model';
import { JHashtype } from '@models/hashtype.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HashtypesTableComponent } from '@components/tables/hashtypes-table/hashtypes-table.component';
import { HashtypesTableColumnLabel } from '@components/tables/hashtypes-table/hashtypes-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { HashtypesDataSource } from '@datasources/hashtypes.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockHashtypesDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestHashtypesTableComponent extends HashtypesTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(HashtypesTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockHashtypesDataSource() as unknown as HashtypesDataSource;
  }
}

describe('HashtypesTableComponent', () => {
  let component: TestHashtypesTableComponent;
  let fixture: ComponentFixture<TestHashtypesTableComponent>;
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
      declarations: [TestHashtypesTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHashtypesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose columns for hash types', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items: JHashtype[] = [{ id: 1, type: 'hashtype', description: '', isSalted: false, isSlowHash: false }];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHashtype[]>;
      component.table.displayedColumns = ['0', '1', '2', '3'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        HashtypesTableColumnLabel,
        'hashtopolis-hashtypes'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items: JHashtype[] = [
        { id: 1, type: 'hashtype', description: '', isSalted: false, isSlowHash: false },
        { id: 2, type: 'hashtype', description: '', isSalted: false, isSlowHash: false }
      ];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHashtype[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        HashtypesTableColumnLabel,
        'hashtopolis-hashtypes'
      );
    });
  });
});

describe('HashtypesTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<HashtypesTableComponent>;
  let component: HashtypesTableComponent;
  let loadAllMock: MockInstance<HashtypesDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkDelete' | 'delete'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = {
    id: 17,
    type: 'hashtypes',
    description: 'Example hash type',
    isSalted: true,
    isSlowHash: false
  } as JHashtype;

  beforeEach(() => {
    const loadAll = vi.spyOn(HashtypesDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [HashtypesTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } }
      ]
    }).overrideTemplate(HashtypesTableComponent, '');
    fixture = TestBed.createComponent(HashtypesTableComponent);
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
    ['description', 'Example hash type'],
    ['isSalted', 'Yes'],
    ['isSlowHash', 'No']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([
    ['isSalted', 'check_circle'],
    ['isSlowHash', '']
  ])('renders the icon for %s', (key, expected) => {
    expect(column(key).icon!(row).name).toBe(expected);
  });
  it('requests navigation for the edit action', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.rowActionClicked({ data: row, menuItem: { action: 'edit', label: '' } });

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/config', 'hashtypes', 17, 'edit']);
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
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(SERV.HASHTYPES, row.id);
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });
  it('submits a confirmed bulk deletion', () => {
    const reloadRows = vi.spyOn(component.dataSource, 'reload').mockImplementation(() => {});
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
    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.HASHTYPES, [row]);
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(reloadRows).toHaveBeenCalledTimes(1);
  });
});
