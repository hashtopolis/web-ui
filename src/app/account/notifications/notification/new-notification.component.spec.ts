import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { zAgentListResponse, zHashlistListResponse, zTaskListResponse, zUserListResponse } from '@generated/api/zod';
import { TJsonApiData } from 'jsona/lib/JsonaTypes';
import { of } from 'rxjs';
import type { MockedObject } from 'vitest';

import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { CommonModule } from '@angular/common';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { By } from '@angular/platform-browser';
import { RouterModule, provideRouter } from '@angular/router';

import { ResponseWrapper } from '@models/response.model';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { NotificationsRoleService } from '@services/roles/config/notifications-role.service';

import { NewNotificationComponent } from '@src/app/account/notifications/notification/new-notification.component';
import { ACTION, NOTIF } from '@src/app/core/_constants/notifications.config';
import { ComponentsModule } from '@src/app/shared/components.module';
import { PipesModule } from '@src/app/shared/pipes.module';
import { findEl, setFieldValue } from '@src/app/spec-helpers/element.spec-helper';
import { mockResponse, mockValidResponse } from '@src/app/testing/mock-response';

let loader: HarnessLoader;

describe('NewNotificationComponent', () => {
  let component: NewNotificationComponent;
  let fixture: ComponentFixture<NewNotificationComponent>;
  let mockRoleService: MockedObject<NotificationsRoleService>;

  // Sample data for agents, tasks, hashlist, and users
  // Attributes must match the Zod schemas (zAgentListResponse, zTaskListResponse, etc.)
  const agentValues: ResponseWrapper = mockValidResponse(zAgentListResponse, {
    data: [
      {
        id: 1,
        type: 'agent',
        attributes: {
          agentName: 'Agent Smith',
          uid: 'uid-001',
          os: 0,
          devices: 'GPU #1',
          cmdPars: '',
          ignoreErrors: 0,
          isActive: true,
          isTrusted: true,
          token: 'tok-001',
          lastAct: 'bench',
          lastTime: 1720000000,
          lastIp: '10.0.0.1',
          userId: null,
          cpuOnly: false,
          clientSignature: 'generic'
        }
      }
    ]
  });

  const taskValues: ResponseWrapper = mockValidResponse(zTaskListResponse, {
    data: [
      {
        id: 101,
        type: 'task',
        attributes: {
          taskName: 'Password cracking',
          attackCmd: '#HL# -a 0 -r rules.rule',
          chunkTime: 600,
          statusTimer: 5,
          keyspace: 0,
          keyspaceProgress: 0,
          priority: 1,
          maxAgents: 0,
          color: null,
          isSmall: false,
          isCpuTask: false,
          useNewBench: true,
          skipKeyspace: 0,
          crackerBinaryId: 1,
          crackerBinaryTypeId: 1,
          taskWrapperId: 1,
          isArchived: false,
          notes: '',
          staticChunks: 0,
          chunkSize: 0,
          forcePipe: false,
          preprocessorId: 0,
          preprocessorCommand: '',
          totalNumberOfChunks: 0
        }
      },
      {
        id: 102,
        type: 'task',
        attributes: {
          taskName: 'GPU stress test',
          attackCmd: '#HL# -a 3 ?a?a?a?a',
          chunkTime: 600,
          statusTimer: 5,
          keyspace: 0,
          keyspaceProgress: 0,
          priority: 5,
          maxAgents: 0,
          color: null,
          isSmall: false,
          isCpuTask: false,
          useNewBench: true,
          skipKeyspace: 0,
          crackerBinaryId: 1,
          crackerBinaryTypeId: null,
          taskWrapperId: 1,
          isArchived: false,
          notes: '',
          staticChunks: 0,
          chunkSize: 0,
          forcePipe: false,
          preprocessorId: 0,
          preprocessorCommand: '',
          totalNumberOfChunks: 0
        }
      }
    ]
  });

  const userValues: ResponseWrapper = mockValidResponse(zUserListResponse, {
    data: [
      {
        id: 1,
        type: 'user',
        attributes: {
          name: 'Alice Admin',
          email: 'alice@example.com',
          isValid: true,
          isComputedPassword: false,
          lastLoginDate: 1720000000,
          registeredSince: 1700000000,
          sessionLifetime: 3600,
          globalPermissionGroupId: 1
        }
      },
      {
        id: 2,
        type: 'user',
        attributes: {
          name: 'Bob User',
          email: 'bob@example.com',
          isValid: true,
          isComputedPassword: false,
          lastLoginDate: 1719900000,
          registeredSince: 1705000000,
          sessionLifetime: 3600,
          globalPermissionGroupId: 2
        }
      }
    ]
  });

  const hashlistValues: ResponseWrapper = mockValidResponse(zHashlistListResponse, {
    data: [
      {
        id: 1,
        type: 'hashlist',
        attributes: {
          name: 'Hashlist Alpha',
          format: 0,
          hashTypeId: 100,
          hashCount: 5000,
          separator: null,
          cracked: 3000,
          isSecret: false,
          isHexSalt: false,
          isSalted: false,
          accessGroupId: 1,
          notes: '',
          useBrain: false,
          brainFeatures: 0,
          isArchived: false
        }
      },
      {
        id: 2,
        type: 'hashlist',
        attributes: {
          name: 'Hashlist Beta',
          format: 0,
          hashTypeId: 200,
          hashCount: 1200,
          separator: null,
          cracked: 100,
          isSecret: false,
          isHexSalt: false,
          isSalted: false,
          accessGroupId: 1,
          notes: '',
          useBrain: false,
          brainFeatures: 0,
          isArchived: false
        }
      }
    ]
  });

  // Partial mock service
  const mockService: Pick<GlobalService, 'getAll' | 'create'> = {
    getAll(serviceConfig) {
      switch (serviceConfig.URL) {
        case SERV.AGENTS.URL:
          return of(agentValues);
        case SERV.TASKS.URL:
          return of(taskValues);
        case SERV.HASHLISTS.URL:
          return of(hashlistValues);
        case SERV.USERS.URL:
          return of(userValues);
        default:
          return of(mockResponse());
      }
    },
    create() {
      return of(mockResponse());
    }
  };

  beforeEach(async () => {
    mockRoleService = {
      hasRole: vi.fn().mockName('NotificationsRoleService.hasRole')
    } as MockedObject<NotificationsRoleService>;

    await TestBed.configureTestingModule({
      declarations: [NewNotificationComponent],
      imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        FontAwesomeModule,
        ComponentsModule,
        RouterModule,
        PipesModule,
        MatSnackBarModule
      ],
      providers: [
        { provide: GlobalService, useValue: mockService },
        { provide: NotificationsRoleService, useValue: mockRoleService },
        provideHttpClient(withInterceptorsFromDi()),
        // The component navigates here after a successful submit; without the route the
        // navigation rejects with NG04002 after the test, which Vitest reports as an unhandled error.
        provideRouter([{ path: 'account/notifications', children: [] }])
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NewNotificationComponent);
    loader = TestbedHarnessEnvironment.loader(fixture);
    component = fixture.componentInstance;
    mockRoleService.hasRole.mockReturnValue(true);
    fixture.detectChanges();
  });

  // --- Test Methods ---
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should keep submit button enabled but not submit when form is empty', () => {
    expectButtonToBeEnabled();

    const submitButton: DebugElement = findEl(fixture, 'button-create');
    submitButton.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    expect(component.form.invalid).toBe(true);
  });

  it('should keep submit button enabled but not submit when trigger action is not selected', () => {
    setFieldValue(fixture, 'select-notification', NOTIF.TELEGRAM);
    setFieldValue(fixture, 'input-receiver', 'test-receiver');
    expectButtonToBeEnabled();

    const submitButton: DebugElement = findEl(fixture, 'button-create');
    submitButton.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    expect(component.form.invalid).toBe(true);
  });

  it('should keep submit button enabled but not submit when notification is not selected', () => {
    vi.when(vi.spyOn(mockService, 'getAll').mockReturnValue(undefined as never))
      .calledWith(SERV.TASKS)
      .thenReturn(of(taskValues));

    setAction(ACTION.NEW_TASK);
    setFieldValue(fixture, 'input-receiver', 'test-receiver');
    expectButtonToBeEnabled();

    const submitButton: DebugElement = findEl(fixture, 'button-create');
    submitButton.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    expect(component.form.invalid).toBe(true);
  });

  it('should keep submit button enabled but not submit when receiver is not selected', () => {
    vi.when(vi.spyOn(mockService, 'getAll').mockReturnValue(undefined as never))
      .calledWith(SERV.TASKS)
      .thenReturn(of(taskValues));

    setAction(ACTION.NEW_TASK);
    setFieldValue(fixture, 'select-notification', NOTIF.EMAIL);
    expectButtonToBeEnabled();

    const submitButton: DebugElement = findEl(fixture, 'button-create');
    submitButton.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    expect(component.form.invalid).toBe(true);
  });

  it('should be possible to submit the form when all fields have data', () => {
    vi.when(vi.spyOn(mockService, 'getAll').mockReturnValue(undefined as never))
      .calledWith(SERV.TASKS)
      .thenReturn(of(taskValues));

    setAction(ACTION.NEW_TASK);
    component.form.controls.actionFilter.patchValue('1');
    component.form.controls.notification.patchValue(NOTIF.EMAIL);
    component.form.controls.receiver.patchValue('test@mail.com');
    fixture.detectChanges();

    expectButtonToBeEnabled();
  });

  it('displays agent filters when action AGENT_ERROR is selected', async () => {
    await expectAgentOptionsOnAction(ACTION.AGENT_ERROR);
  });

  it('displays agent filters when action is OWN_AGENT_ERROR', async () => {
    await expectAgentOptionsOnAction(ACTION.OWN_AGENT_ERROR);
  });

  it('displays agent filters when action is DELETE_AGENT', async () => {
    await expectAgentOptionsOnAction(ACTION.DELETE_AGENT);
  });

  it('displays task filters when action is TASK_COMPLETE', async () => {
    await expectTaskOptionsOnAction(ACTION.TASK_COMPLETE);
  });

  it('displays task filters when action is DELETE_TASK', async () => {
    await expectTaskOptionsOnAction(ACTION.DELETE_TASK);
  });

  it('displays hashlist filters when action is DELETE_HASHLIST', async () => {
    await expectHashlistOptionsOnAction(ACTION.DELETE_HASHLIST);
  });

  it('displays hashlist filters when action is HASHLIST_ALL_CRACKED', async () => {
    await expectHashlistOptionsOnAction(ACTION.HASHLIST_ALL_CRACKED);
  });

  it('displays hashlist filters when action is HASHLIST_CRACKED_HASH', async () => {
    await expectHashlistOptionsOnAction(ACTION.HASHLIST_CRACKED_HASH);
  });

  it('displays user filters when action is USER_DELETED', async () => {
    await expectUserOptionsOnAction(ACTION.USER_DELETED);
  });

  it('displays user filters when action is USER_LOGIN_FAILED', async () => {
    await expectUserOptionsOnAction(ACTION.USER_LOGIN_FAILED);
  });

  it('displays no filters when action is LOG_WARN', () => {
    expectHiddenOnAction(ACTION.LOG_WARN);
  });

  it('displays no filters when action is LOG_FATAL', () => {
    expectHiddenOnAction(ACTION.LOG_FATAL);
  });

  it('displays no filters when action is LOG_ERROR', () => {
    expectHiddenOnAction(ACTION.LOG_ERROR);
  });

  it('should submit the form when it is valid', () => {
    const serviceSpy = vi.spyOn(mockService, 'create').mockReturnValue(undefined as never);
    vi.when(serviceSpy).calledWith(SERV.NOTIFICATIONS, expect.any(Object)).thenReturn(of(mockResponse()));

    setValidFormValues();
    fixture.detectChanges();

    const submitButton: DebugElement = findEl(fixture, 'button-create');
    submitButton.nativeElement.querySelector('button').click();

    expect(serviceSpy).toHaveBeenCalledWith(SERV.NOTIFICATIONS, expect.any(Object));
  });

  it('should show actionFilter only for actions with filters', () => {
    const allActions = Object.values(ACTION); // all possible actions
    const actionsWithFilters = component.actionsWithFilters; // use the component's list

    for (const action of allActions) {
      const shouldShow = actionsWithFilters.includes(action);
      setAction(action); // select the trigger action
      fixture.detectChanges();

      const actionFilterDe = fixture.debugElement.query(By.css('[data-testid="select-action-filter"]'));

      if (shouldShow) {
        expect(actionFilterDe).toBeTruthy();
      } else {
        expect(actionFilterDe).toBeNull();
      }
    }
  });

  // --- Helper functions ---
  const setValidFormValues = (): void => {
    setAction(ACTION.NEW_TASK);
    component.form.controls.action.patchValue('1');
    component.form.controls.actionFilter.patchValue('1');
    component.form.controls.notification.patchValue(NOTIF.EMAIL);
    component.form.controls.receiver.patchValue('test@mail.com');

    fixture.detectChanges();
  };

  const expectButtonToBeEnabled = (): void => {
    const btn: HTMLButtonElement = findEl(fixture, 'button-create').nativeElement.querySelector('button');
    expect(btn.disabled).toBe(false);
  };

  const expectHiddenOnAction = (action: string): void => {
    vi.spyOn(mockService, 'getAll').mockReturnValue(undefined as never);
    setAction(action);
    expect(mockService.getAll).not.toHaveBeenCalled();
    const actionFilter = fixture.debugElement.query(By.css('select-action-filter'));
    expect(actionFilter).toBeNull();
  };

  const setAction = (action: string): void => {
    component.form.controls.action.patchValue(action);
    fixture.detectChanges();
  };

  const getOptions = async (action: string) => {
    const actionLoader = await loader.getChildLoader('[data-testid="select-action"]');
    const selectAction = await actionLoader.getHarness(MatSelectHarness);
    await selectAction.open();
    await selectAction.clickOptions({ text: action });
    const actionFilterLoader = await loader.getChildLoader('[data-testid="select-action-filter"]');
    const selectActionFilter = await actionFilterLoader.getHarness(MatSelectHarness);
    await selectActionFilter.open();
    return await selectActionFilter.getOptions();
  };

  const expectAgentOptionsOnAction = async (action: string): Promise<void> => {
    vi.when(vi.spyOn(mockService, 'getAll').mockReturnValue(undefined as never))
      .calledWith(SERV.AGENTS)
      .thenReturn(of(agentValues));

    const options = await getOptions(action);

    for (let i = 0; i < options.length; i++) {
      const option = await options[i].getText();
      expect(option).toBe((agentValues.data! as TJsonApiData[])[i].attributes!['agentName']);
    }
  };

  const expectTaskOptionsOnAction = async (action: string): Promise<void> => {
    vi.when(vi.spyOn(mockService, 'getAll').mockReturnValue(undefined as never))
      .calledWith(SERV.TASKS)
      .thenReturn(of(taskValues));

    const options = await getOptions(action);

    for (let i = 0; i < options.length; i++) {
      const option = await options[i].getText();
      expect(option).toBe((taskValues.data! as TJsonApiData[])[i].attributes!['taskName']);
    }
  };

  const expectHashlistOptionsOnAction = async (action: string): Promise<void> => {
    vi.when(vi.spyOn(mockService, 'getAll').mockReturnValue(undefined as never))
      .calledWith(SERV.HASHLISTS)
      .thenReturn(of(hashlistValues));

    const options = await getOptions(action);

    for (let i = 0; i < options.length; i++) {
      const option = await options[i].getText();
      expect(option).toBe((hashlistValues.data! as TJsonApiData[])[i].attributes!['name']);
    }
  };

  const expectUserOptionsOnAction = async (action: string): Promise<void> => {
    vi.when(vi.spyOn(mockService, 'getAll').mockReturnValue(undefined as never))
      .calledWith(SERV.USERS)
      .thenReturn(of(userValues));

    const options = await getOptions(action);

    for (let i = 0; i < options.length; i++) {
      const option = await options[i].getText();
      expect(option).toBe((userValues.data! as TJsonApiData[])[i].attributes!['name']);
    }
  };
});
