import { firstValueFrom, of } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { JAgentErrors } from '@models/agent-errors.model';
import { BaseModel } from '@models/base.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';
import { UiSettingsService } from '@services/shared/ui-settings.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { AgentErrorTableComponent } from '@components/tables/agent-error-table/agent-error-table.component';
import { AgentErrorTableColumnLabel } from '@components/tables/agent-error-table/agent-error-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { AgentErrorDatasource } from '@datasources/agent-error.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockAgentErrorDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestAgentErrorTableComponent extends AgentErrorTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(AgentErrorTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockAgentErrorDataSource() as unknown as AgentErrorDatasource;
  }
}

describe('AgentErrorTableComponent', () => {
  let component: TestAgentErrorTableComponent;
  let fixture: ComponentFixture<TestAgentErrorTableComponent>;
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
      declarations: [TestAgentErrorTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestAgentErrorTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose columns for agent errors', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items = [{ id: 1 }] as JAgentErrors[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JAgentErrors[]>;
      component.table.displayedColumns = ['0', '1', '2', '3', '4', '5'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        AgentErrorTableColumnLabel,
        'hashtopolis-task-errors'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1 }, { id: 2 }] as JAgentErrors[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JAgentErrors[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        AgentErrorTableColumnLabel,
        'hashtopolis-task-errors'
      );
    });
  });
});

describe('AgentErrorTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<AgentErrorTableComponent>;
  let component: AgentErrorTableComponent;
  let loadAllMock: MockInstance<AgentErrorDatasource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkDelete' | 'delete'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = {
    id: 17,
    type: 'agent-error',
    time: 1704067200,
    taskId: 23,
    task: { taskName: 'Nightly' },
    chunkId: 31,
    error: 'Connection lost'
  } as JAgentErrors;
  const timestamp = '2024-01-01 01:00:00';

  beforeEach(() => {
    const loadAll = vi.spyOn(AgentErrorDatasource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [AgentErrorTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } }
      ]
    }).overrideTemplate(AgentErrorTableComponent, '');
    vi.spyOn(TestBed.inject(UiSettingsService), 'getDateTimeFormat').mockReturnValue('yyyy-MM-dd HH:mm:ss');
    fixture = TestBed.createComponent(AgentErrorTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('agentId', 23);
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
    ['time', timestamp],
    ['taskId', '23'],
    ['taskName', 'Nightly'],
    ['error', 'Connection lost']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([
    ['time', timestamp],
    ['error', 'Connection lost']
  ])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it('links the taskId column to the associated record', async () => {
    const links = await firstValueFrom(column('taskId').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/tasks', 'show-tasks', 23, 'edit'], label: '23' }]);
  });
  it('links the taskName column to the associated record', async () => {
    const links = await firstValueFrom(column('taskName').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/tasks', 'show-tasks', 23, 'edit'], label: 'Nightly' }]);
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
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(SERV.AGENT_ERRORS, row.id);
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
    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.AGENT_ERRORS, [row]);
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });
});
