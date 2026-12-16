import { of } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { BaseModel } from '@models/base.model';
import { JVoucher } from '@models/voucher.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';
import { UiSettingsService } from '@services/shared/ui-settings.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';
import { VouchersTableComponent } from '@components/tables/vouchers-table/vouchers-table.component';
import { VouchersTableCol, VouchersTableColumnLabel } from '@components/tables/vouchers-table/vouchers-table.constants';

import { VouchersDataSource } from '@datasources/vouchers.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockVouchersDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestVouchersTableComponent extends VouchersTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(VouchersTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockVouchersDataSource() as unknown as VouchersDataSource;
  }
}

describe('VouchersTableComponent', () => {
  let component: TestVouchersTableComponent;
  let fixture: ComponentFixture<TestVouchersTableComponent>;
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
      declarations: [TestVouchersTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestVouchersTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose columns for vouchers', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      component.table.displayedColumns = [
        String(VouchersTableCol.ID),
        String(VouchersTableCol.KEY),
        String(VouchersTableCol.CREATED)
      ];
      const items = [{ id: 1 }] as JVoucher[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JVoucher[]>;

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        VouchersTableColumnLabel,
        'hashtopolis-vouchers'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = [String(VouchersTableCol.ID), String(VouchersTableCol.KEY)];
      const items = [{ id: 1 }, { id: 2 }] as JVoucher[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JVoucher[]>;

      component.exportActionClicked(event);

      const visibleColumnIds = [VouchersTableCol.ID, VouchersTableCol.KEY];
      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => visibleColumnIds.includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        VouchersTableColumnLabel,
        'hashtopolis-vouchers'
      );
    });
  });
});

describe('VouchersTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<VouchersTableComponent>;
  let component: VouchersTableComponent;
  let loadAllMock: MockInstance<VouchersDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkDelete' | 'delete'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = { id: 17, type: 'vouchers', voucher: 'invite-example', time: 1704067200 } as JVoucher;
  const timestamp = '2024-01-01 01:00:00';

  beforeEach(() => {
    const loadAll = vi.spyOn(VouchersDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [VouchersTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } }
      ]
    }).overrideTemplate(VouchersTableComponent, '');
    vi.spyOn(TestBed.inject(UiSettingsService), 'getDateTimeFormat').mockReturnValue('yyyy-MM-dd HH:mm:ss');
    fixture = TestBed.createComponent(VouchersTableComponent);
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

  it('waits for the table to restore its saved page before loading', () => {
    loadAllMock.mockClear();

    component.ngOnInit();
    expect(loadAllMock).not.toHaveBeenCalled();

    component.ngAfterViewInit();
    expect(loadAllMock).toHaveBeenCalledExactlyOnceWith();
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
    ['voucher', 'invite-example'],
    ['time', timestamp]
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['time', timestamp]])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it('requests navigation for the edit action', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.rowActionClicked({ data: row, menuItem: { action: 'edit', label: '' } });

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/config', 'engine', 'vouchers', 17, 'edit']);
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
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(SERV.VOUCHER, row.id);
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
    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.VOUCHER, [row]);
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });
});
