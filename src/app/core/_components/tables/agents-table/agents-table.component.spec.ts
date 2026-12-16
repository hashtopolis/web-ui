import { firstValueFrom, of, throwError } from 'rxjs';
import type { MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { JAgent } from '@models/agent.model';
import { BaseModel } from '@models/base.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { BulkActionMenuAction } from '@components/menus/bulk-action-menu/bulk-action-menu.constants';
import { RowActionMenuAction } from '@components/menus/row-action-menu/row-action-menu.constants';
import { AgentsTableComponent } from '@components/tables/agents-table/agents-table.component';
import {
  AgentTableEditableAction,
  AgentsTableColumnLabel
} from '@components/tables/agents-table/agents-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { AgentsDataSource } from '@datasources/agents.datasource';

import { ExportService } from '@src/app/core/_services/export/export.service';

class MockAgentsDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestAgentsTableComponent extends AgentsTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(AgentsTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockAgentsDataSource() as unknown as AgentsDataSource;
  }
}

describe('AgentsTableComponent', () => {
  let component: TestAgentsTableComponent;
  let fixture: ComponentFixture<TestAgentsTableComponent>;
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
      declarations: [TestAgentsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestAgentsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only deletes a confirmed agent, using the assignment endpoint for assigned agents', () => {
    const agent = { id: 4, type: 'agent', agentName: 'Worker', assignmentId: 9 } as JAgent;
    const dialog = TestBed.inject(MatDialog);
    const gs = TestBed.inject(GlobalService);
    const deleteRequest = vi.spyOn(gs, 'delete').mockReturnValue(of({}));
    const reload = vi.spyOn(component, 'reload');
    const open = vi.spyOn(dialog, 'open').mockReturnValue({ afterClosed: () => of(undefined) } as never);
    const event = { data: agent, menuItem: { label: 'Delete', action: RowActionMenuAction.DELETE } };

    component.rowActionClicked(event);
    expect(deleteRequest).not.toHaveBeenCalled();
    expect(open).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        data: expect.objectContaining({ title: expect.stringContaining('Unassigning') })
      })
    );

    open.mockReturnValue({ afterClosed: () => of({ action: RowActionMenuAction.DELETE, data: [agent] }) } as never);
    component.rowActionClicked(event);
    expect(deleteRequest).toHaveBeenCalledExactlyOnceWith(SERV.AGENT_ASSIGN, 9);
    expect(reload).toHaveBeenCalledOnce();
  });

  it('activates selected agents only after confirmation', () => {
    const agents = [{ id: 4, type: 'agent', agentName: 'Worker' }] as JAgent[];
    const update = vi.spyOn(TestBed.inject(GlobalService), 'bulkUpdate').mockReturnValue(of({}));
    const reload = vi.spyOn(component, 'reload');
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action: BulkActionMenuAction.ACTIVATE, data: agents })
    } as never);

    component.bulkActionClicked({
      data: agents,
      menuItem: { label: 'Activate', action: BulkActionMenuAction.ACTIVATE }
    });

    expect(update).toHaveBeenCalledExactlyOnceWith(SERV.AGENTS, agents, { isActive: true });
    expect(reload).toHaveBeenCalledOnce();
  });

  it.each([
    [RowActionMenuAction.ACTIVATE, true],
    [RowActionMenuAction.DEACTIVATE, false]
  ])('updates a single agent for %s', (action, isActive) => {
    const agent = { id: 4, type: 'agent', agentName: 'Worker' } as JAgent;
    const update = vi.spyOn(TestBed.inject(GlobalService), 'bulkUpdate').mockReturnValue(of({}));
    const reload = vi.spyOn(component, 'reload');
    component.rowActionClicked({ data: agent, menuItem: { label: 'Change', action } });
    expect(update).toHaveBeenCalledExactlyOnceWith(SERV.AGENTS, [agent], { isActive });
    expect(reload).toHaveBeenCalledOnce();
  });

  it.each([
    [BulkActionMenuAction.ACTIVATE, true],
    [BulkActionMenuAction.DEACTIVATE, false]
  ])('confirms bulk action %s and updates all selected agents', (action, isActive) => {
    const agents = [
      { id: 4, type: 'agent', agentName: 'One' },
      { id: 5, type: 'agent', agentName: 'Two' }
    ] as JAgent[];
    const update = vi.spyOn(TestBed.inject(GlobalService), 'bulkUpdate').mockReturnValue(of({}));
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of({ action, data: agents }) } as never);
    component.bulkActionClicked({ data: agents, menuItem: { label: 'Change', action } });
    expect(open).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ data: expect.objectContaining({ rows: agents, action }) })
    );
    expect(update).toHaveBeenCalledExactlyOnceWith(SERV.AGENTS, agents, { isActive });
  });

  it('deletes an unassigned agent after confirmation', () => {
    const agent = { id: 4, type: 'agent', agentName: 'Worker' } as JAgent;
    const request = vi.spyOn(TestBed.inject(GlobalService), 'delete').mockReturnValue(of({}));
    const reload = vi.spyOn(component, 'reload');
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action: RowActionMenuAction.DELETE, data: [agent] })
    } as never);
    component.rowActionClicked({ data: agent, menuItem: { label: 'Delete', action: RowActionMenuAction.DELETE } });
    expect(request).toHaveBeenCalledExactlyOnceWith(SERV.AGENTS, 4);
    expect(reload).toHaveBeenCalledOnce();
  });

  it.each([false, true])('uses the correct bulk deletion endpoint with assignment mode %s', (assignAgents) => {
    const agents = [{ id: 4, type: 'agent', agentName: 'Worker', assignmentId: 37 }] as JAgent[];
    const success = vi.spyOn(TestBed.inject(AlertService), 'showSuccessMessage').mockImplementation(() => {});
    const request = vi.spyOn(TestBed.inject(GlobalService), 'bulkDelete').mockReturnValue(of({}));
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of({ action: BulkActionMenuAction.DELETE, data: agents }) } as never);
    fixture.componentRef.setInput('assignAgents', assignAgents);
    component.bulkActionClicked({ data: agents, menuItem: { label: 'Delete', action: BulkActionMenuAction.DELETE } });
    expect(open).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        data: expect.objectContaining({
          title: expect.stringContaining(assignAgents ? 'Unassigning' : 'Deleting'),
          rows: agents
        })
      })
    );
    expect(request).toHaveBeenCalledExactlyOnceWith(
      assignAgents ? SERV.AGENT_ASSIGN : SERV.AGENTS,
      assignAgents ? [{ id: 37 }] : agents
    );
    expect(success).toHaveBeenCalledExactlyOnceWith(
      assignAgents ? 'Successfully unassigned agents!' : 'Successfully deleted agents!'
    );
  });

  it('rejects bulk unassignment when a selected agent has no assignment ID', () => {
    const agents = [{ id: 4, type: 'agent', agentName: 'Worker' }] as JAgent[];
    const request = vi.spyOn(TestBed.inject(GlobalService), 'bulkDelete').mockReturnValue(of({}));
    const error = vi.spyOn(TestBed.inject(AlertService), 'showErrorMessage').mockImplementation(() => {});
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action: BulkActionMenuAction.DELETE, data: agents })
    } as never);
    fixture.componentRef.setInput('assignAgents', true);

    component.bulkActionClicked({ data: agents, menuItem: { label: 'Unassign', action: BulkActionMenuAction.DELETE } });

    expect(request).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledExactlyOnceWith('Failed to unassign agents!');
  });

  it('reloads the current page after a confirmed bulk deletion', () => {
    const agents = [{ id: 4, type: 'agent', agentName: 'Worker' }] as JAgent[];
    vi.spyOn(TestBed.inject(GlobalService), 'bulkDelete').mockReturnValue(of({}));
    const reload = vi.spyOn(component, 'reload');
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action: BulkActionMenuAction.DELETE, data: agents })
    } as never);
    component.bulkActionClicked({ data: agents, menuItem: { label: 'Delete', action: BulkActionMenuAction.DELETE } });
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });

  it('does not reload or show success when bulk deletion fails', () => {
    const agents = [{ id: 4, type: 'agent', agentName: 'Worker' }] as JAgent[];
    vi.spyOn(TestBed.inject(GlobalService), 'bulkDelete').mockReturnValue(throwError(() => new Error('failed')));
    const reload = vi.spyOn(component, 'reload');
    const success = vi.spyOn(TestBed.inject(AlertService), 'showSuccessMessage');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action: BulkActionMenuAction.DELETE, data: agents })
    } as never);
    component.bulkActionClicked({ data: agents, menuItem: { label: 'Delete', action: BulkActionMenuAction.DELETE } });
    expect(reload).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
  });

  it('filters by the selected column and clears blank searches', () => {
    component.selectedFilterColumn = { id: 1, dataKey: 'agentName', parent: 'agent' };
    const load = vi.spyOn(component.dataSource, 'loadAll');
    const clear = vi.spyOn(component.dataSource, 'clearFilter');
    component.handleBackendSqlFilter('worker');
    expect(load).toHaveBeenCalledExactlyOnceWith({
      field: 'agentName',
      parent: 'agent',
      operator: 'icontains',
      value: 'worker'
    });
    component.handleBackendSqlFilter('  ');
    expect(clear).toHaveBeenCalledOnce();
    component.filter('');
    expect(load).toHaveBeenLastCalledWith();
  });

  it('renders agent state, owner, client, devices and last activity', () => {
    const sanitize = vi.spyOn(component, 'sanitize').mockImplementation((html) => html);
    const agent = {
      id: 4,
      type: 'agent',
      isActive: true,
      devices: 'GPU A\nGPU A\nGPU B',
      user: { name: 'Alice' },
      clientSignature: 'client',
      lastTime: 0
    } as JAgent;
    expect(component.renderStatus(agent)).toContain('Active');
    expect(component.renderOwner(agent)).toBe('Alice');
    expect(component.renderClient(agent)).toBe('client');
    expect(component.renderDevices(agent)).toBe('2 x GPU A<br>1 x GPU B');
    expect(component.renderLastActivity(agent)).toContain('<time datetime=');
    expect(sanitize).toHaveBeenCalled();
    agent.isActive = false;
    agent.user = null as never;
    agent.clientSignature = '';
    expect(component.renderStatus(agent)).toContain('Inactive');
    expect(component.renderOwner(agent)).toBe('');
    expect(component.renderClient(agent)).toBe('');
  });

  it('exports agent fields and links the current chunk', async () => {
    vi.spyOn(component, 'sanitize').mockImplementation((html) => html);
    const agent = {
      id: 4,
      type: 'agent',
      agentName: 'Worker',
      isActive: true,
      devices: 'GPU',
      lastTime: 0,
      clientSignature: 'client',
      accessGroup: 'Group',
      user: { name: 'Alice' },
      task: { id: 8 },
      taskName: 'Task',
      chunk: { id: 9 },
      chunks: [{ id: 9, speed: 1000 }],
      chunkData: { speed: 1000 }
    } as JAgent;
    const columns = component.getColumns();
    const byKey = (key: string) => columns.find((col) => col.dataKey === key)!;
    await expect(byKey('id').export!(agent)).resolves.toBe('4');
    await expect(byKey('agentName').export!(agent)).resolves.toBe('Worker');
    await expect(byKey('isActive').export!(agent)).resolves.toBe('Active');
    await expect(byKey('userId').export!(agent)).resolves.toBe('Alice');
    await expect(byKey('clientSignature').export!(agent)).resolves.toBe('client');
    await expect(byKey('taskId').export!(agent)).resolves.toBe('1000');
    await expect(byKey('chunkId').export!(agent)).resolves.toBe('9');
    await expect(byKey('devices').export!(agent)).resolves.toBe('GPU');
    await expect(byKey('taskName').export!(agent)).resolves.toBe('Task');
    await expect(byKey('accessGroupId').export!(agent)).resolves.toBe('Group');
    await expect(firstValueFrom(byKey('chunkId').routerLink!(agent))).resolves.toStrictEqual([
      { routerLink: ['/tasks', 'chunks', 9, 'view'], label: 9 }
    ]);
    expect(byKey('taskId').icon!(agent)).toStrictEqual({ name: 'radio_button_checked', cls: 'pulsing-progress' });
    expect(byKey('taskId').render!(agent)).not.toBe('-');
    agent.chunks = [];
    delete agent.chunkData;
    await expect(byKey('taskId').export!(agent)).resolves.toBe('-');
    await expect(firstValueFrom(byKey('chunkId').routerLink!(agent))).resolves.toStrictEqual([]);
    expect(byKey('taskId').icon!(agent)).toStrictEqual({ name: '' });
    expect(byKey('taskId').render!(agent)).toBe('-');
  });

  it('updates a changed benchmark and reports request failures', () => {
    const agent = { id: 4, type: 'agent', benchmark: 'old', assignmentId: 37 } as JAgent;
    const request = vi
      .spyOn(TestBed.inject(GlobalService), 'update')
      .mockReturnValueOnce(of({}))
      .mockReturnValueOnce(throwError(() => new Error('failed')));
    const alert = TestBed.inject(AlertService);
    const success = vi.spyOn(alert, 'showSuccessMessage').mockImplementation(() => {});
    const error = vi.spyOn(alert, 'showErrorMessage').mockImplementation(() => {});
    const reload = vi.spyOn(component, 'reload').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    component.editableSaved({ action: AgentTableEditableAction.CHANGE_BENCHMARK, data: agent, value: 'old' });
    expect(request).not.toHaveBeenCalled();
    expect(success).toHaveBeenCalledWith('Nothing changed!');
    component.editableSaved({ action: AgentTableEditableAction.CHANGE_BENCHMARK, data: agent, value: 'new' });
    expect(request).toHaveBeenCalledExactlyOnceWith(SERV.AGENT_ASSIGN, 37, { benchmark: 'new' });
    expect(reload).toHaveBeenCalledOnce();
    component.editableSaved({ action: AgentTableEditableAction.CHANGE_BENCHMARK, data: agent, value: 'other' });
    expect(error).toHaveBeenCalledWith('Failed to update benchmark!');
    expect(reload).toHaveBeenCalledOnce();
  });

  it('rejects benchmark edits without an assignment ID', () => {
    const agent = { id: 4, type: 'agent', benchmark: 'old' } as JAgent;
    const request = vi.spyOn(TestBed.inject(GlobalService), 'update').mockReturnValue(of({}));
    const error = vi.spyOn(TestBed.inject(AlertService), 'showErrorMessage').mockImplementation(() => {});

    component.editableSaved({ action: AgentTableEditableAction.CHANGE_BENCHMARK, data: agent, value: 'new' });

    expect(request).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledExactlyOnceWith('Failed to update benchmark!');
  });

  describe('table columns', () => {
    it('should expose columns for agent management', () => {
      expect(component.tableColumns.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items = [{ id: 1, agentName: 'A1' }] as JAgent[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JAgent[]>;
      component.table.displayedColumns = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        AgentsTableColumnLabel,
        'hashtopolis-agents'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1 }, { id: 2 }] as JAgent[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JAgent[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        AgentsTableColumnLabel,
        'hashtopolis-agents'
      );
    });
  });
});
