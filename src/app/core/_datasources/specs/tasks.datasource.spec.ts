import { Subject, of, throwError } from 'rxjs';
import type { Mock, MockedObject } from 'vitest';

import { ChangeDetectorRef, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Filter, FilterType, RequestParams } from '@models/request-params.model';
import { JTaskWrapperDisplay } from '@models/task.model';

import { JsonAPISerializer } from '@services/api/serializer-service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { HttpCacheService } from '@services/shared/http-cache.service';
import { AutoRefreshService } from '@services/shared/refresh/auto-refresh.service';
import { UIConfigService } from '@services/shared/storage.service';
import { LocalStorageService } from '@services/storage/local-storage.service';

import { TasksDataSource } from '@src/app/core/_datasources/tasks.datasource';
import { mockResponse } from '@src/app/testing/mock-response';

// Mock data

const MOCK_WRAPPER: JTaskWrapperDisplay = {
  id: 1,
  type: 'taskWrapperDisplay',
  taskWrapperId: 10,
  taskWrapperName: 'Test Wrapper',
  taskWrapperIsArchived: 0
} as unknown as JTaskWrapperDisplay;

/** taskWrapperId is the resource id in the JSON:API-compliant response; the map() derives it from id. */
const MOCK_WRAPPER_NO_WRAPPER_ID: JTaskWrapperDisplay = {
  id: 99,
  type: 'taskWrapperDisplay',
  taskWrapperName: 'No-ID Wrapper',
  taskWrapperIsArchived: 0
} as unknown as JTaskWrapperDisplay;

// Suite

describe('TasksDataSource', () => {
  let dataSource: TasksDataSource;
  let gsSpy: MockedObject<GlobalService>;
  let deserializeSpy: Mock;
  let refresh$: Subject<void>;

  beforeEach(() => {
    gsSpy = {
      getAll: vi.fn().mockName('GlobalService.getAll')
    } as MockedObject<GlobalService>;

    const cdrSpy = {
      markForCheck: vi.fn().mockName('ChangeDetectorRef.markForCheck'),
      detectChanges: vi.fn().mockName('ChangeDetectorRef.detectChanges')
    };
    const uiServiceSpy = {
      getUISettings: vi.fn().mockName('UIConfigService.getUISettings')
    };
    uiServiceSpy.getUISettings.mockReturnValue({});
    refresh$ = new Subject<void>();
    const autoRefreshSpy = {
      toggleAutoRefresh: vi.fn().mockName('AutoRefreshService.toggleAutoRefresh'),
      startAutoRefresh: vi.fn().mockName('AutoRefreshService.startAutoRefresh'),
      stopAutoRefresh: vi.fn().mockName('AutoRefreshService.stopAutoRefresh'),
      refresh$
    };
    const cacheSpy = {
      invalidate: vi.fn().mockName('HttpCacheService.invalidate')
    };
    const storageSpy = {
      getItem: vi.fn().mockName('LocalStorageService.getItem'),
      setItem: vi.fn().mockName('LocalStorageService.setItem')
    };
    storageSpy.getItem.mockReturnValue(null);

    gsSpy.getAll.mockReturnValue(of(mockResponse()));

    deserializeSpy = vi.spyOn(JsonAPISerializer.prototype, 'deserialize').mockReturnValue([MOCK_WRAPPER]);

    TestBed.configureTestingModule({
      providers: [
        { provide: GlobalService, useValue: gsSpy },
        { provide: ChangeDetectorRef, useValue: cdrSpy },
        { provide: UIConfigService, useValue: uiServiceSpy },
        { provide: AutoRefreshService, useValue: autoRefreshSpy },
        { provide: HttpCacheService, useValue: cacheSpy },
        { provide: LocalStorageService, useValue: storageSpy }
      ]
    });

    const injector = TestBed.inject(Injector);
    dataSource = new TasksDataSource(injector);
  });

  it('auto-refreshes the first page after a load served from the stale cache and then revalidated', () => {
    const firstPage = mockResponse({
      links: { self: '/test', next: 'http://localhost/tasks?page[after]=next-cursor' },
      meta: { page: { total_elements: 20 } }
    });
    gsSpy.getAll.mockReturnValue(of(firstPage, firstPage));
    dataSource.pageSize = 5;
    dataSource.startAutoRefresh();
    dataSource.loadAll();

    refresh$.next();

    expect(gsSpy.getAll).toHaveBeenCalledTimes(2);
    const [initialRequest, refreshRequest] = gsSpy.getAll.mock.calls;
    expect(refreshRequest).toStrictEqual(initialRequest);
  });

  // setFilterQuery()

  describe('setFilterQuery()', () => {
    it('should store the provided filter', () => {
      const filter: Filter = { field: 'taskWrapperName', operator: FilterType.EQUAL, value: 'foo' };
      dataSource.setFilterQuery(filter);
      expect(dataSource['filterQuery']).toStrictEqual(filter);
    });
  });

  // setHashlistID()

  describe('setHashlistID()', () => {
    it('should store the provided hashlist ID', () => {
      dataSource.setHashlistID(7);
      expect(dataSource['_hashlistID']).toBe(7);
    });
  });

  // setIsArchived()

  describe('setIsArchived()', () => {
    it('should set _isArchived to the provided value', () => {
      dataSource.setIsArchived(true);
      expect(dataSource['_isArchived']).toBe(true);

      dataSource.setIsArchived(false);
      expect(dataSource['_isArchived']).toBe(false);
    });

    it('should reset pageAfter, pageBefore and index', () => {
      dataSource.pageAfter = 'abc';
      dataSource.pageBefore = 'xyz';
      dataSource.index = 5;

      dataSource.setIsArchived(true);

      expect(dataSource.pageAfter).toBeNull();
      expect(dataSource.pageBefore).toBeNull();
      expect(dataSource.index).toBe(0);
    });

    it('should clear table filter and current selection as part of reset()', () => {
      dataSource.filter = 'sha1';
      dataSource.selection.select(MOCK_WRAPPER);

      dataSource.setIsArchived(true);

      expect(dataSource.filter).toBe('');
      expect(dataSource.selection.selected.length).toBe(0);
    });
  });

  // loadAll()

  describe('loadAll()', () => {
    it('should call service.getAll with SERV.TASKS_WRAPPER_DISPLAYS', () => {
      dataSource.loadAll();
      const [serviceConfig] = gsSpy.getAll.mock.lastCall!;
      expect(serviceConfig).toStrictEqual(SERV.TASKS_WRAPPER_DISPLAYS);
    });

    it('should set loading to false after a successful response', () => {
      dataSource.loadAll();
      expect(dataSource['loadingSubject'].getValue()).toBe(false);
    });

    it('should populate the data with the deserialized items', () => {
      dataSource.loadAll();
      expect(dataSource.getOriginalData().length).toBe(1);
      expect(dataSource.getOriginalData()[0].taskWrapperName).toBe(MOCK_WRAPPER.taskWrapperName);
    });

    it('should always include a taskWrapperIsArchived filter', () => {
      dataSource.loadAll();
      const [, params] = gsSpy.getAll.mock.lastCall!;
      expect((params as RequestParams).filter).toContainEqual(
        expect.objectContaining({ field: 'taskWrapperIsArchived' })
      );
    });

    it('should pass the current _isArchived value in the filter', () => {
      dataSource.setIsArchived(true);
      dataSource.loadAll();
      const [, params] = gsSpy.getAll.mock.lastCall!;
      expect((params as RequestParams).filter).toContainEqual(
        expect.objectContaining({ field: 'taskWrapperIsArchived', value: true })
      );
    });

    it('should add an extra filter when a query is provided', () => {
      const query: Filter = { field: 'taskWrapperName', operator: FilterType.EQUAL, value: 'bar' };
      dataSource.loadAll(query);
      const [, params] = gsSpy.getAll.mock.lastCall!;
      expect((params as RequestParams).filter).toContainEqual(
        expect.objectContaining({ field: 'taskWrapperName', value: 'bar' })
      );
    });

    it('should add a hashlistId filter when _hashlistID is set', () => {
      dataSource.setHashlistID(42);
      dataSource.loadAll();
      const [, params] = gsSpy.getAll.mock.lastCall!;
      expect((params as RequestParams).filter).toContainEqual(
        expect.objectContaining({ field: 'hashlistId', value: 42 })
      );
    });

    it('should not add a hashlistId filter when _hashlistID is 0', () => {
      dataSource.loadAll();
      const [, params] = gsSpy.getAll.mock.lastCall!;
      const filter = (params as RequestParams).filter ?? [];
      expect(filter.some((f: Filter) => f.field === 'hashlistId')).toBe(false);
    });

    it('should derive taskWrapperId from the resource id', () => {
      dataSource.loadAll();
      expect(dataSource.getOriginalData()[0].taskWrapperId).toBe(MOCK_WRAPPER.id);
    });

    it('should derive taskWrapperId from the resource id for every item', () => {
      deserializeSpy.mockReturnValue([MOCK_WRAPPER_NO_WRAPPER_ID]);
      dataSource.loadAll();
      expect(dataSource.getOriginalData()[0].taskWrapperId).toBe(MOCK_WRAPPER_NO_WRAPPER_ID.id);
    });

    it('should set totalItems from meta.page.total_elements', () => {
      gsSpy.getAll.mockReturnValue(of(mockResponse({ meta: { page: { total_elements: 99 } } })));
      dataSource.loadAll();
      expect(dataSource.totalItems).toBe(99);
    });

    it('should extract the page[after] cursor from links.next', () => {
      gsSpy.getAll.mockReturnValue(
        of(
          mockResponse({
            meta: { page: { total_elements: 50 } },
            links: { self: '/test', next: 'https://api/test?page%5Bafter%5D=cursor123' }
          })
        )
      );
      dataSource.loadAll();
      expect(dataSource.pageAfter).toBe('cursor123');
    });

    it('should extract the page[before] cursor from links.prev', () => {
      gsSpy.getAll.mockReturnValue(
        of(
          mockResponse({
            meta: { page: { total_elements: 50 } },
            links: { self: '/test', prev: 'https://api/test?page%5Bbefore%5D=cursorXYZ' }
          })
        )
      );
      dataSource.loadAll();
      expect(dataSource.pageBefore).toBe('cursorXYZ');
    });

    it('should set pageAfter to null when links.next is absent', () => {
      gsSpy.getAll.mockReturnValue(of(mockResponse({ meta: { page: { total_elements: 0 } } })));
      dataSource.loadAll();
      expect(dataSource.pageAfter).toBeNull();
    });

    it('should call handleFilterError and stop loading when request fails', () => {
      gsSpy.getAll.mockReturnValue(throwError(() => new Error('backend failed')));
      const handleFilterErrorSpy = vi.spyOn(dataSource as never, 'handleFilterError');

      dataSource.loadAll();

      expect(handleFilterErrorSpy).toHaveBeenCalled();
      expect(dataSource['loadingSubject'].getValue()).toBe(false);
    });
  });

  // reload()

  describe('reload()', () => {
    it('should clear selected rows before reloading', () => {
      dataSource.selection.select(MOCK_WRAPPER);
      gsSpy.getAll.mockClear();

      dataSource.reload();

      expect(dataSource.selection.selected.length).toBe(0);
      expect(gsSpy.getAll).toHaveBeenCalled();
    });

    it('should call loadAll() with filterQuery when filterQuery has a value', () => {
      const filter: Filter = { field: 'taskWrapperName', operator: FilterType.EQUAL, value: 'myTask' };
      dataSource.setFilterQuery(filter);
      gsSpy.getAll.mockClear();

      dataSource.reload();

      const [, params] = gsSpy.getAll.mock.lastCall!;
      expect((params as RequestParams).filter).toContainEqual(
        expect.objectContaining({ field: 'taskWrapperName', value: 'myTask' })
      );
    });

    it('should call loadAll() without the stored filter when filterQuery has no value', () => {
      dataSource.setFilterQuery({ field: 'taskWrapperName', operator: FilterType.EQUAL, value: '' });
      gsSpy.getAll.mockClear();

      dataSource.reload();

      expect(gsSpy.getAll).toHaveBeenCalled();
      const [, params] = gsSpy.getAll.mock.lastCall!;
      const filter = (params as RequestParams).filter ?? [];
      expect(filter.some((f: Filter) => f.field === 'taskWrapperName')).toBe(false);
    });

    it('should call loadAll() without filter args when no filterQuery is set', () => {
      gsSpy.getAll.mockClear();
      dataSource.reload();
      expect(gsSpy.getAll).toHaveBeenCalled();
    });
  });
});
