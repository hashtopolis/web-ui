import { Subject, firstValueFrom, of, throwError } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { BaseModel } from '@models/base.model';

import { RelationshipType, SERV } from '@services/main.config';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { BulkActionMenuAction } from '@components/menus/bulk-action-menu/bulk-action-menu.constants';
import { RowActionMenuAction } from '@components/menus/row-action-menu/row-action-menu.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';
import { PretasksTableComponent } from '@components/tables/pretasks-table/pretasks-table.component';
import {
  PretasksTableCol,
  PretasksTableColumnLabel,
  PretasksTableEditableAction
} from '@components/tables/pretasks-table/pretasks-table.constants';

import { PreTasksDataSource } from '@datasources/preconfigured-tasks.datasource';

import { JFile } from '@src/app/core/_models/file.model';
import { JPretask } from '@src/app/core/_models/pretask.model';
import { FilterType } from '@src/app/core/_models/request-params.model';
import { ExportService } from '@src/app/core/_services/export/export.service';
import { GlobalService } from '@src/app/core/_services/main.service';
import { PreconfiguredTasksRoleService } from '@src/app/core/_services/roles/tasks/preconfiguredTasks-role.service';
import { SupertasksRoleService } from '@src/app/core/_services/roles/tasks/supertasks-role.service';

class MockDataSource {
  loadAll = vi.fn().mockName('loadAll');
  setColumns = vi.fn().mockName('setColumns');
  clearFilter = vi.fn().mockName('clearFilter');
  reload = vi.fn().mockName('reload');
  setSuperTaskId = vi.fn().mockName('setSuperTaskId');
  setReverseQuery = vi.fn().mockName('setReverseQuery');
  setCrackerBinaryTypeId = vi.fn().mockName('setCrackerBinaryTypeId');
  reset = vi.fn().mockName('reset');
  filterError$ = new Subject<string>();
}

class TestPretasksTableComponent extends PretasksTableComponent {
  mockDataSource = new MockDataSource();

  override ngOnInit(): void {
    this.setColumnLabels(PretasksTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = this.mockDataSource as unknown as typeof this.dataSource;
    this.dataSource.setColumns(this.tableColumns);

    if (this.supertTaskId) {
      this.isDetail = true;
      this.dataSource.setSuperTaskId(this.supertTaskId);
      this.dataSource.setReverseQuery(this.reverseQuery);
      this.dataSource.setCrackerBinaryTypeId(this.crackerBinaryTypeId);
    }

    this.setupFilterErrorSubscription(this.dataSource);
  }

  override ngAfterViewInit(): void {}
}

describe('PretasksTableComponent', () => {
  let component: TestPretasksTableComponent;
  let fixture: ComponentFixture<TestPretasksTableComponent>;
  let mockDialog: MockedObject<MatDialog>;
  let mockHTTable: MockedObject<HTTableComponent<BaseModel>>;
  let mockGlobalService: MockedObject<GlobalService>;
  let mockExportService: MockedObject<ExportService>;
  let mockRouter: MockedObject<Router>;
  let mockPreconfiguredTasksRoleService: MockedObject<PreconfiguredTasksRoleService>;
  let mockSupertasksRoleService: MockedObject<SupertasksRoleService>;
  let mockPermissionService: MockedObject<unknown>;

  beforeEach(async () => {
    mockDialog = {
      open: vi.fn().mockName('MatDialog.open')
    } as MockedObject<MatDialog>;
    mockRouter = {
      navigate: vi.fn().mockName('Router.navigate')
    } as MockedObject<Router>;
    mockRouter.navigate.mockResolvedValue(true);
    mockHTTable = {
      reload: vi.fn().mockName('HTTableComponent.reload')
    } as MockedObject<HTTableComponent<BaseModel>>;
    mockGlobalService = {
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete'),
      delete: vi.fn().mockName('GlobalService.delete'),
      update: vi.fn().mockName('GlobalService.update'),
      deleteRelationships: vi.fn().mockName('GlobalService.deleteRelationships')
    } as MockedObject<GlobalService>;
    mockGlobalService.update.mockReturnValue(of({}) as unknown as ReturnType<typeof mockGlobalService.update>);
    mockGlobalService.bulkDelete.mockReturnValue(of({}) as unknown as ReturnType<typeof mockGlobalService.bulkDelete>);
    mockGlobalService.delete.mockReturnValue(of({}) as unknown as ReturnType<typeof mockGlobalService.delete>);
    mockGlobalService.deleteRelationships.mockReturnValue(
      of({}) as unknown as ReturnType<typeof mockGlobalService.deleteRelationships>
    );
    mockExportService = {
      handleExportAction: vi.fn().mockName('ExportService.handleExportAction')
    } as MockedObject<ExportService>;
    mockPreconfiguredTasksRoleService = {
      hasRole: vi.fn().mockName('PreconfiguredTasksRoleService.hasRole')
    } as MockedObject<PreconfiguredTasksRoleService>;
    mockSupertasksRoleService = {
      hasRole: vi.fn().mockName('SupertasksRoleService.hasRole')
    } as MockedObject<SupertasksRoleService>;
    mockPermissionService = {
      hasPermission: vi.fn().mockName('PermissionService.hasPermission')
    };

    await TestBed.configureTestingModule({
      declarations: [TestPretasksTableComponent],
      providers: [
        provideHttpClientTesting(),
        provideHttpClient(),
        { provide: MatDialog, useValue: mockDialog },
        { provide: Router, useValue: mockRouter },
        { provide: GlobalService, useValue: mockGlobalService },
        { provide: ExportService, useValue: mockExportService },
        { provide: PreconfiguredTasksRoleService, useValue: mockPreconfiguredTasksRoleService },
        { provide: SupertasksRoleService, useValue: mockSupertasksRoleService },
        { provide: 'PermissionService', useValue: mockPermissionService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [MatDialogModule]
    }).compileComponents();

    fixture = TestBed.createComponent(TestPretasksTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
    (
      component as unknown as {
        table: unknown;
      }
    ).table = {
      clearFilterError: vi.fn().mockName('clearFilterError'),
      reload: vi.fn().mockName('reload')
    };
    mockPreconfiguredTasksRoleService.hasRole.mockReturnValue(false);
    mockSupertasksRoleService.hasRole.mockReturnValue(false);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getColumns', () => {
    it('should return columns including ID, NAME, ATTACK_COMMAND, FILES_TOTAL, FILES_SIZE, PRIORITY, MAX_AGENTS', () => {
      const columns = component.getColumns();
      const columnIds = columns.map((col) => col.id);

      expect(columnIds).toContain(PretasksTableCol.ID);
      expect(columnIds).toContain(PretasksTableCol.NAME);
      expect(columnIds).toContain(PretasksTableCol.ATTACK_COMMAND);
      expect(columnIds).toContain(PretasksTableCol.FILES_TOTAL);
      expect(columnIds).toContain(PretasksTableCol.FILES_SIZE);
      expect(columnIds).toContain(PretasksTableCol.PRIORITY);
      expect(columnIds).toContain(PretasksTableCol.MAX_AGENTS);
    });

    it('should bind the priority column to the pretask outside a supertask', () => {
      const priorityColumn = component.getColumns().find((col) => col.id === PretasksTableCol.PRIORITY);

      expect(priorityColumn?.dataKey).toBe('priority');
      expect(priorityColumn?.isSortable).toBe(true);
    });

    it('should bind the priority column to the association inside a supertask', () => {
      component.supertTaskId = 3;
      mockSupertasksRoleService.hasRole.mockReturnValue(true);

      const priorityColumn = component.getColumns().find((col) => col.id === PretasksTableCol.PRIORITY);

      expect(priorityColumn?.dataKey).toBe('supertaskPriority');
      // the field is not known to the pretask endpoint the rows come from
      expect(priorityColumn?.isSortable).toBe(false);
      expect(priorityColumn?.editable).toBeDefined();
    });

    it('should edit the priority of the association inside a supertask', () => {
      component.supertTaskId = 3;
      vi.when(mockSupertasksRoleService.hasRole).calledWith('editSupertaskPretaskPriority').thenReturn(true);
      const row = { id: 1, taskName: 'Test', priority: 5, supertaskPretaskId: 7, supertaskPriority: 42 } as JPretask;

      const priorityColumn = component.getColumns().find((col) => col.id === PretasksTableCol.PRIORITY);

      expect(priorityColumn?.editable?.(row)).toStrictEqual({
        data: row,
        value: '42',
        action: PretasksTableEditableAction.CHANGE_SUPERTASK_PRIORITY
      });
    });

    it('should leave the priority column of a supertask read-only without the permission', () => {
      component.supertTaskId = 3;
      mockSupertasksRoleService.hasRole.mockReturnValue(false);

      const priorityColumn = component.getColumns().find((col) => col.id === PretasksTableCol.PRIORITY);

      expect(priorityColumn?.dataKey).toBe('supertaskPriority');
      expect(priorityColumn?.editable).toBeUndefined();
    });

    it('should bind the priority column to the pretask in the reverse query of a supertask', () => {
      component.supertTaskId = 3;
      component.reverseQuery = true;

      const priorityColumn = component.getColumns().find((col) => col.id === PretasksTableCol.PRIORITY);

      expect(priorityColumn?.dataKey).toBe('priority');
    });

    it('should include ID column with correct properties', () => {
      const columns = component.getColumns();
      const idColumn = columns.find((col) => col.id === PretasksTableCol.ID);

      expect(idColumn).toBeDefined();
      expect(idColumn?.isSortable).toBe(true);
      expect(idColumn?.isSearchable).toBe(true);
      expect(typeof idColumn?.export).toBe('function');
    });

    it('should include NAME column with routerLink function that returns correct URL', async () => {
      const columns = component.getColumns();
      const nameColumn = columns.find((col) => col.id === PretasksTableCol.NAME);
      const pretask = { id: 5, taskName: 'Test Pretask' } as JPretask;

      expect(nameColumn).toBeDefined();
      expect(nameColumn?.routerLink).toBeDefined();

      const link$ = nameColumn!.routerLink!(pretask);
      const links = await firstValueFrom(link$);
      expect(links).toBeDefined();
      expect(links.length).toBe(1);
      expect(links[0].routerLink).toStrictEqual(['/tasks/preconfigured-tasks', 5, 'edit']);
    });

    it('should include FILES_TOTAL column with render function that returns correct count', () => {
      const columns = component.getColumns();
      const filesTotalColumn = columns.find((col) => col.id === PretasksTableCol.FILES_TOTAL);
      const pretaskWithFiles = { id: 1, taskName: 'Test', pretaskFiles: [{ id: 1 }, { id: 2 }, { id: 3 }] } as JPretask;
      const pretaskWithoutFiles = { id: 2, taskName: 'Test' } as JPretask;

      expect(filesTotalColumn).toBeDefined();
      expect(filesTotalColumn?.render).toBeDefined();
      expect(typeof filesTotalColumn?.icon).toBe('function');

      expect(filesTotalColumn!.render!(pretaskWithFiles)).toBe(3);
      expect(filesTotalColumn!.render!(pretaskWithoutFiles)).toBe(0);
    });

    it('should include FILES_SIZE column with render function that calculates total size correctly', () => {
      const columns = component.getColumns();
      const filesSizeColumn = columns.find((col) => col.id === PretasksTableCol.FILES_SIZE);
      const pretaskWithMultipleFiles = {
        id: 1,
        taskName: 'Test',
        pretaskFiles: [
          { id: 1, size: 1024 },
          { id: 2, size: 2048 },
          { id: 3, size: 512 }
        ]
      } as JPretask;
      const pretaskWithInvalidSizes = {
        id: 2,
        taskName: 'Test',
        pretaskFiles: [{ id: 1, size: 1000 }, { id: 2, size: NaN }, { id: 3 }]
      } as JPretask;
      const pretaskWithoutFiles = { id: 3, taskName: 'Test' } as JPretask;

      expect(filesSizeColumn).toBeDefined();
      expect(filesSizeColumn?.render).toBeDefined();
      expect(typeof filesSizeColumn?.export).toBe('function');

      expect(filesSizeColumn!.render!(pretaskWithMultipleFiles)).toMatch(/^[\d,.]+ KB$/);
      expect(filesSizeColumn!.render!(pretaskWithInvalidSizes)).toMatch(/^[\d,.]+ B$/);
      expect(filesSizeColumn!.render!(pretaskWithoutFiles)).toBe('');
    });

    it('should include PRIORITY column when user has update role', () => {
      mockPreconfiguredTasksRoleService.hasRole.mockReturnValue(true);
      component.ngOnInit();
      const columns = component.getColumns();
      const priorityColumn = columns.find((col) => col.id === PretasksTableCol.PRIORITY);

      expect(priorityColumn).toBeDefined();
      expect(priorityColumn?.editable).toBeDefined();
    });

    it('should include MAX_AGENTS column when user has update role', () => {
      mockPreconfiguredTasksRoleService.hasRole.mockReturnValue(true);
      component.ngOnInit();
      const columns = component.getColumns();
      const maxAgentsColumn = columns.find((col) => col.id === PretasksTableCol.MAX_AGENTS);

      expect(maxAgentsColumn).toBeDefined();
      expect(maxAgentsColumn?.editable).toBeDefined();
    });

    it('should not include editable for PRIORITY column when user lacks update role', () => {
      mockPreconfiguredTasksRoleService.hasRole.mockReturnValue(false);
      component.ngOnInit();
      const columns = component.getColumns();
      const priorityColumn = columns.find((col) => col.id === PretasksTableCol.PRIORITY);

      expect(priorityColumn).toBeDefined();
      expect(priorityColumn?.editable).toBeUndefined();
    });

    it('should not include editable for MAX_AGENTS column when user lacks update role', () => {
      mockPreconfiguredTasksRoleService.hasRole.mockReturnValue(false);
      component.ngOnInit();
      const columns = component.getColumns();
      const maxAgentsColumn = columns.find((col) => col.id === PretasksTableCol.MAX_AGENTS);

      expect(maxAgentsColumn).toBeDefined();
      expect(maxAgentsColumn?.editable).toBeUndefined();
    });

    it('should include ESTIMATED_KEYSPACE column when supertTaskId is set', () => {
      component.supertTaskId = 1;
      const columns = component.getColumns();
      const keyspaceColumn = columns.find((col) => col.id === PretasksTableCol.ESTIMATED_KEYSPACE);

      expect(keyspaceColumn).toBeDefined();
      expect(keyspaceColumn?.render).toBeDefined();
    });

    it('should not include ESTIMATED_KEYSPACE column when supertTaskId is 0', () => {
      component.supertTaskId = 0;
      const columns = component.getColumns();
      const keyspaceColumn = columns.find((col) => col.id === PretasksTableCol.ESTIMATED_KEYSPACE);

      expect(keyspaceColumn).toBeUndefined();
    });
  });

  describe('renderSecretIcon', () => {
    it('should return lock icon when pretask has secret files', () => {
      const pretask = {
        id: 1,
        taskName: 'Test',
        pretaskFiles: [{ id: 1, isSecret: true, size: 100 } as JFile, { id: 2, isSecret: false, size: 200 } as JFile]
      } as JPretask;

      const result = component.renderSecretIcon(pretask);

      expect(result.name).toBe('lock');
      expect(result.tooltip).toBe('Secret: 1 file');
    });

    it('should return lock icon with plural for multiple secret files', () => {
      const pretask = {
        id: 1,
        taskName: 'Test',
        pretaskFiles: [{ id: 1, isSecret: true, size: 100 } as JFile, { id: 2, isSecret: true, size: 200 } as JFile]
      } as JPretask;

      const result = component.renderSecretIcon(pretask);

      expect(result.name).toBe('lock');
      expect(result.tooltip).toBe('Secret: 2 files');
    });

    it('should return empty icon name when no secret files', () => {
      const pretask = {
        id: 1,
        taskName: 'Test',
        pretaskFiles: [{ id: 1, isSecret: false, size: 100 } as JFile]
      } as JPretask;

      const result = component.renderSecretIcon(pretask);

      expect(result.name).toBe('');
    });

    it('should return empty icon name when no pretaskFiles', () => {
      const pretask = { id: 1, taskName: 'Test' } as JPretask;

      const result = component.renderSecretIcon(pretask);

      expect(result.name).toBe('');
    });
  });

  describe('renderEstimatedKeyspace', () => {
    it('should render keyspace as formatted number', () => {
      const pretask = {
        id: 1,
        taskName: 'Test',
        attackCmd: 'test',
        pretaskFiles: [{ id: 1, size: 1000, lineCount: 100 } as JFile]
      } as JPretask;

      const result = component.renderEstimatedKeyspace(pretask);

      expect(result).toBeTruthy();
    });
  });

  describe('rowActionClicked', () => {
    const testPretask = { id: 5, taskName: 'Test Pretask' } as JPretask;

    beforeEach(() => {
      vi.mocked(mockDialog.open, { partial: true }).mockReturnValue({
        afterClosed: () => of(null)
      });
    });

    it('should emit pretaskAdd for ADD action', () => {
      const event = {
        menuItem: { label: 'Add', action: RowActionMenuAction.ADD },
        data: testPretask
      };
      vi.spyOn(component.pretaskAdd, 'emit').mockReturnValue(undefined);

      component.rowActionClicked(event);

      expect(component.pretaskAdd.emit).toHaveBeenCalledWith([testPretask]);
    });

    it('should navigate to pretask edit page for EDIT action', () => {
      const event = {
        menuItem: { label: 'Edit', action: RowActionMenuAction.EDIT },
        data: testPretask
      };

      component.rowActionClicked(event);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/tasks/preconfigured-tasks', 5, 'edit']);
    });

    it('should navigate to new task copy page for COPY_TO_TASK action', () => {
      const event = {
        menuItem: { label: 'Copy to Task', action: RowActionMenuAction.COPY_TO_TASK },
        data: testPretask
      };

      component.rowActionClicked(event);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/tasks/new-tasks', 5, 'copypretask']);
    });

    it('should navigate to pretask copy page for COPY_TO_PRETASK action', () => {
      const event = {
        menuItem: { label: 'Copy to Pretask', action: RowActionMenuAction.COPY_TO_PRETASK },
        data: testPretask
      };

      component.rowActionClicked(event);

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/tasks/preconfigured-tasks', 5, 'copy']);
    });

    it('should open dialog for DELETE action when isDelete is true', () => {
      component.unassignOption = false;
      const event = {
        menuItem: { label: 'Delete', action: RowActionMenuAction.DELETE },
        data: testPretask
      };

      component.rowActionClicked(event);

      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should open dialog for DELETE action when isDelete is false (unassign)', () => {
      component.unassignOption = true;
      const event = {
        menuItem: { label: 'Delete', action: RowActionMenuAction.DELETE },
        data: testPretask
      };

      component.rowActionClicked(event);

      expect(mockDialog.open).toHaveBeenCalled();
    });
  });

  describe('bulkActionClicked', () => {
    beforeEach(() => {
      vi.mocked(mockDialog.open, { partial: true }).mockReturnValue({
        afterClosed: () => of(null)
      });
    });

    it('should emit pretaskAdd for ADD action', () => {
      const pretasks = [
        { id: 1, taskName: 'Test 1' },
        { id: 2, taskName: 'Test 2' }
      ] as JPretask[];
      const event = {
        menuItem: { label: 'Add', action: BulkActionMenuAction.ADD },
        data: pretasks
      };
      vi.spyOn(component.pretaskAdd, 'emit').mockReturnValue(undefined);

      component.bulkActionClicked(event);

      expect(component.pretaskAdd.emit).toHaveBeenCalledWith(pretasks);
    });

    it('should open dialog for DELETE action when isDelete is true', () => {
      component.unassignOption = false;
      const pretasks = [{ id: 1, taskName: 'Test 1' }] as JPretask[];
      const event = {
        menuItem: { label: 'Delete', action: BulkActionMenuAction.DELETE },
        data: pretasks
      };

      component.bulkActionClicked(event);

      expect(mockDialog.open).toHaveBeenCalled();
    });

    it('should open dialog for DELETE action when isDelete is false (unassign)', () => {
      component.unassignOption = true;
      const pretasks = [{ id: 1, taskName: 'Test 1' }] as JPretask[];
      const event = {
        menuItem: { label: 'Delete', action: BulkActionMenuAction.DELETE },
        data: pretasks
      };

      component.bulkActionClicked(event);

      expect(mockDialog.open).toHaveBeenCalled();
    });
  });

  describe('filter', () => {
    it('should call dataSource.loadAll with filter when input has value', () => {
      component.selectedFilterColumn = { dataKey: 'taskName' } as unknown as HTTableColumn;

      component.filter('test');

      expect(component.mockDataSource.loadAll).toHaveBeenCalledWith({
        value: 'test',
        field: 'taskName',
        operator: expect.anything(),
        parent: undefined
      });
    });

    it('should call dataSource.loadAll without filter when input is empty', () => {
      component.filter('');
      expect(component.mockDataSource.loadAll).toHaveBeenCalledWith();
    });
  });

  describe('handleBackendSqlFilter', () => {
    it('should call filter when event has value', () => {
      component.selectedFilterColumn = { dataKey: 'taskName' } as unknown as HTTableColumn;
      const filterSpy = vi.spyOn(component, 'filter').mockReturnValue(undefined);

      component.handleBackendSqlFilter('search term');

      expect(filterSpy).toHaveBeenCalledWith('search term');
    });

    it('should call dataSource.clearFilter when event is empty', () => {
      component.handleBackendSqlFilter('');

      expect(component.mockDataSource.clearFilter).toHaveBeenCalled();
    });

    it('should call dataSource.clearFilter when event is whitespace only', () => {
      component.handleBackendSqlFilter('   ');

      expect(component.mockDataSource.clearFilter).toHaveBeenCalled();
    });
  });

  describe('exportActionClicked', () => {
    it('should call exportService.handleExportAction', () => {
      component.tableColumns = [];
      component.table.displayedColumns = ['0', '1', '2', '3', '4', '5', '6'];
      const event = {
        menuItem: { label: 'Export' },
        data: [{ id: 1, taskName: 'Test' }]
      } as ActionMenuEvent<JPretask[]>;

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        component.tableColumns,
        PretasksTableColumnLabel,
        'hashtopolis-pretasks'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const event = {
        menuItem: { label: 'Export' },
        data: [{ id: 1 }, { id: 2 }]
      } as ActionMenuEvent<JPretask[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        PretasksTableColumnLabel,
        'hashtopolis-pretasks'
      );
    });
  });

  describe('openDialog', () => {
    beforeEach(() => {
      vi.mocked(mockDialog.open, { partial: true }).mockReturnValue({
        afterClosed: () => of(null)
      });
    });

    it('should open dialog with correct configuration', () => {
      component.openDialog({
        rows: [{ id: 1, taskName: 'Test' }] as JPretask[],
        title: 'Test Title',
        icon: 'warning',
        body: 'Test body',
        warn: true,
        action: RowActionMenuAction.DELETE
      });

      expect(mockDialog.open).toHaveBeenCalledWith(expect.anything(), {
        data: expect.any(Object),
        width: '450px'
      });
    });

    it('should handle dialog close with DELETE action', () => {
      const dialogRefMock = {
        afterClosed: () => of({ action: RowActionMenuAction.DELETE, data: [{ id: 1, taskName: 'Test' }] })
      };
      vi.mocked(mockDialog.open, { partial: true }).mockReturnValue(dialogRefMock);

      expect(() => {
        component.openDialog({
          rows: [{ id: 1, taskName: 'Test' }] as JPretask[],
          title: 'Test Title',
          icon: 'warning',
          body: 'Test body',
          warn: true,
          action: RowActionMenuAction.DELETE
        });

        fixture.detectChanges();
      }).not.toThrow();
    });
  });

  describe('editableSaved', () => {
    it('should call globalService.update for CHANGE_PRIORITY action', () => {
      const editable = {
        action: PretasksTableEditableAction.CHANGE_PRIORITY,
        data: { id: 1, taskName: 'Test', priority: 5 } as JPretask,
        value: '10'
      };

      component.editableSaved(editable);

      expect(mockGlobalService.update).toHaveBeenCalledWith(expect.anything(), 1, { priority: 10 });
    });

    it('should patch the association for CHANGE_SUPERTASK_PRIORITY action', () => {
      const editable = {
        action: PretasksTableEditableAction.CHANGE_SUPERTASK_PRIORITY,
        data: { id: 1, taskName: 'Test', priority: 5, supertaskPretaskId: 7, supertaskPriority: 5 } as JPretask,
        value: '10'
      };

      component.editableSaved(editable);

      expect(mockGlobalService.update).toHaveBeenCalledExactlyOnceWith(SERV.SUPER_TASK_PRETASKS, 7, { priority: 10 });
    });

    it('should not patch anything for CHANGE_SUPERTASK_PRIORITY on a row without an association', () => {
      const editable = {
        action: PretasksTableEditableAction.CHANGE_SUPERTASK_PRIORITY,
        data: { id: 1, taskName: 'Test', priority: 5 } as JPretask,
        value: '10'
      };

      component.editableSaved(editable);

      expect(mockGlobalService.update).not.toHaveBeenCalled();
    });

    it('should call globalService.update for CHANGE_MAX_AGENTS action', () => {
      const editable = {
        action: PretasksTableEditableAction.CHANGE_MAX_AGENTS,
        data: { id: 1, taskName: 'Test', maxAgents: 5 } as JPretask,
        value: '10'
      };

      component.editableSaved(editable);

      expect(mockGlobalService.update).toHaveBeenCalledWith(expect.anything(), 1, { maxAgents: 10 });
    });
  });

  describe('Input setters', () => {
    it('should set supertTaskId correctly', () => {
      component.supertTaskId = 5;
      expect(component.supertTaskId).toBe(5);
    });

    it('should return 0 when supertTaskId is undefined', () => {
      expect(component.supertTaskId).toBe(0);
    });

    it('should set reverseQuery correctly', () => {
      component.reverseQuery = true;
      expect(component.reverseQuery).toBe(true);
    });

    it('should set unassignOption correctly', () => {
      component.unassignOption = true;
      expect(component.unassignOption).toBe(true);
    });
  });

  describe('isDelete getter', () => {
    it('should return true when unassignOption is false', () => {
      component.unassignOption = false;
      expect(component.isDelete).toBe(true);
    });

    it('should return false when unassignOption is true', () => {
      component.unassignOption = true;
      expect(component.isDelete).toBe(false);
    });
  });

  describe('rowActionAddToSupertask', () => {
    it('should emit pretaskAdd with single pretask', () => {
      vi.spyOn(component.pretaskAdd, 'emit').mockReturnValue(undefined);
      const pretask = { id: 1, taskName: 'Test' } as JPretask;

      (
        component as unknown as {
          rowActionAddToSupertask: (pretask: JPretask) => void;
        }
      ).rowActionAddToSupertask(pretask);

      expect(component.pretaskAdd.emit).toHaveBeenCalledWith([pretask]);
    });
  });
});

describe('PretasksTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<PretasksTableComponent>;
  let component: PretasksTableComponent;
  let loadAllMock: MockInstance<PreTasksDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkDelete' | 'delete' | 'deleteRelationships' | 'update'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = {
    id: 17,
    type: 'pretasks',
    taskName: 'Nightly',
    attackCmd: '#HL#',
    priority: 2,
    supertaskPriority: 7,
    maxAgents: 5,
    pretaskFiles: [{ filename: 'sample.txt', size: 12 }, { filename: 'unknown.txt' }],
    keyspaceSize: 64
  } as unknown as JPretask;

  beforeEach(() => {
    const loadAll = vi.spyOn(PreTasksDataSource.prototype, 'loadAll').mockResolvedValue(undefined);
    api = {
      deleteRelationships: vi.fn().mockName('GlobalService.deleteRelationships').mockReturnValue(of({})),
      update: vi.fn().mockName('GlobalService.update').mockReturnValue(of({})),
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    const info = vi.fn().mockName('AlertService.showInfoMessage');
    const error = vi.fn().mockName('AlertService.showErrorMessage');
    TestBed.configureTestingModule({
      declarations: [PretasksTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        {
          provide: AlertService,
          useValue: { showSuccessMessage: success, showInfoMessage: info, showErrorMessage: error }
        }
      ]
    }).overrideTemplate(PretasksTableComponent, '');
    fixture = TestBed.createComponent(PretasksTableComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('supertTaskId', 23);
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
    ['taskName', 'Nightly'],
    ['attackCmd', '#HL#'],
    ['filesTotal', '2'],
    ['pretaskFiles', '12 B'],
    ['supertaskPriority', '7'],
    ['maxAgents', '5']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['filesTotal', 2]])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it('links the taskName column to the associated record', async () => {
    const links = await firstValueFrom(column('taskName').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/tasks/preconfigured-tasks', 17, 'edit'] }]);
  });
  it('requests navigation for the edit action', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.rowActionClicked({ data: row, menuItem: { action: 'edit', label: '' } });

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/tasks/preconfigured-tasks', 17, 'edit']);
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
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(SERV.PRETASKS, row.id);
    expect(showSuccess).toHaveBeenCalledTimes(1);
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
    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.PRETASKS, [row]);
    expect(showSuccess).toHaveBeenCalledTimes(1);
  });

  it('unassigns the selected pretask relationships and emits the change', () => {
    fixture.componentRef.setInput('unassignOption', true);
    const changed = vi.spyOn(component.pretasksChanged, 'emit');
    const rows = [row, { ...row, id: 29 }];
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action: 'bulk-delete', data: rows })
    } as ReturnType<MatDialog['open']>);

    component.bulkActionClicked({ data: rows, menuItem: { action: 'bulk-delete', label: '' } });

    expect(api.deleteRelationships).toHaveBeenCalledExactlyOnceWith(SERV.SUPER_TASKS, 23, RelationshipType.PRETASKS, {
      data: [
        { id: 17, type: RelationshipType.PRETASKS },
        { id: 29, type: RelationshipType.PRETASKS }
      ]
    });
    expect(api.bulkDelete).not.toHaveBeenCalled();
    expect(changed).toHaveBeenCalledExactlyOnceWith();
  });

  it.each([
    [PretasksTableEditableAction.CHANGE_PRIORITY, '2'],
    [PretasksTableEditableAction.CHANGE_MAX_AGENTS, '5']
  ])('skips unchanged values when editing %s', (action, value) => {
    component.editableSaved({ action, value, data: row });

    expect(api.update).not.toHaveBeenCalled();
    expect(TestBed.inject(AlertService).showInfoMessage).toHaveBeenCalledExactlyOnceWith('Nothing changed');
  });

  it.each([
    [PretasksTableEditableAction.CHANGE_PRIORITY, 'Failed to update prio!'],
    [PretasksTableEditableAction.CHANGE_MAX_AGENTS, 'Failed to update max agents!']
  ])('reports a rejected %s update without reloading', (action, message) => {
    vi.spyOn(console, 'error').mockReturnValue(undefined);
    api.update.mockReturnValue(throwError(() => new Error('Rejected')));

    component.editableSaved({ action, value: '12', data: row });

    expect(TestBed.inject(AlertService).showErrorMessage).toHaveBeenCalledExactlyOnceWith(message);
    expect(reload).not.toHaveBeenCalled();
  });
});
