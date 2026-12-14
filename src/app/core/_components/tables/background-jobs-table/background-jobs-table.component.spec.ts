import { BackgroundJobStatus, BackgroundJobType } from '@constants/background-jobs.config';
import { of, throwError } from 'rxjs';
import type { Mock, MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';

import { JBackgroundJob } from '@models/background-job.model';
import { BaseModel } from '@models/base.model';
import { TableSortDirection, uiConfigDefault } from '@models/config-ui.model';

import { SERV } from '@services/main.config';
import { UiSettingsService } from '@services/shared/ui-settings.service';

import { BulkActionMenuAction } from '@components/menus/bulk-action-menu/bulk-action-menu.constants';
import { RowActionMenuAction } from '@components/menus/row-action-menu/row-action-menu.constants';
import { BackgroundJobsTableComponent } from '@components/tables/background-jobs-table/background-jobs-table.component';
import {
  BackgroundJobsTableCol,
  BackgroundJobsTableColumnLabel
} from '@components/tables/background-jobs-table/background-jobs-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { BackgroundJobsDataSource } from '@datasources/background-jobs.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockBackgroundJobsDataSource {
  autoRefreshService = { refreshPage: false };
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
  startAutoRefresh() {}
  stopAutoRefresh() {}
}

class TestBackgroundJobsTableComponent extends BackgroundJobsTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(BackgroundJobsTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockBackgroundJobsDataSource() as unknown as BackgroundJobsDataSource;
  }
}

function job(overrides: Partial<JBackgroundJob> = {}): JBackgroundJob {
  return {
    id: 3,
    type: 'backgroundJob',
    jobType: 'recount_file',
    payload: { fileId: 7 },
    status: BackgroundJobStatus.DONE,
    userId: 1,
    createdAt: 1700000000,
    startedAt: 1700000010,
    finishedAt: 1700000020,
    exitCode: 0,
    resultMessage: 'Recounted 3 lines.',
    user: { id: 1, type: 'user', name: 'admin' },
    ...overrides
  } as JBackgroundJob;
}

describe('BackgroundJobsTableComponent', () => {
  let component: TestBackgroundJobsTableComponent;
  let fixture: ComponentFixture<TestBackgroundJobsTableComponent>;
  let mockExportService: MockedObject<ExportService>;

  beforeEach(async () => {
    mockExportService = {
      handleExportAction: vi.fn().mockName('ExportService.handleExportAction')
    } as MockedObject<ExportService>;

    await TestBed.configureTestingModule({
      declarations: [TestBackgroundJobsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestBackgroundJobsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = {
      reload: vi.fn().mockName('HTTableComponent.reload')
    } as unknown as HTTableComponent<BaseModel>;
  });

  function column(id: BackgroundJobsTableCol): HTTableColumn {
    return component.tableColumns.find((col) => col.id === id)!;
  }

  function rendered(id: BackgroundJobsTableCol, row: JBackgroundJob): string {
    return String(column(id).render!(row));
  }

  describe('columns', () => {
    it('exposes one column per label', () => {
      expect(component.tableColumns.length).toBe(Object.keys(BackgroundJobsTableColumnLabel).length);
    });

    it('renders type and status labels', () => {
      expect(rendered(BackgroundJobsTableCol.TYPE, job())).toBe('Recount file lines');
      expect(rendered(BackgroundJobsTableCol.STATUS, job({ status: BackgroundJobStatus.FAILED }))).toBe('Failed');
      expect(rendered(BackgroundJobsTableCol.TYPE, job({ jobType: 'future_job' }))).toBe('future_job');
    });

    it('renders the user name, or System without a user', () => {
      expect(rendered(BackgroundJobsTableCol.USER, job())).toBe('admin');
      const systemJob = job({ userId: null });
      delete systemJob.user;
      expect(rendered(BackgroundJobsTableCol.USER, systemJob)).toBe('System');
    });

    it('renders empty cells for a pending job', () => {
      const pending = job({
        status: BackgroundJobStatus.PENDING,
        startedAt: null,
        finishedAt: null,
        exitCode: null,
        resultMessage: null
      });
      expect(rendered(BackgroundJobsTableCol.STARTED, pending)).toBe('');
      expect(rendered(BackgroundJobsTableCol.FINISHED, pending)).toBe('');
      expect(rendered(BackgroundJobsTableCol.EXIT_CODE, pending)).toBe('');
      expect(rendered(BackgroundJobsTableCol.MESSAGE, pending)).toBe('');
      expect(rendered(BackgroundJobsTableCol.CREATED, pending)).not.toBe('');
    });

    it('renders the payload as key: value pairs', () => {
      expect(rendered(BackgroundJobsTableCol.PAYLOAD, job())).toBe('fileId: 7');
    });

    it('sorts newest first by default', () => {
      const settings = uiConfigDefault.tableSettings as unknown as Record<
        string,
        {
          order: {
            id: number;
            direction: string;
          };
        }
      >;
      expect(settings['backgroundJobsTable'].order).toStrictEqual(
        expect.objectContaining({ id: BackgroundJobsTableCol.ID, direction: TableSortDirection.DESC })
      );
    });
  });

  describe('delete actions', () => {
    let gs: {
      delete: Mock;
      bulkDelete: Mock;
    };
    let dialogOpen: Mock;
    let showSuccess: Mock;
    let showInfo: Mock;
    let reload: Mock;

    function confirmDialog(action: string, data: JBackgroundJob[]) {
      dialogOpen.mockReturnValue({ afterClosed: () => of({ action, data }) } as unknown as MatDialogRef<unknown>);
    }

    beforeEach(() => {
      gs = component['gs'] as unknown as typeof gs;
      vi.spyOn(gs, 'delete').mockReturnValue(of({}));
      vi.spyOn(gs, 'bulkDelete').mockReturnValue(of({}));
      dialogOpen = vi.spyOn(component.dialog, 'open').mockReturnValue(undefined as never);
      showSuccess = vi.spyOn(component['alertService'], 'showSuccessMessage').mockReturnValue(undefined as never);
      showInfo = vi.spyOn(component['alertService'], 'showInfoMessage').mockReturnValue(undefined as never);
      reload = vi.spyOn(component, 'reload').mockReturnValue(undefined as never);
    });

    it('deletes a finished job after confirmation', () => {
      const row = job();
      confirmDialog(RowActionMenuAction.DELETE, [row]);

      component.rowActionClicked({ data: row, menuItem: { action: RowActionMenuAction.DELETE, label: '' } });

      expect(gs.delete).toHaveBeenCalledWith(SERV.BACKGROUND_JOBS, 3);
      expect(showSuccess).toHaveBeenCalledWith('Deleted background job!');
      expect(reload).toHaveBeenCalled();
    });

    it('does not open the dialog for a running job', () => {
      const row = job({ status: BackgroundJobStatus.RUNNING });

      component.rowActionClicked({ data: row, menuItem: { action: RowActionMenuAction.DELETE, label: '' } });

      expect(dialogOpen).not.toHaveBeenCalled();
      expect(gs.delete).not.toHaveBeenCalled();
      expect(showInfo).toHaveBeenCalledWith('Running jobs cannot be deleted.');
    });

    it('delete error reloads and shows no success toast', () => {
      const row = job({ status: BackgroundJobStatus.PENDING });
      confirmDialog(RowActionMenuAction.DELETE, [row]);
      gs.delete.mockReturnValue(throwError(() => ({ status: 409 })));

      component.rowActionClicked({ data: row, menuItem: { action: RowActionMenuAction.DELETE, label: '' } });

      expect(showSuccess).not.toHaveBeenCalled();
      expect(reload).toHaveBeenCalled();
    });

    it('bulk delete sends only non-running jobs and reports the skipped count', () => {
      const done = job({ id: 1 });
      const pending = job({ id: 2, status: BackgroundJobStatus.PENDING });
      const running = job({ id: 3, status: BackgroundJobStatus.RUNNING });
      confirmDialog(BulkActionMenuAction.DELETE, [done, pending]);

      component.bulkActionClicked({
        data: [done, running, pending],
        menuItem: { action: BulkActionMenuAction.DELETE, label: '' }
      });

      const dialogData = dialogOpen.mock.lastCall![1].data;
      expect(dialogData.rows).toStrictEqual([done, pending]);
      expect(gs.bulkDelete).toHaveBeenCalledWith(SERV.BACKGROUND_JOBS, [done, pending]);
      expect(showSuccess).toHaveBeenCalledWith('Deleted 2 background jobs. 1 running jobs were skipped.');
      expect(reload).toHaveBeenCalled();
    });

    it('bulk delete without running jobs does not mention skipped jobs', () => {
      const rows = [job({ id: 1 }), job({ id: 2 })];
      confirmDialog(BulkActionMenuAction.DELETE, rows);

      component.bulkActionClicked({ data: rows, menuItem: { action: BulkActionMenuAction.DELETE, label: '' } });

      expect(showSuccess).toHaveBeenCalledWith('Deleted 2 background jobs.');
    });

    it('bulk delete with only running jobs sends nothing', () => {
      const rows = [job({ id: 1, status: BackgroundJobStatus.RUNNING })];

      component.bulkActionClicked({ data: rows, menuItem: { action: BulkActionMenuAction.DELETE, label: '' } });

      expect(dialogOpen).not.toHaveBeenCalled();
      expect(gs.bulkDelete).not.toHaveBeenCalled();
      expect(showInfo).toHaveBeenCalledWith('Running jobs cannot be deleted.');
    });

    it('bulk delete error reloads and shows no success toast', () => {
      const rows = [job({ id: 1 })];
      confirmDialog(BulkActionMenuAction.DELETE, rows);
      gs.bulkDelete.mockReturnValue(throwError(() => ({ status: 409 })));

      component.bulkActionClicked({ data: rows, menuItem: { action: BulkActionMenuAction.DELETE, label: '' } });

      expect(showSuccess).not.toHaveBeenCalled();
      expect(reload).toHaveBeenCalled();
    });
  });

  describe('auto-refresh lifecycle', () => {
    function mockDataSource() {
      return component.dataSource as unknown as MockBackgroundJobsDataSource;
    }

    it('resumes auto-refresh on init when it is enabled in the settings', () => {
      const ds = mockDataSource();
      ds.autoRefreshService.refreshPage = true;
      vi.spyOn(ds, 'startAutoRefresh').mockReturnValue(undefined as never);

      component.ngAfterViewInit();

      expect(ds.startAutoRefresh).toHaveBeenCalled();
    });

    it('does not start auto-refresh on init when it is disabled in the settings', () => {
      const ds = mockDataSource();
      vi.spyOn(ds, 'startAutoRefresh').mockReturnValue(undefined as never);

      component.ngAfterViewInit();

      expect(ds.startAutoRefresh).not.toHaveBeenCalled();
    });

    it('stops auto-refresh when the table is destroyed', () => {
      const ds = mockDataSource();
      vi.spyOn(ds, 'stopAutoRefresh').mockReturnValue(undefined as never);

      fixture.destroy();

      expect(ds.stopAutoRefresh).toHaveBeenCalled();
    });
  });

  describe('exportActionClicked', () => {
    it('delegates to the export service', () => {
      component.table.displayedColumns = [String(BackgroundJobsTableCol.ID)];
      const event = { data: [job()], menuItem: { action: 'excel', label: '' } };

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        [column(BackgroundJobsTableCol.ID)],
        BackgroundJobsTableColumnLabel,
        'hashtopolis-background-jobs'
      );
    });
  });
});

describe('BackgroundJobsTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<BackgroundJobsTableComponent>;
  let component: BackgroundJobsTableComponent;
  let loadAllMock: MockInstance<BackgroundJobsDataSource['loadAll']>;
  const row = {
    id: 17,
    type: 'background-jobs',
    jobType: 'file_recount_lines',
    status: 'queued',
    userId: 3,
    user: { name: 'Ada' },
    createdAt: 1704067200,
    startedAt: null,
    finishedAt: null,
    exitCode: 0,
    resultMessage: 'Queued',
    payload: null
  };
  const timestamp = '2024-01-01 01:00:00';

  beforeEach(() => {
    const loadAll = vi.spyOn(BackgroundJobsDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      declarations: [BackgroundJobsTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).overrideTemplate(BackgroundJobsTableComponent, '');
    vi.spyOn(TestBed.inject(UiSettingsService), 'getDateTimeFormat').mockReturnValue('yyyy-MM-dd HH:mm:ss');
    fixture = TestBed.createComponent(BackgroundJobsTableComponent);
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
    ['userId', 'Ada'],
    ['createdAt', timestamp],
    ['startedAt', ''],
    ['finishedAt', ''],
    ['exitCode', '0'],
    ['resultMessage', 'Queued']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([
    ['userId', 'Ada'],
    ['createdAt', timestamp],
    ['startedAt', ''],
    ['finishedAt', ''],
    ['exitCode', '0'],
    ['resultMessage', 'Queued']
  ])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });

  it.each([
    ['jobType', 'Recount file lines'],
    ['status', 'Pending'],
    ['payload', 'fileId: 17']
  ])('exports the displayed value for %s', async (key, expected) => {
    const job = {
      ...row,
      jobType: BackgroundJobType.RECOUNT_FILE,
      status: BackgroundJobStatus.PENDING,
      payload: { fileId: 17 }
    };

    await expect(column(key).export!(job)).resolves.toBe(expected);
    expect(column(key).render!(job)).toBe(expected);
  });
});
