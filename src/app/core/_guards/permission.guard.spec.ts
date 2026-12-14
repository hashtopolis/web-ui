import { Observable, firstValueFrom } from 'rxjs';

import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { AgentRoleService } from '@services/roles/agents/agent-role.service';
import { AlertService } from '@services/shared/alert.service';

import { CheckRole, PermissionGuard } from '@src/app/core/_guards/permission.guard';

describe('PermissionGuard.humanizeRoleName', () => {
  let guard: PermissionGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PermissionGuard,
        {
          provide: AgentRoleService,
          useValue: { scopeName: 'Agent', hasRole: vi.fn().mockName('AgentRoleService.hasRole') }
        },
        { provide: AlertService, useValue: { showErrorMessage: vi.fn().mockName('showErrorMessage') } }
      ]
    });
    guard = TestBed.inject(PermissionGuard);
  });

  it('does not add an extra "s" when the scope name already ends in "s"', () => {
    const humanize = (
      guard as unknown as {
        humanizeRoleName: (d: string, r: string) => string;
      }
    ).humanizeRoleName.bind(guard);
    expect(humanize('HashTypes', 'read')).toBe('read HashTypes');
    expect(humanize('Tasks', 'read')).toBe('read Tasks');
    expect(humanize('Settings', 'read')).toBe('read Settings');
    expect(humanize('Notifications', 'read')).toBe('read Notifications');
    expect(humanize('PreconfiguredTasks', 'read')).toBe('read PreconfiguredTasks');
    expect(humanize('Supertasks', 'read')).toBe('read Supertasks');
  });

  it('adds "s" when the scope name is singular', () => {
    const humanize = (
      guard as unknown as {
        humanizeRoleName: (d: string, r: string) => string;
      }
    ).humanizeRoleName.bind(guard);
    expect(humanize('Agent', 'read')).toBe('read Agents');
    expect(humanize('Log', 'read')).toBe('read Logs');
  });

  it.each([
    [true, true],
    [false, false]
  ])('returns %s when checking the configured agent role', async (allowed, expected) => {
    const roles = TestBed.inject(AgentRoleService);
    const hasRole = vi.mocked(roles.hasRole).mockReturnValue(allowed);
    const route = new ActivatedRouteSnapshot();
    route.data = { roleName: 'readStat', roleServiceClass: AgentRoleService };

    const result = TestBed.runInInjectionContext(() => CheckRole(route, {} as RouterStateSnapshot));
    await expect(firstValueFrom(result as Observable<boolean>)).resolves.toBe(expected);

    expect(hasRole).toHaveBeenCalledExactlyOnceWith('readStat');
    const alert = TestBed.inject(AlertService).showErrorMessage;
    if (allowed) {
      expect(alert).not.toHaveBeenCalled();
    } else {
      expect(alert).toHaveBeenCalledExactlyOnceWith(
        'Access denied: You do not have the required role "read stat Agents".'
      );
    }
  });

  it('rejects a route without permission metadata', async () => {
    const route = new ActivatedRouteSnapshot();
    route.data = {};
    const error = vi.spyOn(console, 'error').mockReturnValue(undefined);

    await expect(firstValueFrom(guard.canActivate(route))).resolves.toBe(false);
    expect(error).toHaveBeenCalledExactlyOnceWith(
      'PermissionGuard: Missing roleName or roleServiceClass in route data'
    );
  });
});
