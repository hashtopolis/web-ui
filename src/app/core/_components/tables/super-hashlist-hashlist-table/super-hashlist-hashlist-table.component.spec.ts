import { firstValueFrom, of } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { BaseModel } from '@models/base.model';
import { JHashlist } from '@models/hashlist.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';
import { SuperHashlistsHashlistsTableComponent } from '@components/tables/super-hashlist-hashlist-table/super-hashlist-hashlist-table.component';
import { SuperHashlistHashlistTableColumnLabel } from '@components/tables/super-hashlist-hashlist-table/super-hashlist-hashlist-table.constants';

import { HashlistsDataSource } from '@datasources/hashlists.datasource';

import { ExportService } from '@src/app/core/_services/export/export.service';

class MockSuperHashlistHashlistDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestSuperHashlistsHashlistsTableComponent extends SuperHashlistsHashlistsTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(SuperHashlistHashlistTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockSuperHashlistHashlistDataSource() as unknown as HashlistsDataSource;
  }
}

describe('SuperHashlistsHashlistsTableComponent', () => {
  let component: TestSuperHashlistsHashlistsTableComponent;
  let fixture: ComponentFixture<TestSuperHashlistsHashlistsTableComponent>;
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
      declarations: [TestSuperHashlistsHashlistsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestSuperHashlistsHashlistsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose columns for super hashlist hashlist', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items = [{ id: 1 }] as JHashlist[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHashlist[]>;
      component.table.displayedColumns = ['0', '1', '3', '4', '5', '6'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        SuperHashlistHashlistTableColumnLabel,
        'hashtopolis-hashlists'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1 }, { id: 2 }] as JHashlist[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHashlist[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        SuperHashlistHashlistTableColumnLabel,
        'hashtopolis-hashlists'
      );
    });
  });
});

describe('SuperHashlistsHashlistsTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<SuperHashlistsHashlistsTableComponent>;
  let component: SuperHashlistsHashlistsTableComponent;
  let loadAllMock: MockInstance<HashlistsDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkUpdate' | 'bulkDelete' | 'delete' | 'chelper'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = {
    id: 17,
    type: 'super-hashlist-hashlist',
    name: 'Staging',
    hashCount: 4,
    cracked: 2,
    format: 0,
    hashTypeId: 100,
    hashTypeDescription: 'Example hash type',
    isArchived: false
  } as JHashlist;

  beforeEach(() => {
    const loadAll = vi.spyOn(HashlistsDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      chelper: vi.fn().mockName('GlobalService.chelper').mockReturnValue(of({})),
      bulkUpdate: vi.fn().mockName('GlobalService.bulkUpdate').mockReturnValue(of({})),
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [SuperHashlistsHashlistsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } }
      ]
    }).overrideTemplate(SuperHashlistsHashlistsTableComponent, '');
    fixture = TestBed.createComponent(SuperHashlistsHashlistsTableComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    loadAllMock = loadAll;
    showSuccess = success;
    reload = vi.fn().mockName('HTTableComponent.reload');
    component.table = {
      reload,
      clearFilterError: vi.fn().mockName('HTTableComponent.clearFilterError')
    } as unknown as HTTableComponent<BaseModel>;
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
  it.each([
    ['id', '17'],
    ['name', 'Staging'],
    ['hashCount', '4'],
    ['hashTypeDescription', 'Example hash type']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['hashTypeDescription', '100 - Example hash type']])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it('requests navigation for the edit action', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.rowActionClicked({ data: row, menuItem: { action: 'edit', label: '' } });

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/hashlists', 'hashlist', 17, 'edit']);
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
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(SERV.HASHLISTS, row.id);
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
    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.HASHLISTS, [row]);
    expect(showSuccess).toHaveBeenCalledTimes(1);
  });
  it('archives the selected hashlists after confirmation', () => {
    const rows = [row, { ...row, id: 29 }];
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action: 'bulk-archive', data: rows })
    } as ReturnType<MatDialog['open']>);

    component.bulkActionClicked({ data: rows, menuItem: { action: 'bulk-archive', label: '' } });

    expect(api.bulkUpdate).toHaveBeenCalledExactlyOnceWith(SERV.HASHLISTS, rows, { isArchived: true });
    expect(showSuccess).toHaveBeenCalledTimes(1);
  });

  it('exports cracked hashes from the selected hashlist', () => {
    component.rowActionClicked({ data: row, menuItem: { action: 'export', label: '' } });

    expect(api.chelper).toHaveBeenCalledExactlyOnceWith(SERV.HELPER, 'exportCrackedHashes', { hashlistId: 17 });
    expect(showSuccess).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('exported'));
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });

  it('opens the import form for the selected hashlist', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.rowActionClicked({ data: row, menuItem: { action: 'import', label: '' } });

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/hashlists/hashlist/17/import-cracked-hashes']);
  });

  it('links the total hashes to the selected hashlist', async () => {
    const links = await firstValueFrom(column('hashCount').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/hashlists', 'hashes', 'hashlists', 17], label: '4' }]);
  });

  it('marks a fully cracked hashlist with a completion icon', () => {
    const complete = { ...row, cracked: 4 };

    expect(column('cracked').icon!(complete)).toStrictEqual({
      name: 'check_circle',
      tooltip: 'Cracked',
      cls: 'text-ok'
    });
    expect(column('cracked').icon!(row)).toStrictEqual({ name: '' });
  });

  it('switches the data source to archived hashlists', () => {
    const archived = vi.spyOn(component.dataSource, 'setIsArchived').mockImplementation(() => {});

    component.setIsArchived(true);

    expect(component.isArchived).toBe(true);
    expect(archived).toHaveBeenCalledExactlyOnceWith(true);
  });
});
