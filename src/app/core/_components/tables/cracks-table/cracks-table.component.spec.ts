import { firstValueFrom } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseModel } from '@models/base.model';
import { JHash } from '@models/hash.model';

import { UiSettingsService } from '@services/shared/ui-settings.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { CracksTableComponent } from '@components/tables/cracks-table/cracks-table.component';
import { CracksTableColumnLabel } from '@components/tables/cracks-table/cracks-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { CracksDataSource } from '@datasources/cracks.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockCracksDataSource {
  loadAll() {
    return Promise.resolve(undefined);
  }
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestCracksTableComponent extends CracksTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(CracksTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockCracksDataSource() as unknown as CracksDataSource;
  }
}

describe('CracksTableComponent', () => {
  let component: TestCracksTableComponent;
  let fixture: ComponentFixture<TestCracksTableComponent>;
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
      declarations: [TestCracksTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestCracksTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as unknown as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose exactly seven columns', () => {
      expect(component.tableColumns.length).toBe(7);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items = [{ id: 1 }] as JHash[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHash[]>;
      component.table.displayedColumns = ['1', '2', '3', '5', '6', '7', '8'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        CracksTableColumnLabel,
        'hashtopolis-cracks'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['1', '2'];
      const items = [{ id: 1 }, { id: 2 }] as JHash[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHash[]>;

      component.exportActionClicked(event);

      const visibleColumnIds = [1, 2];
      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => visibleColumnIds.includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        CracksTableColumnLabel,
        'hashtopolis-cracks'
      );
    });
  });
});

describe('CracksTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<CracksTableComponent>;
  let component: CracksTableComponent;
  let loadAllMock: MockInstance<CracksDataSource['loadAll']>;
  const row = {
    id: 17,
    type: 'cracks',
    timeCracked: 1704067200,
    hash: 'fixture-hash',
    plaintext: 'example',
    chunkId: 31,
    chunk: { agentId: 19, taskId: 23 },
    hashlistId: 41,
    hashlist: { name: 'Staging', format: 0 }
  } as JHash;
  const timestamp = '2024-01-01 01:00:00';

  beforeEach(() => {
    const loadAll = vi.spyOn(CracksDataSource.prototype, 'loadAll').mockImplementation(() => Promise.resolve());
    TestBed.configureTestingModule({
      declarations: [CracksTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).overrideTemplate(CracksTableComponent, '');
    vi.spyOn(TestBed.inject(UiSettingsService), 'getDateTimeFormat').mockReturnValue('yyyy-MM-dd HH:mm:ss');
    fixture = TestBed.createComponent(CracksTableComponent);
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
    ['timeCracked', timestamp],
    ['plaintext', 'example'],
    ['hash', 'fixture-hash'],
    ['agentId', '19'],
    ['taskId', '23'],
    ['chunkId', '31'],
    ['hashlistId', 'Text']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['timeCracked', timestamp]])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it('links the agentId column to the associated record', async () => {
    const links = await firstValueFrom(column('agentId').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/agents', 'show-agents', 19, 'edit'], label: 19 }]);
  });
  it('links the taskId column to the associated record', async () => {
    const links = await firstValueFrom(column('taskId').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/tasks', 'show-tasks', 23, 'edit'], label: 23 }]);
  });
  it('links the chunkId column to the associated record', async () => {
    const links = await firstValueFrom(column('chunkId').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/tasks', 'chunks', 31, 'view'], label: 31 }]);
  });
  it('returns no related links for an unassigned crack', async () => {
    const unassigned = { ...row, chunk: undefined, chunkId: null };

    for (const key of ['agentId', 'taskId', 'chunkId']) {
      await expect(firstValueFrom(column(key).routerLink!(unassigned))).resolves.toStrictEqual([]);
    }
  });
});
