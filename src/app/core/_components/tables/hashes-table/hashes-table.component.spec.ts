import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseModel } from '@models/base.model';
import { JHash } from '@models/hash.model';

import { UiSettingsService } from '@services/shared/ui-settings.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HashesTableComponent } from '@components/tables/hashes-table/hashes-table.component';
import { HashesTableCol, HashesTableColColumnLabel } from '@components/tables/hashes-table/hashes-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { HashesDataSource } from '@datasources/hashes.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockHashesDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestHashesTableComponent extends HashesTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(HashesTableColColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockHashesDataSource() as unknown as HashesDataSource;
  }
}

describe('HashesTableComponent', () => {
  let component: TestHashesTableComponent;
  let fixture: ComponentFixture<TestHashesTableComponent>;
  let mockExportService: MockedObject<ExportService>;
  let mockHTTable: MockedObject<{
    reload: () => void;
  }>;

  beforeEach(async () => {
    mockExportService = {
      handleExportAction: vi.fn().mockName('ExportService.handleExportAction')
    } as MockedObject<ExportService>;
    mockHTTable = {
      reload: vi.fn().mockName('HTTableComponent.reload')
    };

    await TestBed.configureTestingModule({
      declarations: [TestHashesTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHashesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as unknown as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose exactly six columns', () => {
      expect(component.tableColumns.length).toBe(6);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items = [{ id: 1 }] as JHash[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHash[]>;
      (component.table as HTTableComponent<BaseModel>).displayedColumns = [
        String(HashesTableCol.HASHES),
        String(HashesTableCol.PLAINTEXT),
        String(HashesTableCol.SALT),
        String(HashesTableCol.CRACK_POSITION),
        String(HashesTableCol.ISCRACKED),
        String(HashesTableCol.TIMECRACKED)
      ];
      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        HashesTableColColumnLabel,
        'hashtopolis-hashes'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      (component.table as HTTableComponent<BaseModel>).displayedColumns = [
        String(HashesTableCol.HASHES),
        String(HashesTableCol.PLAINTEXT)
      ];
      const items = [{ id: 1 }, { id: 2 }] as JHash[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHash[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) =>
        [HashesTableCol.HASHES, HashesTableCol.PLAINTEXT].includes(col.id)
      );
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        HashesTableColColumnLabel,
        'hashtopolis-hashes'
      );
    });
  });
});

describe('HashesTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<HashesTableComponent>;
  let component: HashesTableComponent;
  let loadAllMock: MockInstance<HashesDataSource['loadAll']>;
  const row = {
    id: 17,
    type: 'hashes',
    hash: 'fixture-hash',
    plaintext: 'example',
    salt: 'test-salt',
    crackPos: 7,
    isCracked: true,
    timeCracked: 1704067200
  };
  const timestamp = '2024-01-01 01:00:00';

  beforeEach(() => {
    const loadAll = vi.spyOn(HashesDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      declarations: [HashesTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).overrideTemplate(HashesTableComponent, '');
    vi.spyOn(TestBed.inject(UiSettingsService), 'getDateTimeFormat').mockReturnValue('yyyy-MM-dd HH:mm:ss');
    fixture = TestBed.createComponent(HashesTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id', 23);
    fixture.componentRef.setInput('dataType', 'hashlists');
    fixture.componentRef.setInput('filterParam', 'cracked');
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
  it.each([
    ['hash', 'fixture-hash'],
    ['plaintext', 'example'],
    ['salt', 'test-salt'],
    ['crackPos', '7'],
    ['isCracked', 'true'],
    ['timeCracked', timestamp]
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['timeCracked', timestamp]])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
});
