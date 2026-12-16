import { of } from 'rxjs';
import type { Mock, MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { BaseModel } from '@models/base.model';
import { JFile } from '@models/file.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { RowActionMenuAction } from '@components/menus/row-action-menu/row-action-menu.constants';
import { FilesTableComponent } from '@components/tables/files-table/files-table.component';
import {
  CHECKSUM_PENDING_LABEL,
  FilesRowAction,
  FilesTableCol,
  FilesTableColumnLabel
} from '@components/tables/files-table/files-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { FilesDataSource } from '@datasources/files.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';
import { FilePreviewDialogComponent } from '@src/app/shared/dialog/file-preview-dialog/file-preview-dialog.component';

class MockFilesDataSource {
  autoRefreshService = { refreshPage: false };
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
  startAutoRefresh() {}
  stopAutoRefresh() {}
}

class TestFilesTableComponent extends FilesTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(FilesTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockFilesDataSource() as unknown as FilesDataSource;
  }
}

describe('FilesTableComponent', () => {
  let component: TestFilesTableComponent;
  let fixture: ComponentFixture<TestFilesTableComponent>;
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
      declarations: [TestFilesTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestFilesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose columns for files', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });

    it('should offer the auto-refresh toggle', () => {
      const table = fixture.nativeElement.querySelector('ht-table') as {
        supportsAutoRefresh?: boolean;
      };
      expect(table.supportsAutoRefresh).toBe(true);
    });

    it('should not offer auto-refresh when embedded as detail list', () => {
      component.isDetailPage = true;
      fixture.detectChanges();
      const table = fixture.nativeElement.querySelector('ht-table') as {
        supportsAutoRefresh?: boolean;
      };
      expect(table.supportsAutoRefresh).toBe(false);
    });
  });

  describe('checksum column', () => {
    const CHECKSUM = 'af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262';

    function checksumColumn(): HTTableColumn {
      const column = component.tableColumns.find((col) => col.id === FilesTableCol.CHECKSUM);
      expect(column).toBeDefined();
      return column!;
    }

    it('should offer a checksum column bound to the backend attribute', () => {
      const column = checksumColumn();

      expect(column.dataKey).toBe('checksum');
      expect(column.isSearchable).toBe(true);
    });

    it('should render a computed checksum in full', () => {
      const file = { id: 7, filename: 'a.txt', checksum: CHECKSUM } as JFile;

      expect(checksumColumn().render!(file)).toBe(CHECKSUM);
    });

    it('should render a pending checksum as not yet computed rather than blank', () => {
      const file = { id: 7, filename: 'a.txt', checksum: null } as JFile;

      expect(checksumColumn().render!(file)).toBe(CHECKSUM_PENDING_LABEL);
    });

    it('should copy the full checksum and title the truncation dialog with the filename', () => {
      const file = { id: 7, filename: 'a.txt', checksum: CHECKSUM } as JFile;
      const column = checksumColumn();

      expect(column.copy!.value(file)).toBe(CHECKSUM);
      expect(column.truncate!.dialogTitle!(file)).toBe('Checksum for: a.txt');
    });

    it('should export the checksum, and an empty cell while it is pending', async () => {
      const column = checksumColumn();

      await expect(column.export!({ id: 7, filename: 'a.txt', checksum: CHECKSUM } as JFile)).resolves.toBe(CHECKSUM);
      // Empty rather than the placeholder, so a spreadsheet cell stays blank.
      await expect(column.export!({ id: 7, filename: 'a.txt', checksum: null } as JFile)).resolves.toBe('');
    });

    it('should copy an empty string when there is no checksum to copy', () => {
      const file = { id: 7, filename: 'a.txt', checksum: null } as JFile;

      expect(checksumColumn().copy!.value(file)).toBe('');
    });
  });

  describe('rowActionClicked', () => {
    let gs: {
      update: Mock;
      chelper: Mock;
    };

    beforeEach(() => {
      gs = component['gs'] as unknown as typeof gs;
      vi.spyOn(gs, 'update').mockReturnValue(of({}));
      vi.spyOn(gs, 'chelper').mockReturnValue(of({}));
      vi.spyOn(component['alertService'], 'showSuccessMessage').mockReturnValue(undefined);
      vi.spyOn(component, 'reload').mockReturnValue(undefined);
    });

    it('should set a non-secret file to secret', () => {
      const file = { id: 7, filename: 'a.txt', isSecret: false } as JFile;
      component.rowActionClicked({ data: file, menuItem: { action: FilesRowAction.TOGGLE_SECRET, label: '' } });

      expect(gs.update).toHaveBeenCalledWith(SERV.FILES, 7, { isSecret: true });
      expect(component.reload).toHaveBeenCalled();
    });

    it('should unset a secret file', () => {
      const file = { id: 7, filename: 'a.txt', isSecret: true } as JFile;
      component.rowActionClicked({ data: file, menuItem: { action: FilesRowAction.TOGGLE_SECRET, label: '' } });

      expect(gs.update).toHaveBeenCalledWith(SERV.FILES, 7, { isSecret: false });
    });

    it('should queue the recount without reloading the stale line count', () => {
      const file = { id: 7, filename: 'a.txt', isSecret: false } as JFile;
      component.rowActionClicked({ data: file, menuItem: { action: FilesRowAction.RECOUNT_LINES, label: '' } });

      expect(gs.chelper).toHaveBeenCalledWith(SERV.HELPER, 'recountFileLines', { fileId: 7 });
      expect(component['alertService'].showSuccessMessage).toHaveBeenCalledWith(
        'Line recount for a.txt queued. The line count updates once the background job has finished.'
      );
      expect(component.reload).not.toHaveBeenCalled();
    });

    it('should queue the checksum recomputation without reloading the stale checksum', () => {
      const file = { id: 7, filename: 'a.txt', isSecret: false } as JFile;
      component.rowActionClicked({ data: file, menuItem: { action: FilesRowAction.RECOMPUTE_CHECKSUM, label: '' } });

      expect(gs.chelper).toHaveBeenCalledWith(SERV.HELPER, 'recomputeFileChecksum', { fileId: 7 });
      expect(component['alertService'].showSuccessMessage).toHaveBeenCalledWith(
        'Checksum recomputation for a.txt queued. The checksum updates once the background job has finished.'
      );
      expect(component.reload).not.toHaveBeenCalled();
    });

    it('should not update or recount on a plain edit action', () => {
      vi.spyOn(
        component as unknown as {
          rowActionEdit: () => void;
        },
        'rowActionEdit'
      ).mockReturnValue(undefined);
      const file = { id: 7, filename: 'a.txt', isSecret: false } as JFile;
      component.rowActionClicked({ data: file, menuItem: { action: RowActionMenuAction.EDIT, label: '' } });

      expect(gs.update).not.toHaveBeenCalled();
      expect(gs.chelper).not.toHaveBeenCalled();
    });
  });

  describe('auto-refresh lifecycle', () => {
    function mockDataSource() {
      return component.dataSource as unknown as MockFilesDataSource;
    }

    it('resumes auto-refresh on init when it is enabled in the settings', () => {
      const ds = mockDataSource();
      ds.autoRefreshService.refreshPage = true;
      vi.spyOn(ds, 'startAutoRefresh').mockReturnValue(undefined);

      component.ngAfterViewInit();

      expect(ds.startAutoRefresh).toHaveBeenCalled();
    });

    it('does not start auto-refresh on init when it is disabled in the settings', () => {
      const ds = mockDataSource();
      vi.spyOn(ds, 'startAutoRefresh').mockReturnValue(undefined);

      component.ngAfterViewInit();

      expect(ds.startAutoRefresh).not.toHaveBeenCalled();
    });

    it('stops auto-refresh when the table is destroyed', () => {
      const ds = mockDataSource();
      vi.spyOn(ds, 'stopAutoRefresh').mockReturnValue(undefined);

      fixture.destroy();

      expect(ds.stopAutoRefresh).toHaveBeenCalled();
    });

    it('leaves the shared auto-refresh alone when embedded as detail list', () => {
      const ds = mockDataSource();
      ds.autoRefreshService.refreshPage = true;
      vi.spyOn(ds, 'startAutoRefresh').mockReturnValue(undefined);
      vi.spyOn(ds, 'stopAutoRefresh').mockReturnValue(undefined);
      component.isDetailPage = true;

      component.ngAfterViewInit();
      fixture.destroy();

      expect(ds.startAutoRefresh).not.toHaveBeenCalled();
      expect(ds.stopAutoRefresh).not.toHaveBeenCalled();
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      component.table.displayedColumns = component.tableColumns.map((col) => col.id.toString());
      const items = [{ id: 1 }] as JFile[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JFile[]>;

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        FilesTableColumnLabel,
        'hashtopolis-files'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1 }, { id: 2 }] as JFile[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JFile[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        FilesTableColumnLabel,
        'hashtopolis-files'
      );
    });
  });
});

describe('FilesTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<FilesTableComponent>;
  let component: FilesTableComponent;
  let loadAllMock: MockInstance<FilesDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkDelete' | 'getFile'>>;
  const row = {
    id: 17,
    type: 'files',
    filename: 'sample.txt',
    size: 12,
    isSecret: false,
    fileType: 0,
    accessGroupId: 1,
    lineCount: 1,
    checksum: null
  } as JFile;

  beforeEach(() => {
    const loadAll = vi.spyOn(FilesDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      getFile: vi.fn().mockName('GlobalService.getFile')
    };
    TestBed.configureTestingModule({
      declarations: [FilesTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: GlobalService, useValue: api }]
    }).overrideTemplate(FilesTableComponent, '');
    fixture = TestBed.createComponent(FilesTableComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    loadAllMock = loadAll;
  });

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
  it('reloads the current page after a confirmed bulk deletion', () => {
    const reload = vi.spyOn(component, 'reload').mockImplementation(() => {});
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action: 'bulk-delete', data: [row] })
    } as ReturnType<MatDialog['open']>);

    component.bulkActionClicked({ data: [row], menuItem: { action: 'bulk-delete', label: '' } });

    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.FILES, [row]);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });
  it('delegates the selected file download', () => {
    component.rowActionClicked({ data: row, menuItem: { action: 'download', label: '' } });

    expect(api.getFile).toHaveBeenCalledExactlyOnceWith(SERV.GET_FILES, 17, 'sample.txt');
  });
  it('opens preview for the selected file', () => {
    const open = vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({} as ReturnType<MatDialog['open']>);

    component.rowActionClicked({ data: row, menuItem: { action: FilesRowAction.PREVIEW, label: '' } });

    expect(open).toHaveBeenCalledExactlyOnceWith(FilePreviewDialogComponent, {
      data: { file: row },
      width: '900px',
      maxWidth: '95vw'
    });
  });
});
