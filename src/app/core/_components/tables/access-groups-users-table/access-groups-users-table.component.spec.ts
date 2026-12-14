import { firstValueFrom, of } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { BaseModel } from '@models/base.model';
import { JUser } from '@models/user.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { AccessGroupsUserTableComponent } from '@components/tables/access-groups-users-table/access-groups-users-table.component';
import {
  AccessGroupsUsersTableCol,
  AccessGroupsUsersTableColumnLabel
} from '@components/tables/access-groups-users-table/access-groups-users-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';

import { AccessGroupsExpandDataSource } from '@datasources/access-groups-expand.datasource';

import { ExportService } from '@src/app/core/_services/export/export.service';
import { RelationshipType } from '@src/app/core/_services/main.config';

class MockAccessGroupsExpandDataSource {
  loadAll() {}
  setColumns() {}
  setAccessGroupId() {}
  setAccessGroupExpand() {}
  clearFilter() {}
  reload() {}
}

class TestAccessGroupsUserTableComponent extends AccessGroupsUserTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(AccessGroupsUsersTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockAccessGroupsExpandDataSource() as unknown as InstanceType<
      typeof AccessGroupsExpandDataSource
    >;
  }
}

describe('AccessGroupsUsersTableComponent', () => {
  let component: TestAccessGroupsUserTableComponent;
  let fixture: ComponentFixture<TestAccessGroupsUserTableComponent>;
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
      declarations: [TestAccessGroupsUserTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestAccessGroupsUserTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose exactly three columns: ID, NAME, STATUS', () => {
      const ids = component.tableColumns.map((c) => c.id);
      expect(ids).toStrictEqual([
        AccessGroupsUsersTableCol.ID,
        AccessGroupsUsersTableCol.NAME,
        AccessGroupsUsersTableCol.STATUS
      ]);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const users = [{ id: 1, name: 'U1' }] as JUser[];
      const event = { data: users, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JUser[]>;
      component.table.displayedColumns = ['0', '1', '2'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        AccessGroupsUsersTableColumnLabel,
        'hashtopolis-access-groups-users'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1, name: 'u1', isValid: true }] as JUser[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JUser[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        AccessGroupsUsersTableColumnLabel,
        'hashtopolis-access-groups-users'
      );
    });
  });
});

describe('AccessGroupsUserTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<AccessGroupsUserTableComponent>;
  let component: AccessGroupsUserTableComponent;
  let loadAllMock: MockInstance<AccessGroupsExpandDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'deleteRelationships'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  const row = { id: 17, type: 'access-groups-users', name: 'Ada', isValid: true } as JUser;

  beforeEach(() => {
    const loadAll = vi.spyOn(AccessGroupsExpandDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      deleteRelationships: vi.fn().mockName('GlobalService.deleteRelationships').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [AccessGroupsUserTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } }
      ]
    }).overrideTemplate(AccessGroupsUserTableComponent, '');
    fixture = TestBed.createComponent(AccessGroupsUserTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('accessgroupId', 23);
    fixture.detectChanges();
    loadAllMock = loadAll;
    showSuccess = success;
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
    ['name', 'Ada'],
    ['isValid', 'Valid']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['isValid', 'Valid']])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it.each([['isValid', 'check_circle']])('renders the icon for %s', (key, expected) => {
    expect(column(key).icon!(row).name).toBe(expected);
  });
  it('links the id column to the associated record', async () => {
    const links = await firstValueFrom(column('id').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/users', 17, 'edit'], label: '17' }]);
  });
  it('removes the selected users from the current access group on confirmation', () => {
    const rows = [row, { ...row, id: 29, name: 'Grace' }];
    const removed = vi.fn().mockName('usersRemoved');
    component.usersRemoved.subscribe(removed);
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of({ action: 'bulk-delete', data: rows }) } as ReturnType<
        MatDialog['open']
      >);

    component.bulkActionClicked({ data: rows, menuItem: { action: 'bulk-delete', label: '' } });

    expect(open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        data: expect.objectContaining({ rows, title: 'Remove 2 users ...' })
      })
    );
    expect(api.deleteRelationships).toHaveBeenCalledExactlyOnceWith(
      SERV.ACCESS_GROUPS,
      23,
      RelationshipType.USERMEMBERS,
      {
        data: [
          { id: 17, type: RelationshipType.USERMEMBERS },
          { id: 29, type: RelationshipType.USERMEMBERS }
        ]
      }
    );
    expect(removed).toHaveBeenCalledExactlyOnceWith(undefined);
    expect(showSuccess).toHaveBeenCalledExactlyOnceWith('Successfully removed 2 users');
  });
});
