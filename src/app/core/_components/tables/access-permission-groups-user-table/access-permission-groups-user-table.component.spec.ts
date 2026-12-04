import type { MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { BaseModel } from '@models/base.model';
import { UserPermissions } from '@models/global-permission-group.model';
import { JUser } from '@models/user.model';

import { UiSettingsService } from '@services/shared/ui-settings.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { AccessPermissionGroupsUserTableComponent } from '@components/tables/access-permission-groups-user-table/access-permission-groups-user-table.component';
import { AccessPermissionGroupsUserTableColumnLabel } from '@components/tables/access-permission-groups-user-table/access-permission-groups-user-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';

import { AccessPermissionGroupsExpandDataSource } from '@datasources/access-permission-groups-expand.datasource';

import { CoreComponentsModule } from '@src/app/core/_components/core-components.module';
import { ExportService } from '@src/app/core/_services/export/export.service';
import { CrudVerb } from '@src/app/shared/utils/permission-matrix';
import { provideDisabledMaterialAnimations } from '@src/app/testing/material-animations';

class MockAccessPermissionGroupsUserDataSource {
  loadAll() {}
  loadFromMap() {}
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

  describe('table columns', () => {
    it('should expose columns for access permission groups user', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('header checkbox configuration', () => {
    it('provides a header checkbox for every CRUD column in form mode', () => {
      fixture.componentRef.setInput('mode', 'form');
      fixture.detectChanges();

      const columns = component.getColumns();

      expect(columns.filter((column) => column.headerCheckbox).map((column) => column.dataKey)).toStrictEqual([
        'create',
        'read',
        'update',
        'delete'
      ]);
    });

    it.each(['edit', 'view'])('omits header checkboxes in %s mode', (mode) => {
      fixture.componentRef.setInput('mode', mode);
      fixture.detectChanges();

      expect(component.getColumns().some((column) => column.headerCheckbox !== undefined)).toBe(false);
    });

    it('updates the selection and header state through the read column callbacks', () => {
      fixture.componentRef.setInput('mode', 'form');
      fixture.componentRef.setInput('granted', {
        permTaskRead: true,
        permUserRead: true,
        permAgentRead: false,
        permTaskCreate: true
      });
      fixture.componentRef.setInput('selection', ['permTaskRead', 'permAgentRead', 'permTaskCreate']);
      fixture.detectChanges();
      const selectionChange = vi.fn().mockName('selectionChange');
      component.selectionChange.subscribe(selectionChange);
      const headerCheckbox = component.getColumns().find((column) => column.dataKey === 'read')?.headerCheckbox;

      expect(headerCheckbox).toBeDefined();
      expect(headerCheckbox!.state()).toStrictEqual({ checked: false, indeterminate: true, disabled: false });

      headerCheckbox!.change(true);

      expect(selectionChange).toHaveBeenCalledExactlyOnceWith([
        'permTaskRead',
        'permAgentRead',
        'permTaskCreate',
        'permUserRead'
      ]);
      expect(headerCheckbox!.state()).toStrictEqual({ checked: true, indeterminate: false, disabled: false });

      headerCheckbox!.change(false);

      expect(selectionChange).toHaveBeenCalledTimes(2);
      expect(selectionChange).toHaveBeenNthCalledWith(2, ['permAgentRead', 'permTaskCreate']);
      expect(headerCheckbox!.state()).toStrictEqual({ checked: false, indeterminate: false, disabled: false });
    });
  });

  describe('column selection state', () => {
    it('disables the checkbox when no permissions can be selected', () => {
      fixture.componentRef.setInput('mode', 'form');
      fixture.componentRef.setInput('granted', { permTaskRead: false });
      fixture.componentRef.setInput('selection', ['permTaskRead']);
      fixture.detectChanges();

      expect(component['getColumnSelectionState'](CrudVerb.READ)).toStrictEqual({
        checked: false,
        indeterminate: false,
        disabled: true
      });
    });

    it.each([
      { selection: [], checked: false, indeterminate: false },
      { selection: ['permTaskRead'], checked: false, indeterminate: true },
      { selection: ['permTaskRead', 'permUserRead'], checked: true, indeterminate: false }
    ])('reflects the selection of grantable permissions: $selection', ({ selection, checked, indeterminate }) => {
      fixture.componentRef.setInput('mode', 'form');
      fixture.componentRef.setInput('granted', {
        permTaskRead: true,
        permUserRead: true,
        permAgentRead: false,
        permTaskCreate: true
      });
      fixture.componentRef.setInput('selection', [...selection, 'permAgentRead', 'permTaskCreate']);
      fixture.detectChanges();

      expect(component['getColumnSelectionState'](CrudVerb.READ)).toStrictEqual({
        checked,
        indeterminate,
        disabled: false
      });
    });
  });

  describe('column selection', () => {
    it.each([
      { checked: true, expected: ['permTaskCreate', 'permAgentRead', 'permTaskRead', 'permUserRead'] },
      { checked: false, expected: ['permTaskCreate', 'permAgentRead'] }
    ])('updates grantable keys when checked is $checked', ({ checked, expected }) => {
      fixture.componentRef.setInput('mode', 'form');
      fixture.componentRef.setInput('granted', {
        permTaskRead: true,
        permUserRead: true,
        permAgentRead: false,
        permTaskCreate: true
      });
      fixture.componentRef.setInput('selection', ['permTaskCreate', 'permAgentRead', 'permTaskRead']);
      fixture.detectChanges();
      const emit = vi.spyOn(component.selectionChange, 'emit');
      const loadFromMap = vi.spyOn(component.dataSource, 'loadFromMap');

      component['toggleColumnSelection'](CrudVerb.READ, checked);

      expect(emit).toHaveBeenCalledExactlyOnceWith(expected);
      expect(loadFromMap).toHaveBeenCalledExactlyOnceWith(component.granted);
    });

    it.each(['edit', 'view'])('does not change selections in %s mode', (mode) => {
      fixture.componentRef.setInput('mode', mode);
      fixture.componentRef.setInput('granted', { permTaskRead: true });
      fixture.detectChanges();
      const emit = vi.spyOn(component.selectionChange, 'emit');
      const loadFromMap = vi.spyOn(component.dataSource, 'loadFromMap');

      component['toggleColumnSelection'](CrudVerb.READ, true);

      expect(emit).not.toHaveBeenCalled();
      expect(loadFromMap).not.toHaveBeenCalled();
    });

    it('does not emit when the column has no grantable permissions', () => {
      fixture.componentRef.setInput('mode', 'form');
      fixture.componentRef.setInput('granted', { permTaskRead: false });
      fixture.detectChanges();
      const emit = vi.spyOn(component.selectionChange, 'emit');
      const loadFromMap = vi.spyOn(component.dataSource, 'loadFromMap');

      component['toggleColumnSelection'](CrudVerb.READ, true);

      expect(emit).not.toHaveBeenCalled();
      expect(loadFromMap).not.toHaveBeenCalled();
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

describe('AccessPermissionGroupsUserTableComponent integration', () => {
  beforeEach(async () => {
    const uiSettings = {
      getDateTimeFormat: vi.fn().mockName('UiSettingsService.getDateTimeFormat').mockReturnValue('yyyy-MM-dd HH:mm:ss'),
      getTableSettings: vi.fn().mockName('UiSettingsService.getTableSettings').mockReturnValue([0, 1, 2, 3, 4]),
      getTableConfig: vi.fn().mockName('UiSettingsService.getTableConfig').mockReturnValue(null),
      updateTableSettings: vi.fn().mockName('UiSettingsService.updateTableSettings')
    } as MockedObject<UiSettingsService>;

    await TestBed.configureTestingModule({
      imports: [CoreComponentsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideDisabledMaterialAnimations(),
        { provide: UiSettingsService, useValue: uiSettings }
      ]
    }).compileComponents();
  });

  it('updates scopes and row checkboxes through the read column header', async () => {
    const fixture = TestBed.createComponent(AccessPermissionGroupsUserTableComponent);
    const selectionChange = vi.fn().mockName('selectionChange');
    fixture.componentInstance.selectionChange.subscribe(selectionChange);
    fixture.componentRef.setInput('mode', 'form');
    fixture.componentRef.setInput('granted', {
      permAgentRead: false,
      permTaskRead: true,
      permUserRead: true,
      permTaskCreate: true
    });
    fixture.componentRef.setInput('selection', ['permTaskCreate']);
    fixture.autoDetectChanges();
    await fixture.whenStable();

    const root: HTMLElement = fixture.nativeElement;
    const header = root.querySelector<HTMLInputElement>('input[aria-label="Select all Read"]');
    const rowCheckbox = (name: string) => {
      const row = Array.from(root.querySelectorAll<HTMLTableRowElement>('tr.mat-mdc-row')).find((element) =>
        element.textContent?.includes(name)
      );
      return row?.querySelector<HTMLInputElement>('.mat-column-2 input[type="checkbox"]');
    };

    expect(header).not.toBeNull();
    expect(rowCheckbox('Agent')?.disabled).toBe(true);
    expect(rowCheckbox('Task')?.checked).toBe(false);
    expect(rowCheckbox('User')?.checked).toBe(false);

    rowCheckbox('Task')!.click();
    await fixture.whenStable();

    expect(selectionChange).toHaveBeenCalledExactlyOnceWith(['permTaskCreate', 'permTaskRead']);
    expect(header!.indeterminate).toBe(true);

    header!.click();
    await fixture.whenStable();

    expect(selectionChange).toHaveBeenNthCalledWith(2, ['permTaskCreate', 'permTaskRead', 'permUserRead']);
    expect(header!.checked).toBe(true);
    expect(rowCheckbox('Task')?.checked).toBe(true);
    expect(rowCheckbox('User')?.checked).toBe(true);
    expect(rowCheckbox('Agent')?.disabled).toBe(true);

    header!.click();
    await fixture.whenStable();

    expect(selectionChange).toHaveBeenCalledTimes(3);
    expect(selectionChange).toHaveBeenNthCalledWith(3, ['permTaskCreate']);
    expect(header!.checked).toBe(false);
    expect(rowCheckbox('Task')?.checked).toBe(false);
    expect(rowCheckbox('User')?.checked).toBe(false);
  });
});
