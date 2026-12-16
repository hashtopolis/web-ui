import { firstValueFrom, of } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { BaseModel } from '@models/base.model';
import { JSuperTask } from '@models/supertask.model';

import { CrackerBinaryTypesService } from '@services/crackers/cracker-binary-types.service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';
import { SuperTasksTableComponent } from '@components/tables/supertasks-table/supertasks-table.component';
import {
  SupertasksTableCol,
  SupertasksTableColumnLabel
} from '@components/tables/supertasks-table/supertasks-table.constants';

import { SuperTasksDataSource } from '@datasources/supertasks.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockSuperTasksDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestSuperTasksTableComponent extends SuperTasksTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(SupertasksTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockSuperTasksDataSource() as unknown as SuperTasksDataSource;
  }
}

describe('SuperTasksTableComponent', () => {
  let component: TestSuperTasksTableComponent;
  let fixture: ComponentFixture<TestSuperTasksTableComponent>;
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
      declarations: [TestSuperTasksTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService },
        {
          provide: CrackerBinaryTypesService,
          useValue: { getTypeNames: () => of(new Map([[1, 'hashcat']])) }
        }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestSuperTasksTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    function column(id: SupertasksTableCol): HTTableColumn {
      const found = component.tableColumns.find((col) => col.id === id);
      expect(found, `column ${id}`).toBeDefined();
      return found as HTTableColumn;
    }

    it('should expose columns for super tasks', () => {
      expect(component.tableColumns.map((col) => col.id)).toStrictEqual([
        SupertasksTableCol.ID,
        SupertasksTableCol.NAME,
        SupertasksTableCol.PRETASKS,
        SupertasksTableCol.CRACKER_TYPE
      ]);
    });

    it('renders the cracker type name', async () => {
      const col = column(SupertasksTableCol.CRACKER_TYPE);
      const supertask: JSuperTask = { id: 1, type: 'supertask', supertaskName: 'a', crackerBinaryTypeId: 1 };
      expect(SupertasksTableColumnLabel[SupertasksTableCol.CRACKER_TYPE]).toBe('Cracker type');
      expect(col.dataKey).toBe('crackerBinaryTypeId');
      expect(col.render?.(supertask)).toBe('hashcat');
      expect(await col.export?.(supertask)).toBe('hashcat');
    });

    it('falls back for an unknown type id', async () => {
      const col = column(SupertasksTableCol.CRACKER_TYPE);
      const supertask: JSuperTask = { id: 1, type: 'supertask', supertaskName: 'a', crackerBinaryTypeId: 9 };
      expect(col.render?.(supertask)).toBe('Type #9');
      expect(await col.export?.(supertask)).toBe('Type #9');
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items: JSuperTask[] = [{ id: 1, type: 'supertask', supertaskName: 'test', crackerBinaryTypeId: 1 }];
      const event: ActionMenuEvent<JSuperTask[]> = { data: items, menuItem: { action: 'excel', label: '' } };
      component.table.displayedColumns = component.tableColumns.map((col) => String(col.id));

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        SupertasksTableColumnLabel,
        'hashtopolis-supertasks'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      const visibleIds = [SupertasksTableCol.ID, SupertasksTableCol.NAME];
      component.table.displayedColumns = visibleIds.map(String);
      const items: JSuperTask[] = [
        { id: 1, type: 'supertask', supertaskName: 'test1', crackerBinaryTypeId: 1 },
        { id: 2, type: 'supertask', supertaskName: 'test2', crackerBinaryTypeId: 1 }
      ];
      const event: ActionMenuEvent<JSuperTask[]> = { data: items, menuItem: { action: 'excel', label: '' } };

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => visibleIds.includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        SupertasksTableColumnLabel,
        'hashtopolis-supertasks'
      );
    });
  });
});

describe('SuperTasksTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<SuperTasksTableComponent>;
  let component: SuperTasksTableComponent;
  let loadAllMock: MockInstance<SuperTasksDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkDelete' | 'delete'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = {
    id: 17,
    type: 'supertasks',
    supertaskName: 'Nightly',
    amountPretasks: 3,
    crackerBinaryTypeId: 12
  } as JSuperTask;

  beforeEach(() => {
    const loadAll = vi.spyOn(SuperTasksDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [SuperTasksTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: CrackerBinaryTypesService,
          useValue: {
            getTypeNames: vi.fn().mockName('CrackerBinaryTypesService.getTypeNames').mockReturnValue(of(new Map()))
          }
        },
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } }
      ]
    }).overrideTemplate(SuperTasksTableComponent, '');
    fixture = TestBed.createComponent(SuperTasksTableComponent);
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
    ['supertaskName', 'Nightly'],
    ['pretasks', '3']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['pretasks', 3]])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it('links the supertaskName column to the associated record', async () => {
    const links = await firstValueFrom(column('supertaskName').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/tasks/', 17, 'edit'], label: 'Nightly' }]);
  });
  it('requests navigation for the edit action', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.rowActionClicked({ data: row, menuItem: { action: 'edit', label: '' } });

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/tasks/', 17, 'edit']);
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
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(SERV.SUPER_TASKS, row.id);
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
    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.SUPER_TASKS, [row]);
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });
});
