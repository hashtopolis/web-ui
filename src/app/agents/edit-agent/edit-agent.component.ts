import { HttpStatus } from '@constants/http.config';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faApple, faLinux, faWindows } from '@fortawesome/free-brands-svg-icons';
import { zAgentResponse, zGetHelperGetBestTasksAgentResponse, zUserListResponse } from '@generated/api/zod';
import { Observable, catchError, lastValueFrom, map, of, switchMap } from 'rxjs';

import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { JAgentAssignment } from '@models/agent-assignment.model';
import { JAgentWith } from '@models/agent.model';
import { AccessGroupId, TaskId, UserId } from '@models/id.types';
import { ResponseWrapper } from '@models/response.model';
import { zIdRouteParams } from '@models/routes.schema';

import { JsonAPISerializer } from '@services/api/serializer-service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { RequestParamBuilder } from '@services/params/builder-implementation.service';
import { AgentRoleService } from '@services/roles/agents/agent-role.service';
import { AlertService } from '@services/shared/alert.service';
import { AutoTitleService } from '@services/shared/autotitle.service';

import {
  EditAgentForm,
  UpdateAssignmentForm,
  getEditAgentForm,
  getUpdateAssignmentForm
} from '@src/app/agents/edit-agent/edit-agent.form';
import { ASC, IgnoreErrors, IgnoreErrorsOptions } from '@src/app/core/_constants/agentsc.config';
import { AgentOS } from '@src/app/core/_constants/agentsc.config';
import {
  ACCESS_GROUP_FIELD_MAPPING,
  DEFAULT_FIELD_MAPPING,
  TASKS_FIELD_MAPPING
} from '@src/app/core/_constants/select.config';
import { SelectOption, transformSelectOptions } from '@src/app/shared/utils/forms';

/** Agent with the includes loaded for the edit view plus the requested crackingTime aggregate. */
type ShownAgent = JAgentWith<'agentStats' | 'accessGroups' | 'assignments' | 'crackingTime'>;

@Component({
  selector: 'app-edit-agent',
  templateUrl: './edit-agent.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class EditAgentComponent implements OnInit {
  /** Flag indicating whether data is still loading. */
  isLoading = true;

  /** Form group for main form and assign agent. */
  updateForm: FormGroup<EditAgentForm>;
  updateAssignForm: FormGroup<UpdateAssignmentForm>;

  /** On form update show a spinner loading */
  isUpdatingLoading = false;

  /** Select Options. */
  selectUsers: SelectOption<UserId>[] = [];
  selectIgnorerrors = IgnoreErrorsOptions;
  selectUserAgps: SelectOption<AccessGroupId>[] = [];

  /** Assign Tasks */
  assignTasks: SelectOption<TaskId>[] = [];
  assignNew = false;
  assignId: number | null = null;

  // Edit Index
  editedAgentIndex: number;
  showagent: ShownAgent;

  pageTitle = 'Agent';

  currentAssignment: JAgentAssignment | null = null;
  public ASC = ASC;
  protected readonly faLinux = faLinux;
  protected readonly faWindows = faWindows;
  protected readonly faApple = faApple;

  private destroyRef = inject(DestroyRef);
  private titleService = inject(AutoTitleService);
  private route = inject(ActivatedRoute);
  private alert = inject(AlertService);
  private gs = inject(GlobalService);
  private router = inject(Router);
  private serializer = inject(JsonAPISerializer);
  protected agentRoleService = inject(AgentRoleService);

  constructor() {
    this.onInitialize();
    this.buildEmptyForms();
    this.titleService.set(['Edit Agent']);
  }

  /**
   * Initializes the component by extracting and setting the agent ID.
   * If the id is missing or invalid, redirect to 404.
   */
  private onInitialize(): void {
    const routeParams = zIdRouteParams.safeParse(this.route.snapshot.params);
    this.editedAgentIndex = routeParams.success ? routeParams.data.id : NaN;

    if (!routeParams.success) {
      this.router.navigate(['/not-found']);
    }
  }

  /**
   * Lifecycle hook called after component initialization.
   */
  async ngOnInit(): Promise<void> {
    if (!this.editedAgentIndex || Number.isNaN(this.editedAgentIndex)) {
      return;
    }

    try {
      await this.load();
    } catch (error) {
      this.handleLoadError(error);
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Loads the agent and the select options and fills the forms. Used when the page opens and after saving, so both
   * show the same data; it returns once all of them are loaded.
   */
  private async load(): Promise<void> {
    await Promise.all([this.loadAgent(), this.loadSelectTasks(), this.loadSelectUsers()]);
    this.initForm();
  }

  /**
   * Centralized handler for 404 / 403 / other load errors.
   */
  private handleLoadError(error: unknown): void {
    const httpError = error as HttpErrorResponse;
    const status = httpError?.status;

    if (status === HttpStatus.NOT_FOUND) {
      this.router.navigate(['/not-found']);
    } else if (status === HttpStatus.FORBIDDEN) {
      this.router.navigate(['/forbidden']);
    } else {
      this.alert.showErrorMessage('Error loading agent details');
    }
  }

  /**
   * Builds the empty forms for editing an agent and updating its assignment to a task
   * @private
   */
  private buildEmptyForms(): void {
    this.updateForm = getEditAgentForm(!this.agentRoleService.hasRole('update'));
    this.updateAssignForm = getUpdateAssignmentForm(!this.agentRoleService.hasRole('updateAssignment'));
  }

  /**
   * Load agent including its agentStats and accessGroups from server to draw stat graphs
   * @private
   */
  private async loadAgent(): Promise<void> {
    const includes = ['agentStats', 'accessGroups'];

    if (this.agentRoleService.hasRole('readAssignment')) {
      includes.push('assignments');
    }

    const response = await lastValueFrom<ResponseWrapper>(
      this.gs.get(SERV.AGENTS, this.editedAgentIndex, {
        include: includes,
        aggregate: [{ field: 'agent', values: ['crackingTime'] }]
      })
    );

    const typingParams = new RequestParamBuilder()
      .addInclude('agentStats')
      .addInclude('accessGroups')
      .addInclude('assignments')
      .addAggregate({ field: 'agent', values: ['crackingTime'] as const })
      .create();
    const agent: ShownAgent = this.serializer.deserialize(response, zAgentResponse, typingParams);
    this.showagent = agent;
    this.selectUserAgps = transformSelectOptions(agent.accessGroups ?? [], ACCESS_GROUP_FIELD_MAPPING);

    if (this.agentRoleService.hasRole('readAssignment')) {
      if ((agent.assignments ?? []).length) {
        const firstAssignment = (agent.assignments ?? [])[0];
        this.assignNew = !!firstAssignment.taskId;
        this.assignId = firstAssignment.id;
        this.currentAssignment = firstAssignment;
      } else {
        this.currentAssignment = null;
        this.assignId = null;
        this.assignNew = false;
      }
    }
  }

  /**
   * Load assignable task for the select element (All tasks not yet completed and not running). If that fails, the
   * select keeps its options; the error interceptor already told the user.
   * @private
   */
  private async loadSelectTasks(): Promise<void> {
    if (!this.agentRoleService.hasRole('readAssignment')) {
      return;
    }

    try {
      const response = await lastValueFrom<ResponseWrapper>(
        this.gs.ghelper(SERV.HELPER, 'getBestTasksAgent', { agent: this.editedAgentIndex })
      );
      const tasks = this.serializer.deserialize(response, zGetHelperGetBestTasksAgentResponse);
      this.assignTasks = transformSelectOptions(tasks, TASKS_FIELD_MAPPING);
    } catch (error) {
      console.error('Error loading assignable tasks:', error);
    }
  }

  /**
   * Load all users for the select element. If that fails, the select keeps its options; the error interceptor
   * already told the user.
   * @private
   */
  private async loadSelectUsers(): Promise<void> {
    try {
      const response = await lastValueFrom<ResponseWrapper>(this.gs.getAll(SERV.USERS));
      this.selectUsers = transformSelectOptions(
        this.serializer.deserialize(response, zUserListResponse),
        DEFAULT_FIELD_MAPPING
      );
    } catch (error) {
      console.error('Error loading users:', error);
    }
  }

  /**
   * Initializes the forms with data retrieved from the server.
   * @private
   */
  private initForm(): void {
    if (!this.showagent) {
      return;
    }

    this.pageTitle = 'Agent ' + (this.showagent.agentName ?? '');

    this.updateForm.setValue({
      isActive: this.showagent.isActive,
      userId: this.showagent.userId ?? null,
      agentName: this.showagent.agentName,
      cpuOnly: this.showagent.cpuOnly,
      cmdPars: this.showagent.cmdPars,
      ignoreErrors: this.showagent.ignoreErrors ?? IgnoreErrors.NO,
      isTrusted: this.showagent.isTrusted
    });

    if (this.currentAssignment) {
      this.updateAssignForm.setValue({
        taskId: this.currentAssignment.taskId
      });
    } else {
      this.updateAssignForm.reset({
        taskId: null
      });
    }
  }

  /**
   * Handles the form submission for updating an agent: saves the agent, then a changed assignment, then reloads
   * the agent on this page.
   */
  onSubmit(): void {
    if (this.updateForm.invalid) {
      this.updateForm.markAllAsTouched();
      this.updateForm.updateValueAndValidity();
      return;
    }

    const assignmentSaved$ = this.saveAssignment();
    this.isUpdatingLoading = true;

    // Assign only after the agent is saved, so the server checks the assignment against the saved settings (e.g.
    // trust or access groups)
    this.gs
      .update(SERV.AGENTS, this.editedAgentIndex, this.updateForm.value)
      .pipe(
        switchMap(() => assignmentSaved$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (assignmentSaved) => {
          if (assignmentSaved) {
            this.alert.showSuccessMessage('Agent saved');
          } else {
            this.alert.showErrorMessage('Agent saved, but its assignment could not be changed');
          }

          void this.reload();
        },
        error: () => {
          this.isUpdatingLoading = false;
          this.alert.showErrorMessage('Error updating agent');
        }
      });
  }

  /**
   * Saves the assignment chosen in the form when it differs from the current one. Emits whether the assignment now
   * matches the form; a failed assignment does not fail the save, since the agent itself is saved by then.
   */
  private saveAssignment(): Observable<boolean> {
    if (!this.updateAssignForm.valid || this.updateAssignForm.value.taskId === this.currentAssignment?.taskId) {
      return of(true);
    }

    const request$ = this.assignmentRequest(this.updateAssignForm.value.taskId ?? null);

    if (!request$) {
      return of(true);
    }

    return request$.pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }

  /**
   * The request that assigns the agent to the given task, or removes its current assignment when no task is
   * given; undefined when there is nothing to remove.
   * @param taskId The task ID.
   */
  assignmentRequest(taskId: number | null): Observable<unknown> | undefined {
    if (taskId) {
      return this.gs.chelper(SERV.HELPER, 'assignAgent', { taskId, agentId: this.editedAgentIndex });
    }

    if (this.assignId) {
      return this.gs.delete(SERV.AGENT_ASSIGN, this.assignId);
    }

    return undefined;
  }

  /**
   * Reloads the page after saving, staying on it. The save button keeps its spinner until the saved state is shown.
   */
  private async reload(): Promise<void> {
    try {
      await this.load();
    } catch (error) {
      // The error interceptor already told the user; the page keeps showing the last loaded agent
      console.error('Error reloading agent:', error);
    } finally {
      this.isUpdatingLoading = false;
    }
  }

  // Render devices using count by device type, one entry per line.
  // Accepts either real newlines or HTML <br> as the incoming separator.
  renderDevices(devices: string): string {
    const deviceList = devices
      .replace(/<br\s*\/?>/gi, '\n')
      .split('\n')
      .map((d) => d.trim())
      .filter((d) => !!d);
    const deviceCountMap: Record<string, number> = {};

    deviceList.forEach((device) => {
      deviceCountMap[device] = (deviceCountMap[device] || 0) + 1;
    });

    return Object.keys(deviceCountMap)
      .map((device) => `${deviceCountMap[device]} x ${device}`)
      .join('\n');
  }

  getOsLabel(os: AgentOS): string {
    switch (os) {
      case AgentOS.LINUX:
        return 'Linux';
      case AgentOS.WINDOWS:
        return 'Windows';
      case AgentOS.MACOS:
        return 'MacOS';
      default:
        return 'Unknown';
    }
  }

  getOsMessage(os: AgentOS): string {
    return this.getOsLabel(os);
  }

  getOsFaIcon(os: AgentOS): IconDefinition | null {
    switch (os) {
      case AgentOS.LINUX:
        return this.faLinux;
      case AgentOS.WINDOWS:
        return this.faWindows;
      case AgentOS.MACOS:
        return this.faApple;
      default:
        return null;
    }
  }
}
