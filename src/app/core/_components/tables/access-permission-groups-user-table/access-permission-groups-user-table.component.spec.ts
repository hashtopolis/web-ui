import { of, throwError } from 'rxjs';
import type { MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseModel } from '@models/base.model';
import { UserPermissions } from '@models/global-permission-group.model';
import { JUser } from '@models/user.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import {
  AccessPermissionGroupsUserTableComponent,
  PermissionTableMode
} from '@components/tables/access-permission-groups-user-table/access-permission-groups-user-table.component';
import { APGUTableEditableAction } from '@components/tables/access-permission-groups-user-table/access-permission-groups-user-table.constants';
import { AccessPermissionGroupsUserTableColumnLabel } from '@components/tables/access-permission-groups-user-table/access-permission-groups-user-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';

import { AccessPermissionGroupsExpandDataSource } from '@datasources/access-permission-groups-expand.datasource';

import { ExportService } from '@src/app/core/_services/export/export.service';
import { buildPermissionMatrix } from '@src/app/shared/utils/permission-matrix';

class MockAccessPermissionGroupsUserDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestAccessPermissionGroupsUserTableComponent extends AccessPermissionGroupsUserTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(AccessPermissionGroupsUserTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource =
      new MockAccessPermissionGroupsUserDataSource() as unknown as AccessPermissionGroupsExpandDataSource;
  }
}

describe('AccessPermissionGroupsUserTableComponent', () => {
  let component: TestAccessPermissionGroupsUserTableComponent;
  let fixture: ComponentFixture<TestAccessPermissionGroupsUserTableComponent>;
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
      declarations: [TestAccessPermissionGroupsUserTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestAccessPermissionGroupsUserTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only emits permitted changes in form mode and ignores changes in view mode', () => {
    component.mode = PermissionTableMode.FORM;
    component.granted = { permAgentRead: true, permAgentCreate: false };
    component.dataSource.loadFromMap = vi.fn();
    const row = buildPermissionMatrix(component.granted)[0];
    const emit = vi.spyOn(component.selectionChange, 'emit');

    component.onCheckboxChange({ data: row, action: APGUTableEditableAction.CHANGE_CREATE_PERMISSION, value: 'true' });
    expect(emit).not.toHaveBeenCalled();
    component.onCheckboxChange({ data: row, action: APGUTableEditableAction.CHANGE_READ_PERMISSION, value: 'true' });
    expect(emit).toHaveBeenCalledWith(['permAgentRead']);
    component.mode = PermissionTableMode.VIEW;
    component.onCheckboxChange({ data: row, action: APGUTableEditableAction.CHANGE_READ_PERMISSION, value: 'false' });
    expect(emit).toHaveBeenCalledOnce();
  });

  it('reports a failed edit without reporting success or reloading', () => {
    const gs = TestBed.inject(GlobalService);
    const alert = TestBed.inject(AlertService);
    vi.spyOn(gs, 'update').mockReturnValue(throwError(() => new Error('failed')));
    const error = vi.spyOn(alert, 'showErrorMessage');
    const success = vi.spyOn(alert, 'showSuccessMessage');
    const reload = vi.spyOn(component, 'reload');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const row = buildPermissionMatrix({ permAgentRead: true })[0];
    component.accesspermgroupId = 3;

    component.onCheckboxChange({ data: row, action: APGUTableEditableAction.CHANGE_READ_PERMISSION, value: 'false' });

    expect(gs.update).toHaveBeenCalledWith(expect.anything(), 3, { permissions: { permAgentRead: false } });
    expect(error).toHaveBeenCalledWith('Failed to update permission!');
    expect(success).not.toHaveBeenCalled();
    expect(reload).not.toHaveBeenCalled();
  });

  it('renders edit mode from the saved permission and hides missing permissions', () => {
    const row = buildPermissionMatrix({ permAgentRead: true })[0];
    const columns = component.getColumns();
    expect(columns[2].checkbox!(row)).toStrictEqual({
      data: row,
      action: APGUTableEditableAction.CHANGE_READ_PERMISSION,
      value: 'true'
    });
    expect(columns[1].checkbox!(row)).toStrictEqual({
      data: row,
      action: APGUTableEditableAction.CHANGE_CREATE_PERMISSION,
      value: 'undefined'
    });
    expect(columns[2].isSortable).toBe(true);
    expect(columns.filter((column) => column.checkbox).map((column) => column.highlightOnCheckboxEdit)).toStrictEqual([
      false,
      false,
      false,
      false
    ]);
  });

  it('renders granted and denied form cells, and renders selected view cells disabled', () => {
    component.dataSource.loadFromMap = vi.fn().mockName('loadFromMap');
    fixture.componentRef.setInput('mode', PermissionTableMode.FORM);
    fixture.componentRef.setInput('granted', { permAgentRead: true, permAgentCreate: false });
    fixture.componentRef.setInput('selection', ['permAgentRead']);
    fixture.detectChanges();
    const row = buildPermissionMatrix(component.granted!)[0];
    let columns = component.getColumns();
    expect(columns[2].checkbox!(row)).toMatchObject({ value: 'true', disabled: false, tooltip: '' });
    expect(columns[1].checkbox!(row)).toMatchObject({
      value: 'false',
      disabled: true,
      tooltip: 'You can only grant permissions you hold yourself.'
    });
    expect(columns[2].isSortable).toBe(false);
    fixture.componentRef.setInput('mode', PermissionTableMode.VIEW);
    fixture.detectChanges();
    columns = component.getColumns();
    expect(columns[2].checkbox!(row)).toMatchObject({ value: 'true', disabled: true });
    expect(columns[1].checkbox!(row)).toMatchObject({ value: 'false', disabled: true });
  });

  it('removes a permission from the form selection and refreshes the matrix', () => {
    const loadFromMap = vi.fn().mockName('loadFromMap');
    component.dataSource.loadFromMap = loadFromMap;
    fixture.componentRef.setInput('mode', PermissionTableMode.FORM);
    fixture.componentRef.setInput('granted', { permAgentRead: true, permAgentCreate: true });
    fixture.componentRef.setInput('selection', ['permAgentRead', 'permAgentCreate']);
    fixture.detectChanges();
    const row = buildPermissionMatrix(component.granted!)[0];
    const emit = vi.spyOn(component.selectionChange, 'emit');
    loadFromMap.mockClear();
    component.onCheckboxChange({ data: row, action: APGUTableEditableAction.CHANGE_READ_PERMISSION, value: 'false' });
    expect(emit).toHaveBeenCalledExactlyOnceWith(['permAgentCreate']);
    expect(loadFromMap).toHaveBeenCalledExactlyOnceWith(component.granted);
  });

  it('saves an edit and reloads after a successful response', () => {
    const request = vi.spyOn(TestBed.inject(GlobalService), 'update').mockReturnValue(of({}));
    const reload = vi.spyOn(component, 'reload').mockImplementation(() => {});
    const success = vi.spyOn(TestBed.inject(AlertService), 'showSuccessMessage').mockImplementation(() => {});
    fixture.componentRef.setInput('accesspermgroupId', 3);
    const row = buildPermissionMatrix({ permAgentRead: false })[0];
    component.onCheckboxChange({ data: row, action: APGUTableEditableAction.CHANGE_READ_PERMISSION, value: 'true' });
    expect(request).toHaveBeenCalledExactlyOnceWith(SERV.ACCESS_PERMISSIONS_GROUPS, 3, {
      permissions: { permAgentRead: true }
    });
    expect(success).toHaveBeenCalledExactlyOnceWith('Changed permission in Read on Permission Group #3!');
    expect(reload).toHaveBeenCalledOnce();
  });

  it('ignores unknown actions and permissions without a backend key', () => {
    const request = vi.spyOn(TestBed.inject(GlobalService), 'update');
    const row = buildPermissionMatrix({ permAgentRead: true })[0];
    component.onCheckboxChange({ data: row, action: 'unknown', value: 'true' });
    component.onCheckboxChange({ data: row, action: APGUTableEditableAction.CHANGE_CREATE_PERMISSION, value: 'true' });
    expect(request).not.toHaveBeenCalled();
  });

  describe('table columns', () => {
    it('should expose columns for access permission groups user', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items: (JUser | UserPermissions)[] = [{ id: 1 }] as (JUser | UserPermissions)[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<
        (JUser | UserPermissions)[]
      >;
      component.table.displayedColumns = ['0', '1', '2', '3', '4'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        AccessPermissionGroupsUserTableColumnLabel,
        'hashtopolis-access-permission-groups-user'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items: (JUser | UserPermissions)[] = [{ id: 1 }, { id: 2 }] as (JUser | UserPermissions)[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<
        (JUser | UserPermissions)[]
      >;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        AccessPermissionGroupsUserTableColumnLabel,
        'hashtopolis-access-permission-groups-user'
      );
    });
  });
});
