import {
  zAccessGroupListResponse,
  zAccessGroupResponse,
  zAgentListResponse,
  zUserListResponse
} from '@generated/api/zod';
import { of, throwError } from 'rxjs';
import type { MockedObject } from 'vitest';

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { JAgent } from '@models/agent.model';
import { FilterType } from '@models/request-params.model';
import { ResponseWrapper } from '@models/response.model';
import { JUser } from '@models/user.model';

import { ConfirmDialogService } from '@services/confirm/confirm-dialog.service';
import { RelationshipType, SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AccessGroupRoleService } from '@services/roles/user/accessgroup-role.service';
import { AlertService } from '@services/shared/alert.service';
import { AutoTitleService } from '@services/shared/autotitle.service';

import { AccessGroupsAgentsTableComponent } from '@components/tables/access-groups-agents-table/access-groups-agents-table.component';
import { AccessGroupsUserTableComponent } from '@components/tables/access-groups-users-table/access-groups-users-table.component';

import { JsonAPISerializer } from '@src/app/core/_services/api/serializer-service';
import { mockResponse, mockValidResponse } from '@src/app/testing/mock-response';
import { wait } from '@src/app/testing/wait';
import { EditGroupsComponent } from '@src/app/users/edit-groups/edit-groups.component';

const accessGroupResponse = (groupName: string): ResponseWrapper =>
  mockValidResponse(zAccessGroupResponse, {
    data: {
      id: 1,
      type: 'accessGroup',
      attributes: {
        groupName
      }
    }
  });

const mockAccessGroupResponse = accessGroupResponse('Test Group');

/**
 * Focused tests for the deserialization bug in EditGroupsComponent.loadSelectUsers().
 *
 * The bug: `loadSelectUsers()` fetches from SERV.USERS but validates
 * the response against `zAccessGroupListResponse` instead of `zUserListResponse`.
 *
 * We test the serializer directly to isolate the exact schema mismatch.
 */
describe('EditGroupsComponent deserialization', () => {
  let serializer: JsonAPISerializer;

  const userListBody = mockValidResponse(zUserListResponse, {
    data: [
      {
        id: 10,
        type: 'user',
        attributes: {
          name: 'alice',
          email: 'alice@example.com',
          isValid: true,
          isComputedPassword: false,
          lastLoginDate: 1752647000,
          registeredSince: 1744086300,
          sessionLifetime: 3600,
          globalPermissionGroupId: 2
        }
      },
      {
        id: 20,
        type: 'user',
        attributes: {
          name: 'bob',
          email: 'bob@example.com',
          isValid: true,
          isComputedPassword: false,
          lastLoginDate: 1752647100,
          registeredSince: 1744086400,
          sessionLifetime: 7200,
          globalPermissionGroupId: 1
        }
      }
    ]
  });

  beforeEach(() => {
    serializer = new JsonAPISerializer();
  });

  it('logs an error when user data is deserialized with zAccessGroupListResponse (the bug)', () => {
    // Validation against the wrong schema no longer throws — it reports the mismatch
    // via console.error (and an alert in dev mode) so the UI stays responsive even when
    // backend payloads drift from the expected shape.
    const consoleSpy = vi.spyOn(console, 'error').mockReturnValue(undefined);

    expect(() => {
      serializer.deserialize(userListBody, zAccessGroupListResponse);
    }).not.toThrow();

    expect(consoleSpy).toHaveBeenCalledWith('API response validation failed', expect.anything());
  });

  it('should correctly deserialize user data with zUserListResponse (the fix)', () => {
    // After the fix, the code should use zUserListResponse
    const users = serializer.deserialize(userListBody, zUserListResponse);

    expect(Array.isArray(users)).toBe(true);
    expect(users.length).toBe(2);
    expect(users[0].name).toBe('alice');
    expect(users[1].name).toBe('bob');
  });
});

describe('EditGroupsComponent', () => {
  let component: EditGroupsComponent;
  let fixture: ComponentFixture<EditGroupsComponent>;
  let mockGlobalService: MockedObject<GlobalService>;
  let mockAlertService: MockedObject<AlertService>;
  let mockUserTable: MockedObject<AccessGroupsUserTableComponent>;
  let mockAgentTable: MockedObject<AccessGroupsAgentsTableComponent>;

  beforeEach(async () => {
    mockGlobalService = {
      get: vi.fn().mockName('GlobalService.get'),
      getAll: vi.fn().mockName('GlobalService.getAll'),
      update: vi.fn().mockName('GlobalService.update'),
      delete: vi.fn().mockName('GlobalService.delete'),
      postRelationships: vi.fn().mockName('GlobalService.postRelationships')
    } as MockedObject<GlobalService>;
    mockAlertService = {
      showSuccessMessage: vi.fn().mockName('AlertService.showSuccessMessage'),
      showErrorMessage: vi.fn().mockName('AlertService.showErrorMessage')
    } as MockedObject<AlertService>;

    mockGlobalService.get.mockReturnValue(of(mockAccessGroupResponse));
    mockGlobalService.getAll.mockReturnValue(of(mockResponse()));

    await TestBed.configureTestingModule({
      declarations: [EditGroupsComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: GlobalService, useValue: mockGlobalService },
        { provide: AlertService, useValue: mockAlertService },
        {
          provide: Router,
          useValue: {
            navigate: vi.fn().mockName('Router.navigate')
          }
        },
        { provide: ActivatedRoute, useValue: { params: of({ id: '1' }) } },
        {
          provide: ConfirmDialogService,
          useValue: {
            confirmDeletion: vi.fn().mockName('ConfirmDialogService.confirmDeletion')
          }
        },
        { provide: AccessGroupRoleService, useValue: {} },
        {
          provide: AutoTitleService,
          useValue: {
            set: vi.fn().mockName('AutoTitleService.set')
          }
        }
      ]
    })
      .overrideComponent(EditGroupsComponent, { set: { template: '' } })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditGroupsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    mockUserTable = {
      reload: vi.fn().mockName('AccessGroupsUserTableComponent.reload')
    } as MockedObject<AccessGroupsUserTableComponent>;
    mockAgentTable = {
      reload: vi.fn().mockName('AccessGroupsAgentsTableComponent.reload')
    } as MockedObject<AccessGroupsAgentsTableComponent>;
    component.userTable = mockUserTable;
    component.agentTable = mockAgentTable;
  });

  describe('saving', () => {
    it('should rename the group and show the reloaded group on the page instead of navigating', async () => {
      await wait();

      mockGlobalService.update.mockReturnValue(of({}));
      mockGlobalService.get.mockReturnValue(of(accessGroupResponse('Renamed Group')));
      component.updateForm.patchValue({ groupName: 'Renamed Group' });
      component.onSubmit();
      await wait();

      expect(mockGlobalService.update).toHaveBeenCalledWith(SERV.ACCESS_GROUPS, 1, { groupName: 'Renamed Group' });
      expect(mockAlertService.showSuccessMessage).toHaveBeenCalledWith('Access Group saved');
      expect(mockGlobalService.get).toHaveBeenCalledTimes(2);
      expect(component.editName).toBe('Renamed Group');
      expect(component.updateForm.value.groupName).toBe('Renamed Group');
      expect(component.isUpdatingLoading).toBe(false);
      expect(TestBed.inject(Router).navigate).not.toHaveBeenCalled();
    });

    it('should keep the saved name in the form when the reload after saving fails', async () => {
      await wait();

      vi.spyOn(console, 'error').mockReturnValue(undefined);
      mockGlobalService.update.mockReturnValue(of({}));
      mockGlobalService.get.mockReturnValue(throwError(() => ({ status: 500 })));
      component.updateForm.patchValue({ groupName: 'Renamed Group' });
      component.onSubmit();
      await wait();

      expect(component.updateForm.value.groupName).toBe('Renamed Group');
      expect(component.isUpdatingLoading).toBe(false);
    });

    it('should stop the save spinner when saving fails', async () => {
      await wait();

      mockGlobalService.update.mockReturnValue(throwError(() => ({ status: 500 })));
      component.updateForm.patchValue({ groupName: 'Renamed Group' });
      component.onSubmit();

      expect(component.isUpdatingLoading).toBe(false);
      expect(mockGlobalService.get).toHaveBeenCalledOnce();
    });
  });

  describe('adding members', () => {
    it('should reload the user table after successfully adding users', async () => {
      mockGlobalService.postRelationships.mockReturnValue(of({}));
      component.addUsersForm.patchValue({ userIds: [1, 2] });

      await component.onAddUsers();

      expect(mockUserTable.reload).toHaveBeenCalled();
    });

    it('should reload the agent table after successfully adding agents', async () => {
      mockGlobalService.postRelationships.mockReturnValue(of({}));
      component.addAgentsForm.patchValue({ agentIds: [3] });

      await component.onAddAgents();

      expect(mockAgentTable.reload).toHaveBeenCalled();
    });
  });

  describe('removing members', () => {
    it('should refresh when users are removed from the table', () => {
      vi.spyOn(component, 'refresh').mockReturnValue(undefined);

      component.onUsersRemoved();

      expect(component.refresh).toHaveBeenCalled();
    });

    it('should refresh when agents are removed from the table', () => {
      vi.spyOn(component, 'refresh').mockReturnValue(undefined);

      component.onAgentsRemoved();

      expect(component.refresh).toHaveBeenCalled();
    });
  });

  describe('postRelationships payload', () => {
    it('should post the selected user IDs to the correct relationship endpoint', async () => {
      mockGlobalService.postRelationships.mockReturnValue(of({}));
      component.addUsersForm.patchValue({ userIds: [10, 20] });

      await component.onAddUsers();

      expect(mockGlobalService.postRelationships).toHaveBeenCalledWith(
        SERV.ACCESS_GROUPS,
        component.editedAccessGroupIndex,
        RelationshipType.USERMEMBERS,
        {
          data: [
            { type: RelationshipType.USERMEMBERS, id: 10 },
            { type: RelationshipType.USERMEMBERS, id: 20 }
          ]
        }
      );
    });

    it('should post the selected agent IDs to the correct relationship endpoint', async () => {
      mockGlobalService.postRelationships.mockReturnValue(of({}));
      component.addAgentsForm.patchValue({ agentIds: [5] });

      await component.onAddAgents();

      expect(mockGlobalService.postRelationships).toHaveBeenCalledWith(
        SERV.ACCESS_GROUPS,
        component.editedAccessGroupIndex,
        RelationshipType.AGENTMEMBER,
        {
          data: [{ type: RelationshipType.AGENTMEMBER, id: 5 }]
        }
      );
    });
  });

  it('excludes current members from the selectable user and agent options', async () => {
    await wait();
    component.accessGroup.userMembers = [{ id: 17 } as JUser];
    component.accessGroup.agentMembers = [{ id: 21 } as JAgent];
    mockGlobalService.getAll.mockClear();
    mockGlobalService.getAll
      .mockReturnValueOnce(
        of(
          mockValidResponse(zUserListResponse, {
            data: [{ id: 29, type: 'user', attributes: { name: 'Ada' } }]
          })
        )
      )
      .mockReturnValueOnce(
        of(
          mockValidResponse(zAgentListResponse, {
            data: [
              {
                id: 32,
                type: 'agent',
                attributes: {
                  agentName: 'Worker',
                  uid: 'worker-32',
                  os: 0,
                  devices: 'GPU',
                  cmdPars: '',
                  ignoreErrors: 0,
                  isActive: true,
                  isTrusted: true,
                  token: 'test-token',
                  lastAct: 'idle',
                  lastTime: 1704067200,
                  lastIp: '192.0.2.1',
                  userId: null,
                  cpuOnly: false,
                  clientSignature: 'generic'
                }
              }
            ]
          })
        )
      );

    await component.loadSelectUsers();
    await component.loadSelectAgents();

    expect(mockGlobalService.getAll).toHaveBeenNthCalledWith(
      1,
      SERV.USERS,
      expect.objectContaining({
        filter: [{ field: 'id', operator: FilterType.NOTIN, value: [17] }]
      })
    );
    expect(mockGlobalService.getAll).toHaveBeenNthCalledWith(
      2,
      SERV.AGENTS,
      expect.objectContaining({
        filter: [{ field: 'id', operator: FilterType.NOTIN, value: [21] }]
      })
    );
    expect(component.selectUsers).toStrictEqual([{ id: 29, name: 'Ada' }]);
    expect(component.selectAgents).toStrictEqual([{ id: 32, name: 'Worker' }]);
  });
});
