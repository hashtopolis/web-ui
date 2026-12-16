/**
 * Contains data source for agents resource
 * @module
 */
import { HTTP_SKIP_CACHE_HEADER_CONFIG, HTTP_SKIP_ERROR_HEADER_CONFIG } from '@constants/http.config';
import { zAgentAssignmentListResponse, zAgentListResponse, zUserListResponse } from '@generated/api/zod';
import { EMPTY, catchError, finalize, lastValueFrom } from 'rxjs';

import { HttpHeaders } from '@angular/common/http';

import { JAgentAssignmentWith } from '@models/agent-assignment.model';
import { AgentConnectivityObservation, JAgent } from '@models/agent.model';
import { Filter, FilterType } from '@models/request-params.model';
import { ResponseWrapper } from '@models/response.model';
import { JUser } from '@models/user.model';

import { SERV } from '@services/main.config';
import { RequestParamBuilder } from '@services/params/builder-implementation.service';

import { BaseDataSource } from '@datasources/base.datasource';

export class AgentsDataSource extends BaseDataSource<JAgent> {
  private _taskId = 0;
  private _currentFilter: Filter | null = null;
  private agentStatsRequired: boolean = false;
  private connectivityRequired = false;
  private loadSequence = 0;
  /** Undefined before the first response; null when the server does not supply a valid timestamp. */
  lastConnectivityObservation: AgentConnectivityObservation | null | undefined;

  setTaskId(taskId: number): void {
    this._taskId = taskId;
  }

  /**
   * Enable or disabke the retrieval of agentStat relations
   * @param agentStatsRequired
   */
  setAgentStatsRequired(agentStatsRequired: boolean): void {
    this.agentStatsRequired = agentStatsRequired;
  }

  setConnectivityRequired(required: boolean): void {
    this.connectivityRequired = required;
  }

  protected override canAutoRefresh(): boolean {
    return !this.connectivityRequired || !this.loadingSubject.getValue();
  }

  loadAll(query?: Filter): void {
    this.loading = true;
    // Store the current filter if provided
    if (query) {
      this._currentFilter = query;
    }

    // Use stored filter if no new filter is provided
    const activeFilter = query || this._currentFilter;

    const baseAgentParams = new RequestParamBuilder()
      .addInitial(this)
      .addInclude('accessGroups')
      .addInclude('tasks')
      .addInclude('assignments')
      .addInclude('user');
    const agentParams = this.agentStatsRequired ? baseAgentParams.addInclude('agentStats') : baseAgentParams;

    this.applyFilterWithPaginationReset(agentParams, activeFilter, query);

    const connectivityRequired = this.connectivityRequired;
    if (connectivityRequired) this.rememberRequestedPage();
    const params = agentParams.create();
    const requestedAt = performance.now();
    const sequence = ++this.loadSequence;
    const httpOptions = {
      headers: new HttpHeaders({
        ...HTTP_SKIP_ERROR_HEADER_CONFIG,
        ...(connectivityRequired ? { ...HTTP_SKIP_CACHE_HEADER_CONFIG, 'Cache-Control': 'no-cache' } : {})
      })
    };

    this.service
      .getAll(SERV.AGENTS, params, httpOptions)
      .pipe(
        catchError((error) => {
          if (!connectivityRequired || sequence === this.loadSequence) this.handleFilterError(error);
          return EMPTY;
        }),
        finalize(() => {
          if (!connectivityRequired || sequence === this.loadSequence) {
            this.loading = false;
          }
        })
      )
      .subscribe(async (response: ResponseWrapper) => {
        if (connectivityRequired && sequence !== this.loadSequence) return;
        const receivedAt = performance.now();
        const agents = this.serializer.deserialize(response, zAgentListResponse) as JAgent[];
        const serverTime = response.meta.serverTime;
        const observation =
          typeof serverTime === 'number' && Number.isSafeInteger(serverTime) && serverTime > 0
            ? { serverTime, requestedAt, receivedAt }
            : null;
        if (connectivityRequired) this.lastConnectivityObservation = observation;

        if (agents && agents.length > 0) {
          agents.forEach((agent: JAgent) => {
            if (connectivityRequired) {
              if (observation) {
                agent.connectivityObservation = observation;
              } else {
                delete agent.connectivityObservation;
              }
            }
            if (agent.tasks && agent.tasks.length > 0) {
              agent.taskId = agent.tasks[0].id;
              agent.task = agent.tasks[0];
              agent.taskName = agent.task.taskName;
            }
          });
        }

        const length = response.meta.page.total_elements;
        const nextLink = response.links.next;
        const prevLink = response.links.prev;
        const after = nextLink ? new URL(nextLink).searchParams.get('page[after]') : null;
        const before = prevLink ? new URL(prevLink).searchParams.get('page[before]') : null;

        this.setPaginationConfig(this.pageSize, length, after, before, this.index);
        // A selection made while a refresh was pending refers to the previous observation.
        if (connectivityRequired) this.clearSelection();
        this.setData(agents);
      });
  }

  loadAssignments(): void {
    this.loading = true;
    const noCacheOptions = {
      headers: new HttpHeaders(HTTP_SKIP_CACHE_HEADER_CONFIG)
    };
    const assignParams = new RequestParamBuilder()
      .addInclude('agent')
      .addInclude('task')
      .addFilter({ field: 'taskId', operator: FilterType.EQUAL, value: this._taskId })
      .addAggregate({
        field: 'assignment',
        values: ['cracked', 'currentSpeed', 'crackingTime', 'searched', 'currentChunkId'] as const
      })
      .create();

    this.service
      .getAll(SERV.AGENT_ASSIGN, assignParams, noCacheOptions)
      .pipe(
        catchError(() => EMPTY),
        finalize(() => (this.loading = false))
      )
      .subscribe(async (response: ResponseWrapper) => {
        const assignments = this.serializer.deserialize(
          response,
          zAgentAssignmentListResponse,
          assignParams
        ) as unknown as JAgentAssignmentWith<
          'cracked' | 'currentSpeed' | 'crackingTime' | 'searched' | 'currentChunkId'
        >[];
        if (assignments && assignments.length > 0) {
          const userIds: number[] = assignments
            .map((assignment) => assignment.agent?.userId)
            .filter((userId): userId is number => userId !== undefined && userId !== null);
          const users = await this.loadUserData(userIds);

          const agents: JAgent[] = [];
          assignments.forEach((assignment) => {
            if (!assignment.task || !assignment.agent) return;
            const task = assignment.task;
            const agent = assignment.agent;

            agent.task = task;
            agent.user = users.find((user) => user.id === agent.userId)!;
            agent.taskName = agent.task.taskName;
            agent.taskId = agent.task.id;
            agent.assignmentId = assignment.id;
            agent.benchmark = assignment.benchmark;
            agent.cracked = assignment.cracked;
            agent.currentSpeed = assignment.currentSpeed;
            agent.timeSpent = assignment.crackingTime;
            agent.searched = assignment.searched;
            agent.chunkId = assignment.currentChunkId ?? undefined;
            agents.push(agent);
          });

          const length = response.meta.page.total_elements;
          const nextLink = response.links.next;
          const prevLink = response.links.prev;
          const after = nextLink ? new URL(nextLink).searchParams.get('page[after]') : null;
          const before = prevLink ? new URL(prevLink).searchParams.get('page[before]') : null;

          this.setPaginationConfig(this.pageSize, length, after, before, this.index);
          this.setData(agents);
        } else {
          const agents: JAgent[] = [];
          this.setData(agents);
        }
      });
  }

  reload(): void {
    this.clearSelection();
    if (this._taskId) {
      this.loadAssignments();
    } else {
      this.loadAll();
    }
  }
  clearFilter(): void {
    this._currentFilter = null;
    this.setPaginationConfig(this.pageSize, undefined, undefined, undefined, 0);
    this.reload();
  }

  /**
   * Load user data from backend given an array of user IDs
   * @param userIds - array of user ids
   * @return promise containing an array of user objects matching the given IDs
   * @private
   */
  private async loadUserData(userIds: Array<number>): Promise<JUser[]> {
    let users: Array<JUser> = [];
    if (userIds.length > 0) {
      const userParams = new RequestParamBuilder().addFilter({
        field: 'id',
        operator: FilterType.IN,
        value: userIds
      });
      try {
        const response = await lastValueFrom(
          this.service.getAll(SERV.USERS, userParams.create()).pipe(
            catchError((error) => {
              this.handleFilterError(error);
              throw error;
            })
          )
        );
        users = this.serializer.deserialize(response, zUserListResponse);
      } catch {
        // Error already handled via handleFilterError
      }
    }
    return users;
  }
}
