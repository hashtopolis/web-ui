import { defer, firstValueFrom, of, throwError } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { BaseModel } from '@models/base.model';
import { JNotification } from '@models/notification.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { NotificationOptionsService } from '@services/notifications/notification-options.service';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';
import { NotificationsTableComponent } from '@components/tables/notifications-table/notifications-table.component';
import { NotificationsTableColumnLabel } from '@components/tables/notifications-table/notifications-table.constants';

import { NotificationsDataSource } from '@datasources/notifications.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockNotificationsDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestNotificationsTableComponent extends NotificationsTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(NotificationsTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockNotificationsDataSource() as unknown as NotificationsDataSource;
  }
}

describe('NotificationsTableComponent', () => {
  let component: TestNotificationsTableComponent;
  let fixture: ComponentFixture<TestNotificationsTableComponent>;
  let mockExportService: MockedObject<ExportService>;
  let mockHTTable: MockedObject<HTTableComponent<BaseModel>>;
  let mockOptions: MockedObject<Pick<NotificationOptionsService, 'getActions' | 'getChannels'>>;

  beforeEach(async () => {
    mockExportService = {
      handleExportAction: vi.fn().mockName('ExportService.handleExportAction')
    } as MockedObject<ExportService>;
    mockHTTable = {
      reload: vi.fn().mockName('HTTableComponent.reload')
    } as MockedObject<HTTableComponent<BaseModel>>;

    mockOptions = {
      getActions: vi
        .fn()
        .mockName('NotificationOptionsService.getActions')
        .mockReturnValue(of([{ action: 'newAgent', objectType: 'Agent', allowed: true, requiredPermission: [] }])),
      getChannels: vi.fn().mockName('NotificationOptionsService.getChannels').mockReturnValue(of([]))
    } as MockedObject<Pick<NotificationOptionsService, 'getActions' | 'getChannels'>>;

    await TestBed.configureTestingModule({
      declarations: [TestNotificationsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService },
        { provide: NotificationOptionsService, useValue: mockOptions }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestNotificationsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeInstanceOf(NotificationsTableComponent);
  });

  it('links object-scoped actions using server metadata', async () => {
    const column = component.tableColumns.find((item) => item.dataKey === 'appliedTo')!;
    const notification: JNotification = {
      id: 1,
      type: 'notificationSetting',
      action: 'newAgent',
      objectId: 7,
      isActive: true,
      notification: 'Email',
      receiver: 'test@example.com',
      userId: 1
    };
    const result = column.routerLink!(notification);
    await expect(firstValueFrom(result)).resolves.toStrictEqual([
      { label: 'Agent: 7', routerLink: ['/agents', 'show-agents', 7, 'edit'] }
    ]);
  });

  it('keeps the plain object id without requesting the actions again when the helper fails', async () => {
    let requests = 0;
    mockOptions.getActions.mockReturnValue(
      defer(() => {
        requests++;
        return throwError(() => new Error('helper failed'));
      })
    );

    const failingFixture = TestBed.createComponent(TestNotificationsTableComponent);
    failingFixture.detectChanges();
    const column = failingFixture.componentInstance.tableColumns.find((item) => item.dataKey === 'appliedTo')!;
    const notification: JNotification = {
      id: 1,
      type: 'notificationSetting',
      action: 'newAgent',
      objectId: 7,
      isActive: true,
      notification: 'Email',
      receiver: 'test@example.com',
      userId: 1
    };

    // The link cell builds a new observable on every check, so a second call models the re-check after the fallback.
    const first = await firstValueFrom(column.routerLink!(notification));
    const second = await firstValueFrom(column.routerLink!(notification));

    expect(first).toStrictEqual([{ label: '7', routerLink: null }]);
    expect(second).toStrictEqual(first);
    expect(requests).toBe(1);
  });

  describe('table columns', () => {
    it('should expose columns for notifications', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items = [{ id: 1 }] as JNotification[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JNotification[]>;
      component.table.displayedColumns = ['0', '1', '2', '3', '4', '5'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        NotificationsTableColumnLabel,
        'hashtopolis-notifications'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1 }, { id: 2 }] as JNotification[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JNotification[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        expectedColumns,
        NotificationsTableColumnLabel,
        'hashtopolis-notifications'
      );
    });
  });
});

describe('NotificationsTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<NotificationsTableComponent>;
  let component: NotificationsTableComponent;
  let loadAllMock: MockInstance<NotificationsDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkDelete' | 'bulkUpdate' | 'delete'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = {
    id: 17,
    type: 'notifications',
    isActive: true,
    action: 'taskComplete',
    objectId: 23,
    notification: 'email',
    receiver: 'test@example.com'
  } as JNotification;

  beforeEach(() => {
    const loadAll = vi.spyOn(NotificationsDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      bulkUpdate: vi.fn().mockName('GlobalService.bulkUpdate').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [NotificationsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } },
        {
          provide: NotificationOptionsService,
          useValue: {
            getActions: () =>
              of([
                { action: 'agentError', objectType: 'Agent', allowed: true, requiredPermission: [] },
                { action: 'taskComplete', objectType: 'Task', allowed: true, requiredPermission: [] },
                { action: 'hashlistAllCracked', objectType: 'Hashlist', allowed: true, requiredPermission: [] },
                { action: 'userDeleted', objectType: 'User', allowed: true, requiredPermission: [] }
              ]),
            getChannels: () => of([])
          }
        }
      ]
    }).overrideTemplate(NotificationsTableComponent, '');
    fixture = TestBed.createComponent(NotificationsTableComponent);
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
    ['isActive', 'true'],
    ['action', 'taskComplete'],
    ['notification', 'email'],
    ['receiver', 'test@example.com']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['isActive', 'Active']])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it.each([['isActive', 'check_circle']])('renders the icon for %s', (key, expected) => {
    expect(column(key).icon!(row).name).toBe(expected);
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
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(SERV.NOTIFICATIONS, row.id);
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
    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.NOTIFICATIONS, [row]);
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });
  it.each([
    ['activate', true],
    ['deactivate', false]
  ])('updates the selected row on %s', (action, active) => {
    component.rowActionClicked({ data: row, menuItem: { action, label: '' } });

    expect(api.bulkUpdate).toHaveBeenCalledExactlyOnceWith(SERV.NOTIFICATIONS, [row], { isActive: active });
    expect(reload).toHaveBeenCalledExactlyOnceWith();
    expect(showSuccess).toHaveBeenCalledTimes(1);
  });
  it.each([
    ['bulk-activate', true],
    ['bulk-deactivate', false]
  ])('updates all confirmed rows on %s', (action, active) => {
    const rows = [row, { ...row, id: 29 }];
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action, data: rows })
    } as ReturnType<MatDialog['open']>);

    component.bulkActionClicked({ data: rows, menuItem: { action, label: '' } });

    expect(api.bulkUpdate).toHaveBeenCalledExactlyOnceWith(SERV.NOTIFICATIONS, rows, { isActive: active });
    expect(reload).toHaveBeenCalledExactlyOnceWith();
    expect(showSuccess).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['agentError', 'Agent: 23', ['/agents', 'show-agents', 23, 'edit']],
    ['taskComplete', 'Task: 23', ['/tasks', 'show-tasks', 23, 'edit']],
    ['hashlistAllCracked', 'Hashlist: 23', ['/hashlists', 'hashlist', 23, 'edit']],
    ['userDeleted', 'User: 23', ['/users', 23, 'edit']]
  ] as const)('links %s to the affected record', async (action, label, route) => {
    const notification = { ...row, action };

    await expect(firstValueFrom(column('appliedTo').routerLink!(notification))).resolves.toStrictEqual([
      { label, routerLink: route }
    ]);
  });

  it('uses a placeholder when the notification applies to no single record', async () => {
    const notification = { ...row, objectId: undefined };

    await expect(firstValueFrom(column('appliedTo').routerLink!(notification))).resolves.toStrictEqual([
      { label: 'N/A', routerLink: null }
    ]);
  });
});
