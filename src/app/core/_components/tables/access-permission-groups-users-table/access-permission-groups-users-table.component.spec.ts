import { firstValueFrom } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseModel } from '@models/base.model';
import { JUser } from '@models/user.model';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { AccessPermissionGroupsUsersTableComponent } from '@components/tables/access-permission-groups-users-table/access-permission-groups-users-table.component';
import { AccessPermissionGroupsUsersTableColumnLabel } from '@components/tables/access-permission-groups-users-table/access-permission-groups-users-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { AccessPermissionGroupsExpandDataSource } from '@datasources/access-permission-groups-expand.datasource';

import { ExportService } from '@src/app/core/_services/export/export.service';

class MockAccessPermissionGroupsUsersDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestAccessPermissionGroupsUsersTableComponent extends AccessPermissionGroupsUsersTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(AccessPermissionGroupsUsersTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource =
      new MockAccessPermissionGroupsUsersDataSource() as unknown as AccessPermissionGroupsExpandDataSource;
  }
}

describe('AccessPermissionGroupsUsersTableComponent', () => {
  let component: TestAccessPermissionGroupsUsersTableComponent;
  let fixture: ComponentFixture<TestAccessPermissionGroupsUsersTableComponent>;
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
      declarations: [TestAccessPermissionGroupsUsersTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestAccessPermissionGroupsUsersTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose columns for access permission groups users', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items = [{ id: 1 }] as JUser[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JUser[]>;
      component.table.displayedColumns = ['0', '1', '2', '3'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        AccessPermissionGroupsUsersTableColumnLabel,
        'hashtopolis-access-permission-groups-users'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1 }, { id: 2 }] as JUser[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JUser[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        AccessPermissionGroupsUsersTableColumnLabel,
        'hashtopolis-access-permission-groups-users'
      );
    });
  });
});

describe('AccessPermissionGroupsUsersTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<AccessPermissionGroupsUsersTableComponent>;
  let component: AccessPermissionGroupsUsersTableComponent;
  let loadAllMock: MockInstance<AccessPermissionGroupsExpandDataSource['loadAll']>;
  const row = { id: 17, type: 'access-permission-groups-users', name: 'Ada', isValid: true, lastLoginDate: 0 };

  beforeEach(() => {
    const loadAll = vi
      .spyOn(AccessPermissionGroupsExpandDataSource.prototype, 'loadAll')
      .mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      declarations: [AccessPermissionGroupsUsersTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).overrideTemplate(AccessPermissionGroupsUsersTableComponent, '');
    fixture = TestBed.createComponent(AccessPermissionGroupsUsersTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('accesspermgroupId', 23);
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
  it.each([
    ['id', '17'],
    ['name', 'Ada'],
    ['isValid', 'Valid'],
    ['lastLoginDate', 'Never']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([
    ['isValid', 'Valid'],
    ['lastLoginDate', 'Never']
  ])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it.each([['isValid', 'check_circle']])('renders the icon for %s', (key, expected) => {
    expect(column(key).icon!(row).name).toBe(expected);
  });
  it('links the id column to the associated record', async () => {
    const links = await firstValueFrom(column('id').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/users', 17, 'edit'], label: 'Ada' }]);
  });
});
