import { firstValueFrom } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseModel } from '@models/base.model';
import { SearchHashModel } from '@models/hash.model';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { SearchHashTableComponent } from '@components/tables/search-hash-table/search-hash-table.component';
import {
  SearchHashTableCol,
  SearchHashTableColumnLabel
} from '@components/tables/search-hash-table/search-hash-table.constants';

import { SearchHashDataSource } from '@datasources/search-hash.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockSearchHashDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestSearchHashTableComponent extends SearchHashTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(SearchHashTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockSearchHashDataSource() as unknown as SearchHashDataSource;
  }
}

describe('SearchHashTableComponent', () => {
  let component: TestSearchHashTableComponent;
  let fixture: ComponentFixture<TestSearchHashTableComponent>;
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
      declarations: [TestSearchHashTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestSearchHashTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose columns for search hash', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items: SearchHashModel[] = [
        { id: 1, type: 'hash', hash: 'abc', plaintext: '', hashlists: [], hashInfo: '' }
      ];
      const event: ActionMenuEvent<SearchHashModel[]> = {
        menuItem: { label: '', action: 'excel' },
        data: items
      };
      component.table.displayedColumns = component.tableColumns.map((col) => String(col.id));

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        SearchHashTableColumnLabel,
        'hashtopolis-search-hash'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      const visibleIds: number[] = [SearchHashTableCol.HASH, SearchHashTableCol.PLAINTEXT];
      component.table.displayedColumns = visibleIds.map(String);
      const items: SearchHashModel[] = [
        { id: 1, type: 'hash', hash: 'abc', plaintext: '', hashlists: [], hashInfo: '' },
        { id: 2, type: 'hash', hash: 'def', plaintext: '', hashlists: [], hashInfo: '' }
      ];
      const event: ActionMenuEvent<SearchHashModel[]> = {
        menuItem: { label: '', action: 'excel' },
        data: items
      };

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col) => visibleIds.includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        SearchHashTableColumnLabel,
        'hashtopolis-search-hash'
      );
    });
  });
});

describe('SearchHashTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<SearchHashTableComponent>;
  let component: SearchHashTableComponent;
  let loadAllMock: MockInstance<SearchHashDataSource['loadAll']>;
  const row = {
    id: 17,
    type: 'search-hash',
    hash: 'fixture-hash',
    plaintext: 'example',
    hashInfo: 'Source',
    hashlists: [
      { id: 18, name: 'Staging' },
      { id: 20, name: 'QA' }
    ]
  };

  beforeEach(() => {
    const loadAll = vi.spyOn(SearchHashDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      declarations: [SearchHashTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).overrideTemplate(SearchHashTableComponent, '');
    fixture = TestBed.createComponent(SearchHashTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('search', ['fixture-hash']);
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
    ['hashinfo', 'Source'],
    ['hashlists', 'Staging|QA']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it('links the hashlists column to the associated record', async () => {
    const links = await firstValueFrom(column('hashlists').routerLink!(row));

    expect(links).toStrictEqual([
      { routerLink: ['/hashlists', 'hashlist', 18, 'edit'], label: 'Staging' },
      { routerLink: ['/hashlists', 'hashlist', 20, 'edit'], label: 'QA' }
    ]);
  });
  it('loads again when the search terms change', () => {
    const search = vi.spyOn(component.dataSource, 'setSearch').mockImplementation(() => {});
    loadAllMock.mockClear();

    fixture.componentRef.setInput('search', ['other-hash']);
    fixture.detectChanges();

    expect(search).toHaveBeenCalledExactlyOnceWith(['other-hash']);
    expect(loadAllMock).toHaveBeenCalledExactlyOnceWith();
  });
  it('exports an empty value when no hashlists match', async () => {
    const unmatched = { ...row, hashlists: [] };
    await expect(column('hashlists').export!(unmatched)).resolves.toBe('');
  });
});
