import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseModel } from '@models/base.model';
import { JLog } from '@models/log.model';

import { UiSettingsService } from '@services/shared/ui-settings.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';
import { LogsTableComponent } from '@components/tables/logs-table/logs-table.component';
import { LogsTableCol, LogsTableColumnLabel } from '@components/tables/logs-table/logs-table.constants';

import { LogsDataSource } from '@datasources/logs.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockLogsDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestLogsTableComponent extends LogsTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(LogsTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockLogsDataSource() as unknown as LogsDataSource;
  }
}

describe('LogsTableComponent', () => {
  let component: TestLogsTableComponent;
  let fixture: ComponentFixture<TestLogsTableComponent>;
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
      declarations: [TestLogsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestLogsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose columns for logs', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items: JLog[] = [
        { id: 1, type: 'log', level: 'information', issuer: 'API', issuerId: '1', message: 'test', time: 0 }
      ];
      const event: ActionMenuEvent<JLog[]> = { data: items, menuItem: { action: 'excel', label: '' } };
      component.table.displayedColumns = component.tableColumns.map((col) => col.id.toString());

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        LogsTableColumnLabel,
        'hashtopolis-logs'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      const visibleIds = [LogsTableCol.ID, LogsTableCol.TIME];
      component.table.displayedColumns = visibleIds.map(String);
      const items: JLog[] = [
        { id: 1, type: 'log', level: 'information', issuer: 'API', issuerId: '1', message: 'test', time: 0 },
        { id: 2, type: 'log', level: 'error', issuer: 'User', issuerId: '2', message: 'error', time: 0 }
      ];
      const event: ActionMenuEvent<JLog[]> = { data: items, menuItem: { action: 'excel', label: '' } };

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => visibleIds.includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        LogsTableColumnLabel,
        'hashtopolis-logs'
      );
    });
  });
});

describe('LogsTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<LogsTableComponent>;
  let component: LogsTableComponent;
  let loadAllMock: MockInstance<LogsDataSource['loadAll']>;
  const row = {
    id: 17,
    type: 'logs',
    level: 'eRROR',
    issuer: 'API',
    issuerId: '9',
    message: 'Request failed',
    time: 1704067200
  };
  const timestamp = '2024-01-01 01:00:00';

  beforeEach(() => {
    const loadAll = vi.spyOn(LogsDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      declarations: [LogsTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).overrideTemplate(LogsTableComponent, '');
    vi.spyOn(TestBed.inject(UiSettingsService), 'getDateTimeFormat').mockReturnValue('yyyy-MM-dd HH:mm:ss');
    fixture = TestBed.createComponent(LogsTableComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    loadAllMock = loadAll;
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
    ['level', 'Error'],
    ['issuerId', 'API-ID-9'],
    ['message', 'Request failed']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([
    ['time', timestamp],
    ['level', 'Error'],
    ['issuerId', 'API-ID-9']
  ])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
});
