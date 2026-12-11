import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { zAgentResponse, zGetHelperGetBestTasksAgentResponse, zUserListResponse } from '@generated/api/zod';
import { Subject, of, throwError } from 'rxjs';
import type { MockedObject } from 'vitest';

import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatStepperModule } from '@angular/material/stepper';
import { ActivatedRoute, Router } from '@angular/router';

import { ResponseWrapper } from '@models/response.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AgentRoleService } from '@services/roles/agents/agent-role.service';
import { AlertService } from '@services/shared/alert.service';

import { EditAgentComponent } from '@src/app/agents/edit-agent/edit-agent.component';
import { AgentOS } from '@src/app/core/_constants/agentsc.config';
import { ButtonsModule } from '@src/app/shared/buttons/buttons.module';
import { ComponentsModule } from '@src/app/shared/components.module';
import { CoreFormsModule } from '@src/app/shared/forms.module';
import { InputModule } from '@src/app/shared/input/input.module';
import { PageTitleModule } from '@src/app/shared/page-headers/page-title.module';
import { PipesModule } from '@src/app/shared/pipes.module';
import { TableModule } from '@src/app/shared/table/table-actions.module';
import { provideDisabledMaterialAnimations } from '@src/app/testing/material-animations';
import { mockResponse, mockValidResponse } from '@src/app/testing/mock-response';
import { wait } from '@src/app/testing/wait';

// Mock components - only for components not included in imported modules
@Component({
  selector: 'app-agent-stats',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MockAgentStatsComponent {
  @Input()
  agent: unknown;
}

@Component({
  selector: 'app-agent-environment',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MockAgentEnvironmentComponent {
  @Input()
  agent: unknown;
}

@Component({
  selector: 'app-chunks-table',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MockChunksTableComponent {
  @Input()
  chunks: unknown[];
}

@Component({
  selector: 'app-agent-stat-graph',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MockAgentStatGraphComponent {
  @Input()
  statType: unknown;
  @Input()
  agentStats: unknown[];
}

@Component({
  selector: 'app-agent-error-table',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MockAgentErrorTableComponent {
  @Input()
  agentId: number;
}

describe('EditAgentComponent', () => {
  let component: EditAgentComponent;
  let fixture: ComponentFixture<EditAgentComponent>;

  // Mocks
  let alertServiceSpy: MockedObject<AlertService>;
  let globalServiceSpy: MockedObject<GlobalService>;
  let routerSpy: MockedObject<Router>;
  let activatedRouteSpy: MockedObject<ActivatedRoute>;
  let agentRoleServiceSpy: MockedObject<AgentRoleService>;

  const mockAgent = {
    id: 1,
    type: 'agent',
    attributes: {
      agentName: 'Test Agent',
      uid: 'uid-001',
      os: 0,
      devices: 'RTX3080',
      cmdPars: '--test',
      ignoreErrors: 0,
      isActive: true,
      isTrusted: false,
      token: 'token-001',
      lastAct: 'now',
      lastTime: 123456,
      lastIp: '127.0.0.1',
      userId: 1,
      cpuOnly: false,
      clientSignature: 'signature-001'
    }
  };

  const mockUser = {
    id: 1,
    type: 'user',
    attributes: {
      name: 'admin',
      email: 'admin@localhost',
      isValid: true,
      isComputedPassword: false,
      lastLoginDate: 1,
      registeredSince: 1,
      sessionLifetime: 3600,
      globalPermissionGroupId: 1
    }
  };

  const mockTask = {
    id: 1,
    type: 'task',
    attributes: {
      taskName: 'Task 1',
      attackCmd: '',
      chunkTime: 1,
      statusTimer: 1,
      keyspace: 0,
      keyspaceProgress: 0,
      priority: 1,
      maxAgents: 0,
      color: null,
      isSmall: false,
      isCpuTask: false,
      useNewBench: false,
      skipKeyspace: 0,
      crackerBinaryId: 0,
      crackerBinaryTypeId: null,
      taskWrapperId: 0,
      isArchived: false,
      notes: '',
      staticChunks: 0,
      chunkSize: 0,
      forcePipe: false,
      preprocessorId: 0,
      preprocessorCommand: ''
    }
  };

  beforeEach(async () => {
    alertServiceSpy = {
      showSuccessMessage: vi.fn().mockName('AlertService.showSuccessMessage'),
      showErrorMessage: vi.fn().mockName('AlertService.showErrorMessage')
    } as MockedObject<AlertService>;
    globalServiceSpy = {
      get: vi.fn().mockName('GlobalService.get'),
      getAll: vi.fn().mockName('GlobalService.getAll'),
      update: vi.fn().mockName('GlobalService.update'),
      create: vi.fn().mockName('GlobalService.create'),
      delete: vi.fn().mockName('GlobalService.delete'),
      ghelper: vi.fn().mockName('GlobalService.ghelper'),
      chelper: vi.fn().mockName('GlobalService.chelper')
    } as MockedObject<GlobalService>;
    routerSpy = {
      navigate: vi.fn().mockName('Router.navigate')
    } as MockedObject<Router>;
    agentRoleServiceSpy = {
      hasRole: vi.fn().mockName('AgentRoleService.hasRole')
    } as MockedObject<AgentRoleService>;
    activatedRouteSpy = {
      snapshot: {
        params: { id: '1' }
      }
    } as unknown as MockedObject<ActivatedRoute>;

    // Default role service behavior
    agentRoleServiceSpy.hasRole.mockReturnValue(false);

    // Default service responses
    globalServiceSpy.get.mockReturnValue(of(mockValidResponse(zAgentResponse, { data: mockAgent })));
    globalServiceSpy.getAll.mockReturnValue(of(mockValidResponse(zUserListResponse, { data: [mockUser] })));
    globalServiceSpy.ghelper.mockReturnValue(of(mockValidResponse(zGetHelperGetBestTasksAgentResponse, { data: [] })));
    globalServiceSpy.chelper.mockReturnValue(of(mockResponse()));
    globalServiceSpy.update.mockReturnValue(of(mockResponse()));
    globalServiceSpy.create.mockReturnValue(of(mockResponse()));

    await TestBed.configureTestingModule({
      declarations: [
        EditAgentComponent,
        MockAgentStatsComponent,
        MockAgentEnvironmentComponent,
        MockChunksTableComponent,
        MockAgentStatGraphComponent,
        MockAgentErrorTableComponent
      ],
      imports: [
        CommonModule,
        FontAwesomeModule,
        ReactiveFormsModule,
        FormsModule,
        MatStepperModule,
        MatExpansionModule,
        MatProgressSpinnerModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        PageTitleModule,
        ButtonsModule,
        PipesModule,
        InputModule,
        TableModule,
        ComponentsModule,
        CoreFormsModule
      ],
      providers: [
        provideDisabledMaterialAnimations(),
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: GlobalService, useValue: globalServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: activatedRouteSpy },
        { provide: AgentRoleService, useValue: agentRoleServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize forms on component creation', () => {
    fixture.detectChanges();

    expect(component.updateForm).toBeDefined();
    expect(component.updateAssignForm).toBeDefined();
  });

  it('should load agent data on ngOnInit', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    expect(globalServiceSpy.get).toHaveBeenNthCalledWith(1, SERV.AGENTS, 1, {
      include: ['agentStats', 'accessGroups'],
      aggregate: [{ field: 'agent', values: ['crackingTime'] }]
    });
    expect(component.showagent).toBeDefined();
  });

  it('should populate form with agent data after loading', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.updateForm.controls.agentName.value).toBe('Test Agent');
    expect(component.updateForm.controls.isActive.value).toBe(true);
    expect(component.updateForm.controls.userId.value).toBe(1);
  });

  it('should load users on ngOnInit', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    expect(globalServiceSpy.getAll).toHaveBeenCalledWith(SERV.USERS);
    expect(component.selectUsers).toBeDefined();
  });

  it('should load tasks when user has readAssignment role', async () => {
    // Create new fixture with updated role service
    agentRoleServiceSpy.hasRole.mockImplementation((role: string) => role === 'readAssignment');
    globalServiceSpy.ghelper.mockReturnValue(
      of(mockValidResponse(zGetHelperGetBestTasksAgentResponse, { data: [mockTask] }))
    );
    globalServiceSpy.get.mockReturnValue(of(mockValidResponse(zAgentResponse, { data: mockAgent })));

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    expect(globalServiceSpy.ghelper).toHaveBeenCalledWith(SERV.HELPER, 'getBestTasksAgent', { agent: 1 });
  });

  it('should navigate to /not-found when agent ID is invalid', () => {
    // Reconfigure ActivatedRoute with invalid ID
    activatedRouteSpy.snapshot.params = {};

    // Create new component with invalid ID
    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/not-found']);
  });

  it('should handle 404 error when loading agent fails', async () => {
    const error404 = { status: 404 };
    globalServiceSpy.get.mockReturnValue(throwError(() => error404));

    fixture.detectChanges();
    await fixture.whenStable();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/not-found']);
  });

  it('should handle 403 error when loading agent fails', async () => {
    const error403 = { status: 403 };
    globalServiceSpy.get.mockReturnValue(throwError(() => error403));

    fixture.detectChanges();
    await fixture.whenStable();

    expect(routerSpy.navigate).toHaveBeenCalledWith(['/forbidden']);
  });

  it('should save the agent and show the reloaded agent on the page instead of navigating', async () => {
    agentRoleServiceSpy.hasRole.mockImplementation((role: string) => role === 'update');

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const savedAgent = { ...mockAgent, attributes: { ...mockAgent.attributes, agentName: 'Updated Agent' } };
    globalServiceSpy.get.mockReturnValueOnce(of(mockValidResponse(zAgentResponse, { data: savedAgent })));
    component.updateForm.patchValue({
      agentName: 'Updated Agent',
      isActive: false,
      userId: 2
    });
    component.onSubmit();
    await wait();

    expect(globalServiceSpy.update).toHaveBeenCalledWith(
      SERV.AGENTS,
      1,
      expect.objectContaining({
        agentName: 'Updated Agent',
        isActive: false,
        userId: 2
      })
    );
    expect(alertServiceSpy.showSuccessMessage).toHaveBeenCalledWith('Agent saved');
    expect(component.pageTitle).toBe('Agent Updated Agent');
    expect(component.updateForm.controls.agentName.value).toBe('Updated Agent');
    expect(component.isUpdatingLoading).toBe(false);
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('should send a changed assignment only after the agent is saved', async () => {
    agentRoleServiceSpy.hasRole.mockImplementation((role: string) => role === 'update' || role === 'updateAssignment');

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const agentSaved$ = new Subject<object>();
    const assigned$ = new Subject<object>();
    globalServiceSpy.update.mockReturnValue(agentSaved$);
    globalServiceSpy.chelper.mockReturnValue(assigned$);
    component.updateAssignForm.patchValue({ taskId: 5 });
    component.onSubmit();

    expect(assigned$.observed).toBe(false);

    agentSaved$.next({});
    agentSaved$.complete();

    expect(globalServiceSpy.chelper).toHaveBeenCalledWith(SERV.HELPER, 'assignAgent', { taskId: 5, agentId: 1 });
    expect(assigned$.observed).toBe(true);
    expect(globalServiceSpy.get).toHaveBeenCalledOnce();

    assigned$.next({});
    assigned$.complete();
    await wait();

    expect(alertServiceSpy.showSuccessMessage).toHaveBeenCalledWith('Agent saved');
    expect(globalServiceSpy.get).toHaveBeenCalledTimes(2);
  });

  it('should keep the saved agent and reload it when only the assignment fails', async () => {
    agentRoleServiceSpy.hasRole.mockImplementation((role: string) => role === 'update' || role === 'updateAssignment');

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    globalServiceSpy.chelper.mockReturnValue(throwError(() => new Error('Limit of assignments is reached')));
    component.updateAssignForm.patchValue({ taskId: 5 });
    component.onSubmit();
    await wait();

    expect(alertServiceSpy.showErrorMessage).toHaveBeenCalledWith(
      'Agent saved, but its assignment could not be changed'
    );
    expect(alertServiceSpy.showSuccessMessage).not.toHaveBeenCalled();
    expect(globalServiceSpy.get).toHaveBeenCalledTimes(2);
    expect(component.isUpdatingLoading).toBe(false);
  });

  it('should reload the assignable tasks after saving, since they depend on the saved settings', async () => {
    agentRoleServiceSpy.hasRole.mockImplementation((role: string) => role === 'update' || role === 'readAssignment');

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    globalServiceSpy.ghelper.mockReturnValue(
      of(mockValidResponse(zGetHelperGetBestTasksAgentResponse, { data: [mockTask] }))
    );
    component.updateForm.patchValue({ cpuOnly: false });
    component.onSubmit();
    await wait();

    expect(globalServiceSpy.ghelper).toHaveBeenCalledTimes(2);
    expect(component.assignTasks.map((option) => option.id)).toStrictEqual([mockTask.id]);
  });

  it('should keep the save spinner until the assignable tasks are reloaded', async () => {
    agentRoleServiceSpy.hasRole.mockImplementation((role: string) => role === 'update' || role === 'readAssignment');

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const tasksLoaded$ = new Subject<ResponseWrapper>();
    globalServiceSpy.ghelper.mockReturnValue(tasksLoaded$);
    component.onSubmit();
    await wait();

    expect(component.isUpdatingLoading).toBe(true);
    expect(component.assignTasks).toStrictEqual([]);

    tasksLoaded$.next(mockValidResponse(zGetHelperGetBestTasksAgentResponse, { data: [mockTask] }));
    tasksLoaded$.complete();
    await wait();

    expect(component.isUpdatingLoading).toBe(false);
    expect(component.assignTasks.map((option) => option.id)).toStrictEqual([mockTask.id]);
  });

  it('should still show the reloaded agent when the assignable tasks fail to load', async () => {
    agentRoleServiceSpy.hasRole.mockImplementation((role: string) => role === 'update' || role === 'readAssignment');
    vi.spyOn(console, 'error').mockReturnValue(undefined);

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const savedAgent = { ...mockAgent, attributes: { ...mockAgent.attributes, agentName: 'Updated Agent' } };
    globalServiceSpy.get.mockReturnValueOnce(of(mockValidResponse(zAgentResponse, { data: savedAgent })));
    globalServiceSpy.ghelper.mockReturnValue(throwError(() => ({ status: 500 })));
    component.onSubmit();
    await wait();

    expect(component.pageTitle).toBe('Agent Updated Agent');
    expect(component.assignTasks).toStrictEqual([]);
    expect(component.isUpdatingLoading).toBe(false);
  });

  it('should not submit form if it is invalid', async () => {
    // Create fixture with 'update' role enabled so form controls are enabled and validators work
    agentRoleServiceSpy.hasRole.mockImplementation((role: string) => role === 'update');

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    // Set agentName to empty string to trigger validation error
    component.updateForm.controls.agentName.setValue('');
    component.updateForm.markAllAsTouched();

    expect(component.updateForm.invalid).toBe(true);

    component.onSubmit();

    expect(globalServiceSpy.update).not.toHaveBeenCalled();
  });

  it('should show error message when form submission fails', async () => {
    // Enable 'update' role so form controls are enabled
    agentRoleServiceSpy.hasRole.mockImplementation((role: string) => role === 'update');
    globalServiceSpy.update.mockReturnValue(throwError(() => new Error('Update failed')));

    fixture = TestBed.createComponent(EditAgentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    component.updateForm.patchValue({
      agentName: 'Test',
      isActive: true,
      userId: null,
      cpuOnly: null,
      cmdPars: '',
      ignoreErrors: null,
      isTrusted: false
    });

    component.onSubmit();

    expect(alertServiceSpy.showErrorMessage).toHaveBeenCalledWith('Error updating agent');
  });

  it('should build an assign request when a task is chosen', () => {
    fixture.detectChanges();

    component.assignmentRequest(5);

    expect(globalServiceSpy.chelper).toHaveBeenCalledWith(SERV.HELPER, 'assignAgent', {
      taskId: 5,
      agentId: 1
    });
  });

  it('should build a delete request when the assignment is removed', () => {
    component.assignId = 10;
    fixture.detectChanges();

    component.assignmentRequest(null);

    expect(globalServiceSpy.delete).toHaveBeenCalledWith(SERV.AGENT_ASSIGN, 10);
  });

  it('should render devices with count', () => {
    const result = component.renderDevices('RTX3080\nRTX3080\nRTX2060\nRTX3080');

    expect(result).toContain('3 x RTX3080');
    expect(result).toContain('1 x RTX2060');
  });

  it('should render devices with single device', () => {
    const result = component.renderDevices('RTX3080');

    expect(result).toBe('1 x RTX3080');
  });

  it('should render devices with empty string', () => {
    const result = component.renderDevices('');

    expect(result).toBe('');
  });

  it('should render devices with whitespace only', () => {
    const result = component.renderDevices('');

    expect(result).toBe('');
  });

  describe('OS label and icon methods', () => {
    it('should return correct OS labels', () => {
      expect(component.getOsLabel(AgentOS.LINUX)).toBe('Linux');
      expect(component.getOsLabel(AgentOS.WINDOWS)).toBe('Windows');
      expect(component.getOsLabel(AgentOS.MACOS)).toBe('MacOS');
    });

    it('should return Unknown for invalid OS label', () => {
      expect(component.getOsLabel('INVALID' as unknown as AgentOS)).toBe('Unknown');
    });

    it('should return correct OS messages', () => {
      expect(component.getOsMessage(AgentOS.LINUX)).toBe('Linux');
      expect(component.getOsMessage(AgentOS.WINDOWS)).toBe('Windows');
    });

    it('should return correct FontAwesome icons for valid OS', () => {
      expect(component.getOsFaIcon(AgentOS.LINUX)).toBeTruthy();
      expect(component.getOsFaIcon(AgentOS.WINDOWS)).toBeTruthy();
      expect(component.getOsFaIcon(AgentOS.MACOS)).toBeTruthy();
    });

    it('should return null icon for invalid OS', () => {
      expect(component.getOsFaIcon('INVALID' as unknown as AgentOS)).toBeNull();
    });
  });

  it('should show an error instead of a half-loaded agent when the server fails', async () => {
    globalServiceSpy.get.mockReturnValue(throwError(() => ({ status: 500 })));

    fixture.detectChanges();
    await fixture.whenStable();

    expect(globalServiceSpy.get).toHaveBeenCalledOnce();
    expect(alertServiceSpy.showErrorMessage).toHaveBeenCalledWith('Error loading agent details');
    expect(component.showagent).toBeUndefined();
  });

  it('should not load tasks when readAssignment role is not enabled', async () => {
    fixture.detectChanges();
    await fixture.whenStable();

    expect(globalServiceSpy.ghelper).not.toHaveBeenCalled();
  });

  it('should handle other errors when loading agent', async () => {
    const errorOther = { status: 400 };
    globalServiceSpy.get.mockReturnValue(throwError(() => errorOther));

    fixture.detectChanges();
    await fixture.whenStable();

    expect(alertServiceSpy.showErrorMessage).toHaveBeenCalledWith('Error loading agent details');
  });
});
