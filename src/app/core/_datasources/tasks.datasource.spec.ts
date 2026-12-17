import type { TaskWrapperDisplayListResponse } from '@generated/api/types';
import { zTaskWrapperDisplayListResponse } from '@generated/api/zod';
import { Subject, concat, of, throwError } from 'rxjs';
import type { MockedObject } from 'vitest';

import { ChangeDetectorRef, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ResponseWrapper } from '@models/response.model';

import { GlobalService } from '@services/main.service';
import { HttpCacheService } from '@services/shared/http-cache.service';
import { AutoRefreshService } from '@services/shared/refresh/auto-refresh.service';
import { UIConfigService } from '@services/shared/storage.service';
import { LocalStorageService } from '@services/storage/local-storage.service';

import { TasksDataSource } from '@datasources/tasks.datasource';

import { mockValidResponse } from '@src/app/testing/mock-response';

type TaskWrapperDisplayAttributes = TaskWrapperDisplayListResponse['data'][number]['attributes'];

function taskWrapperDisplayAttributes(
  overrides: Partial<TaskWrapperDisplayAttributes> = {}
): TaskWrapperDisplayAttributes {
  return {
    taskWrapperPriority: 0,
    taskWrapperMaxAgents: 0,
    taskType: 0,
    hashlistId: 1,
    accessGroupId: 1,
    taskWrapperName: '',
    displayName: 'Task',
    taskWrapperIsArchived: false,
    cracked: 0,
    taskId: 1,
    taskName: 'Task',
    color: null,
    attackCmd: '',
    chunkTime: 600,
    statusTimer: 5,
    keyspace: 0,
    keyspaceProgress: 0,
    taskPriority: 0,
    taskMaxAgents: 0,
    isSmall: false,
    isCpuTask: false,
    taskIsArchived: false,
    preprocessorId: 0,
    hashlistName: 'hashlist',
    hashCount: 0,
    hashlistCracked: 0,
    hashTypeId: 0,
    hashTypeDescription: 'MD5',
    groupName: 'Default',
    hashlistIsSecret: false,
    ...overrides
  };
}

function buildMockResponse(
  taskWrappers: {
    id: number;
    attributes: Partial<TaskWrapperDisplayAttributes>;
  }[],
  page: { total?: number; next?: string; prev?: string } = {}
): ResponseWrapper {
  return mockValidResponse(zTaskWrapperDisplayListResponse, {
    data: taskWrappers.map((t) => ({
      id: t.id,
      type: 'taskWrapperDisplay',
      attributes: taskWrapperDisplayAttributes(t.attributes)
    })),
    meta: { page: { total_elements: page.total ?? taskWrappers.length } },
    links: { self: '/test', first: '/test', last: null, next: page.next ?? null, prev: page.prev ?? null }
  });
}

describe('TasksDataSource', () => {
  let dataSource: TasksDataSource;
  let gsSpy: MockedObject<GlobalService>;
  let refresh$: Subject<void>;

  beforeEach(() => {
    refresh$ = new Subject<void>();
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

  describe('taskWrapperId mapping', () => {
    it('should set taskWrapperId from id when API does not return taskWrapperId', () => {
      const response = buildMockResponse([
        { id: 5, attributes: { displayName: 'Task A', taskType: 1 } },
        { id: 10, attributes: { displayName: 'Task B', taskType: 1 } }
      ]);
      gsSpy.getAll.mockReturnValue(of(response));

      dataSource.loadAll();

      const data = dataSource.getOriginalData();
      expect(data[0].taskWrapperId).toBe(5);
      expect(data[1].taskWrapperId).toBe(10);
    });

    it('should preserve all other fields when mapping taskWrapperId', () => {
      const response = buildMockResponse([
        { id: 5, attributes: { displayName: 'Task A', taskType: 1, hashlistId: 3 } }
      ]);
      gsSpy.getAll.mockReturnValue(of(response));

      dataSource.loadAll();

      const data = dataSource.getOriginalData();
      expect(data[0].displayName).toBe('Task A');
      expect(data[0].hashlistId).toBe(3);
      expect(data[0].id).toBe(5);
    });
  });

  describe('loadAll', () => {
    it('should set loading to false after successful load', () => {
      gsSpy.getAll.mockReturnValue(of(buildMockResponse([])));
      dataSource.loadAll();
      expect(dataSource['loadingSubject'].getValue()).toBe(false);
    });

    it('should set loading to false after failed load', () => {
      gsSpy.getAll.mockReturnValue(throwError(() => new Error('Network error')));
      dataSource.loadAll();
      expect(dataSource['loadingSubject'].getValue()).toBe(false);
    });

    it('should set data from API response', () => {
      const response = buildMockResponse([
        { id: 1, attributes: { displayName: 'Task 1' } },
        { id: 2, attributes: { displayName: 'Task 2' } }
      ]);
      gsSpy.getAll.mockReturnValue(of(response));

      dataSource.loadAll();

      expect(dataSource.getOriginalData().length).toBe(2);
    });

    it('should call reload with filter when filterQuery is set', () => {
      const filter = { field: 'name', operator: 'eq' as never, value: 'test' };
      gsSpy.getAll.mockReturnValue(of(buildMockResponse([])));

      dataSource.setFilterQuery(filter);
      dataSource.reload();

      expect(gsSpy.getAll).toHaveBeenCalled();
    });
  });

  describe('setIsArchived', () => {
    it('should reset pagination when isArchived changes', () => {
      dataSource.pageAfter = 'someCursor';
      dataSource.index = 5;

      gsSpy.getAll.mockReturnValue(of(buildMockResponse([])));
      dataSource.setIsArchived(true);

      expect(dataSource.pageAfter).toBeNull();
      expect(dataSource.index).toBe(0);
    });
  });

  describe('auto-refresh', () => {
    const pageUrl = 'https://hashtopolis.test/api/v2/ui/taskwrapperdisplays';

    // The HTTP cache answers a repeated GET with the stale cached response, then the revalidated one
    it.each([
      { shown: 'page 1', after: undefined, before: undefined, index: 0, cursors: {} },
      { shown: 'a page reached forwards', after: 'cursor-2', before: null, index: 1, cursors: { after: 'cursor-2' } },
      { shown: 'a page reached backwards', after: null, before: 'cursor-3', index: 1, cursors: { before: 'cursor-3' } }
    ])('reloads $shown when its response arrived twice', ({ after, before, index, cursors }) => {
      const shownPage = buildMockResponse([], {
        total: 75,
        next: `${pageUrl}?page%5Bafter%5D=cursor-next`,
        prev: `${pageUrl}?page%5Bbefore%5D=cursor-prev`
      });
      gsSpy.getAll.mockReturnValueOnce(concat(of(shownPage), of(shownPage))).mockReturnValue(of(shownPage));

      dataSource.pageAfter = after;
      dataSource.pageBefore = before;
      dataSource.index = index;

      dataSource.startAutoRefresh();
      dataSource.loadAll();

      refresh$.next();

      expect(gsSpy.getAll.mock.calls[1][1]?.page).toStrictEqual({ size: dataSource.pageSize, ...cursors });
      expect(dataSource.index).toBe(index);
    });
  });
});
