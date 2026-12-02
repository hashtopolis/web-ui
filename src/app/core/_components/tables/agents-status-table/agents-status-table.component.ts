import { SchedulerLike, asyncScheduler, catchError, forkJoin, interval, map } from 'rxjs';

import { AfterViewInit, ChangeDetectionStrategy, Component, NgZone, OnDestroy, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { SafeHtml } from '@angular/platform-browser';

import { AgentMenuService } from '@services/context-menu/agents/agent-menu.service';

import { AgentsDataSource } from '@datasources/agents.datasource';

import { ActionMenuEvent } from '@src/app/core/_components/menus/action-menu/action-menu.model';
import { BulkActionMenuAction } from '@src/app/core/_components/menus/bulk-action-menu/bulk-action-menu.constants';
import { RowActionMenuAction } from '@src/app/core/_components/menus/row-action-menu/row-action-menu.constants';
import {
  AgentsStatusTableCol,
  AgentsStatusTableColumnLabel,
  orderAgentStatusColumns
} from '@src/app/core/_components/tables/agents-status-table/agents-status-table.constants';
import { BaseTableComponent } from '@src/app/core/_components/tables/base-table/base-table.component';
import {
  HTTableColumn,
  HTTableIcon,
  HTTableRouterLink
} from '@src/app/core/_components/tables/ht-table/ht-table.models';
import { TableDialogComponent } from '@src/app/core/_components/tables/table-dialog/table-dialog.component';
import { DialogData } from '@src/app/core/_components/tables/table-dialog/table-dialog.model';
import { ASC } from '@src/app/core/_constants/agentsc.config';
import { AgentConnectivityObservation, JAgent } from '@src/app/core/_models/agent.model';
import { FilterType } from '@src/app/core/_models/request-params.model';
import { SERV } from '@src/app/core/_services/main.config';
import { AgentTemperatureInformationDialogComponent } from '@src/app/shared/dialog/agent-temperature-information-dialog/agent-temperature-information-dialog.component';
import { formatUnixTimestamp } from '@src/app/shared/utils/datetime';
import { convertCrackingSpeed } from '@src/app/shared/utils/util';

/**
 * How a series of agent stat samples is reduced to a single displayed value.
 */
export const STATCALCULATION = {
  AVG_VALUE: 1,
  MAX_VALUE: 2
} as const;
export type STATCALCULATION = (typeof STATCALCULATION)[keyof typeof STATCALCULATION];

@Component({
  selector: 'app-agents-status-table',
  templateUrl: './agents-status-table.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AgentsStatusTableComponent extends BaseTableComponent implements OnInit, OnDestroy, AfterViewInit {
  tableColumns: HTTableColumn[] = [];
  dataSource: AgentsDataSource;
  selectedFilterColumn: HTTableColumn;
  readonly orderSelectedColumns = orderAgentStatusColumns;

  // One tick for all Connectivity cells. Run the recurring timer outside the
  // Angular zone so it does not prevent application stability. Signal consumers
  // still schedule change detection, without another API request.
  private readonly connectivityClock = inject(NgZone).runOutsideAngular(() =>
    toSignal(interval(1000, this.connectivityScheduler()).pipe(map(() => performance.now())), {
      initialValue: performance.now()
    })
  );

  protected connectivityScheduler(): SchedulerLike {
    return asyncScheduler;
  }

  get connectivityObservationAge(): number | undefined {
    const observation = this.dataSource.lastConnectivityObservation;
    return observation ? this.observationAge(observation) : undefined;
  }

  get connectivityObservationExpired(): boolean {
    const age = this.connectivityObservationAge;
    return age !== undefined && age > this.uiSettings.getSetting('agentOnlineThreshold');
  }

  private observationAge(observation: AgentConnectivityObservation, asOf = this.connectivityClock()): number {
    return Math.ceil((Math.max(asOf, observation.receivedAt) - observation.requestedAt) / 1000);
  }

  ngOnInit(): void {
    this.setColumnLabels(AgentsStatusTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new AgentsDataSource(this.injector);
    this.dataSource.setColumns(this.tableColumns);
    this.dataSource.setAgentStatsRequired(true);
    this.dataSource.setConnectivityRequired(true);
    this.contextMenuService = new AgentMenuService(this.permissionService).addContextMenu();
    this.setupFilterErrorSubscription(this.dataSource);
  }

  ngAfterViewInit(): void {
    // Wait until paginator is defined
    this.dataSource.loadAll();
    if (this.dataSource.autoRefreshService.refreshPage) {
      this.dataSource.startAutoRefresh();
    }
  }

  ngOnDestroy(): void {
    this.dataSource.stopAutoRefresh();
  }

  filter(input: string) {
    const selectedColumn = this.selectedFilterColumn;
    if (input && input.length > 0) {
      this.dataSource.loadAll({
        value: input,
        field: selectedColumn.dataKey ?? '',
        operator: FilterType.ICONTAINS,
        parent: selectedColumn.parent
      });
      return;
    } else {
      this.dataSource.loadAll(); // Reload all data if input is empty
    }
  }
  handleBackendSqlFilter(event: string) {
    if (event && event.trim().length > 0) {
      this.filter(event);
    } else {
      // Clear the filter when search box is cleared
      this.dataSource.clearFilter();
    }
  }
  getColumns(): HTTableColumn[] {
    return [
      {
        id: AgentsStatusTableCol.ID,
        dataKey: 'id',
        isSortable: true,
        isSearchable: true,
        export: async (agent: JAgent) => agent.id + ''
      },
      {
        id: AgentsStatusTableCol.NAME,
        dataKey: 'agentName',
        routerLink: (agent: JAgent) => this.renderAgentLink(agent),
        isSortable: true,
        isSearchable: true,
        export: async (agent: JAgent) => agent.agentName
      },
      {
        id: AgentsStatusTableCol.STATUS,
        dataKey: 'status',
        isSortable: false,
        icon: (agent: JAgent) => this.renderActiveAgentIcon(agent),
        export: async (agent: JAgent) => this.renderActiveAgent(agent)
      },
      {
        id: AgentsStatusTableCol.CONNECTIVITY,
        dataKey: 'connectivity',
        isSortable: false,
        render: (agent: JAgent) => this.renderConnectivity(agent),
        export: async (agent: JAgent) => this.connectivity(agent)
      },
      {
        id: AgentsStatusTableCol.AGENT_STATUS,
        dataKey: 'isActive',
        render: (agent: JAgent) => this.renderStatus(agent),
        export: async (agent: JAgent) => (agent.isActive ? 'Active' : 'Inactive'),
        isSortable: true
      },
      {
        id: AgentsStatusTableCol.WORKING_ON,
        dataKey: 'workingOn',
        render: (agent: JAgent) => this.renderWorkingOn(agent),
        isSortable: false,
        export: async (agent: JAgent) => this.exportWorkingOn(agent) + ''
      },
      {
        id: AgentsStatusTableCol.ASSIGNED,
        dataKey: 'taskName',
        isSortable: false,
        routerLink: (agent: JAgent) => this.renderTaskLink(agent),
        export: async (agent: JAgent) => agent.taskName ?? ''
      },
      {
        id: AgentsStatusTableCol.LAST_ACTIVITY,
        dataKey: 'lastTime',
        render: (agent: JAgent) => this.renderLastActivity(agent),
        isSortable: true,
        export: async (agent: JAgent) => formatUnixTimestamp(agent.lastTime, this.dateTimeFormat)
      },
      {
        id: AgentsStatusTableCol.GPU_UTILISATION,
        dataKey: 'averageGpuUtilisation',
        isSortable: false,
        render: (agent: JAgent) => {
          if (agent.isActive) {
            return this.getMaxOrAvgValue(agent, ASC.GPU_UTIL, STATCALCULATION.AVG_VALUE) + '%';
          } else {
            return 'No data';
          }
        },
        customCellColor: {
          value: (agent: JAgent) => this.getMaxOrAvgValue(agent, ASC.GPU_UTIL, STATCALCULATION.AVG_VALUE),
          treshold1: this.getUtil1(),
          treshold2: this.getUtil2(),
          type: ASC.GPU_UTIL,
          isActive: (agent: JAgent) => agent.isActive,
          lastTime: (agent: JAgent) => agent.lastTime
        }
      },
      {
        id: AgentsStatusTableCol.GPU_TEMPERATURE,
        dataKey: 'maxGpuTemperature',
        isSortable: false,
        render: (agent: JAgent) => {
          if (agent.isActive) {
            return this.getMaxOrAvgValue(agent, ASC.GPU_TEMP, STATCALCULATION.MAX_VALUE) + '°C';
          } else {
            return 'No data';
          }
        },
        customCellColor: {
          value: (agent: JAgent) => this.getMaxOrAvgValue(agent, ASC.GPU_TEMP, STATCALCULATION.MAX_VALUE),
          treshold1: this.getTemp1(),
          treshold2: this.getTemp2(),
          type: ASC.GPU_TEMP,
          isActive: (agent: JAgent) => agent.isActive,
          lastTime: (agent: JAgent) => agent.lastTime
        }
      },
      {
        id: AgentsStatusTableCol.CPU_UTILISATION,
        dataKey: 'averageCpuUtilisation',
        isSortable: false,
        render: (agent: JAgent) => {
          if (agent.isActive) {
            return this.getMaxOrAvgValue(agent, ASC.CPU_UTIL, STATCALCULATION.AVG_VALUE) + '%';
          } else {
            return 'No data';
          }
        },
        customCellColor: {
          value: (agent: JAgent) => this.getMaxOrAvgValue(agent, ASC.CPU_UTIL, STATCALCULATION.AVG_VALUE),
          treshold1: this.getUtil1(),
          treshold2: this.getUtil2(),
          type: ASC.CPU_UTIL,
          isActive: (agent: JAgent) => agent.isActive,
          lastTime: (agent: JAgent) => agent.lastTime
        }
      }
    ];
  }

  openDialog(data: DialogData<JAgent>) {
    const dialogRef = this.dialog.open(TableDialogComponent, {
      data: data,
      width: '450px'
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result && result.action) {
          switch (result.action) {
            case RowActionMenuAction.DELETE:
              this.rowActionDelete(result.data);
              break;
            case BulkActionMenuAction.ACTIVATE:
              this.bulkActionActivate(result.data, true);
              break;
            case BulkActionMenuAction.DEACTIVATE:
              this.bulkActionActivate(result.data, false);
              break;
            case BulkActionMenuAction.DELETE:
              this.bulkActionDelete(result.data);
              break;
          }
        }
      });
  }

  // --- Action functions ---

  exportActionClicked(event: ActionMenuEvent<JAgent[]>): void {
    const visibleColumnIds = this.table.displayedColumns.map(Number);
    const visibleColumns = visibleColumnIds.flatMap((id) => this.tableColumns.filter((col) => col.id === id));
    this.exportService.handleExportAction<JAgent>(
      event,
      visibleColumns,
      AgentsStatusTableColumnLabel,
      'hashtopolis-agents'
    );
  }

  rowActionClicked(event: ActionMenuEvent<JAgent>): void {
    switch (event.menuItem.action) {
      case RowActionMenuAction.EDIT:
        this.rowActionEdit(event.data);
        break;
      case RowActionMenuAction.ACTIVATE:
        this.bulkActionActivate([event.data], true);
        break;
      case RowActionMenuAction.DEACTIVATE:
        this.bulkActionActivate([event.data], false);
        break;

      case RowActionMenuAction.DELETE:
        this.openDialog({
          rows: [event.data],
          title: `Deleting '${event.data.agentName}' ...`,
          icon: 'warning',
          body: `Are you sure you want to delete '${event.data.agentName}'? Note that this action cannot be undone.`,
          warn: true,
          action: event.menuItem.action
        });
        break;
    }
  }

  bulkActionClicked(event: ActionMenuEvent<JAgent[]>): void {
    switch (event.menuItem.action) {
      case BulkActionMenuAction.ACTIVATE:
        this.openDialog({
          rows: event.data,
          title: `Activating ${event.data.length} agents ...`,
          icon: 'info',
          listAttribute: 'agentName',
          action: event.menuItem.action
        });
        break;
      case BulkActionMenuAction.DEACTIVATE:
        this.openDialog({
          rows: event.data,
          title: `Deactivating ${event.data.length} agents ...`,
          icon: 'info',
          listAttribute: 'agentName',
          action: event.menuItem.action
        });
        break;
      case BulkActionMenuAction.DELETE:
        this.openDialog({
          rows: event.data,
          title: `Deleting ${event.data.length} agents ...`,
          icon: 'warning',
          body: `Are you sure you want to delete the above agents? Note that this action cannot be undone.`,
          warn: true,
          listAttribute: 'agentName',
          action: event.menuItem.action
        });
        break;
    }
  }

  /**
   * @todo Implement error handling.
   */
  private bulkActionActivate(agents: JAgent[], isActive: boolean): void {
    const requests = agents.map((agent: JAgent) => {
      return this.gs.update(SERV.AGENTS, agent.id, { isActive: isActive });
    });

    const action = isActive ? 'activated' : 'deactivated';

    forkJoin(requests)
      .pipe(
        catchError((error) => {
          console.error('Error during activation:', error);
          return [];
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((results) => {
        this.alertService.showSuccessMessage(`Successfully ${action} ${results.length} agents!`);
        this.dataSource.reloadCurrentPage();
      });
  }

  /**
   * @todo Implement error handling.
   */
  private bulkActionDelete(agents: JAgent[]): void {
    this.gs
      .bulkDelete(SERV.AGENTS, agents)
      .pipe(
        catchError((error) => {
          console.error('Error during deletion: ', error);
          return [];
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.alertService.showSuccessMessage(`Successfully deleted agents!`);
        this.dataSource.reloadCurrentPage();
      });
  }

  /**
   * @todo Implement error handling.
   */
  private rowActionDelete(agent: JAgent[]): void {
    this.gs
      .delete(SERV.AGENTS, agent[0].id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.alertService.showSuccessMessage('Successfully deleted agent!');
        this.dataSource.reloadCurrentPage();
      });
  }

  private rowActionEdit(agent: JAgent): void {
    this.renderAgentLink(agent).subscribe((links: HTTableRouterLink[]) => {
      this.router.navigate(links[0].routerLink ?? []).then(() => {});
    });
  }

  /**
   * Render message, if agent is working on a task or in idle mode
   * @param agent - agent instance to check state for
   * @return message containing the current agent state
   * @private
   */
  private renderActiveAgent(agent: JAgent): string {
    return this.isRunningTask(agent) ? 'Running task' : 'Stopped task';
  }

  private renderActiveAgentIcon(agent: JAgent): HTTableIcon {
    return this.isRunningTask(agent)
      ? { name: 'radio_button_checked', cls: 'pulsing-progress', tooltip: 'Running task' }
      : { name: 'pause_circle', cls: 'text-inactive', tooltip: 'Stopped task' };
  }

  private isRunningTask(agent: JAgent): boolean {
    const isReportingProgress = agent.lastAct === 'sendProgress';
    const hasAssignedTask = !!agent.taskId;
    const hasRecentActivity = this.hasRecentActivity(agent.lastTime);

    return agent.isActive && hasAssignedTask && isReportingProgress && hasRecentActivity;
  }

  // Determine if the last server interaction is recent enough to consider the agent online.
  private hasRecentActivity(lastTime: number): boolean {
    if (!lastTime) {
      return false;
    }

    const nowInSeconds = Math.floor(Date.now() / 1000);
    const elapsedSeconds = Math.max(0, nowInSeconds - lastTime);
    const configuredTimeout = this.uiService.getUISettings()?.agenttimeout ?? 0;
    const timeoutSeconds = configuredTimeout > 0 ? configuredTimeout : 120;

    return elapsedSeconds <= timeoutSeconds;
  }

  /** Classify the last server observation; ageing client data is not evidence of disconnection. */
  private connectivity(agent: JAgent): 'Online' | 'Offline' | 'Unknown' {
    const observation = agent.connectivityObservation;
    if (
      !observation ||
      !Number.isSafeInteger(observation.serverTime) ||
      observation.serverTime <= 0 ||
      !Number.isSafeInteger(agent.lastTime) ||
      agent.lastTime < 0 ||
      agent.lastTime > observation.serverTime ||
      !Number.isFinite(observation.requestedAt) ||
      !Number.isFinite(observation.receivedAt) ||
      observation.receivedAt < observation.requestedAt
    ) {
      return 'Unknown';
    }
    const threshold = this.uiSettings.getSetting('agentOnlineThreshold');
    // The server time is a lower bound at the start of the collection query.
    // The full client request duration bounds how much older the contact could
    // have been when the row was read, even before the next UI clock tick.
    const age = this.observationAge(observation, performance.now());
    if (age > threshold) return 'Unknown';
    const contactAge = observation.serverTime - agent.lastTime;
    if (agent.lastTime === 0 || contactAge > threshold) return 'Offline';
    return contactAge + age <= threshold ? 'Online' : 'Unknown';
  }

  private renderConnectivity(agent: JAgent): SafeHtml {
    // Schedule a repaint on each tick, but classify at the time of this render or export.
    this.connectivityClock();
    const status = this.connectivity(agent);
    const style = status === 'Online' ? 'pill-active' : status === 'Offline' ? 'pill-inactive' : 'pill-new';
    return this.sanitize(`<span class="pill ${style}">${status}</span>`);
  }

  /**
   * Render agent status - active or inactive
   * @param agent - agent instance to check state for
   * @return html code containing current state and an icon for the state
   * @private
   */
  private renderStatus(agent: JAgent): SafeHtml {
    let html: string;
    if (agent.isActive) {
      html = '<span class="pill pill-active">Active</span>';
    } else {
      html = '<span class="pill pill-inactive">Inactive</span>';
    }
    return this.sanitize(html);
  }

  /**
   * Render agent information conecnrning the task, agent is working on at the moment
   * @param agent - agent instance to check working state for
   * @return html code containing task information, if agent is processing a task
   * @private
   */
  private renderWorkingOn(agent: JAgent): SafeHtml {
    let html = '';
    if (agent.chunks && agent.chunks.length > 0) {
      const chunk = agent.chunks[0];
      const agentSpeed = convertCrackingSpeed(chunk.speed);

      html = `
        <div>
        <div>Task: <a href="/#/tasks/show-tasks/${agent.taskId}/edit">${agent.taskName}</a></div>
        <div>at ${agentSpeed},<br></div>
        <div>working on chunk <a href="/#//tasks/chunks/${chunk.id}/view">${chunk.id}</a></div>
        </div>
      `;
    }

    return this.sanitize(html);
  }

  /**
   * Export working on information
   * @param agent - agent instance to check state for
   * @return html code containing task information, if agent is processing a task
   * @private
   */
  private exportWorkingOn(agent: JAgent): SafeHtml {
    if (agent.chunks && agent.chunks.length > 0) {
      const chunk = agent.chunks[0];
      return `Task: ${agent.taskName} at ${chunk.speed} H/s, working on chunk ${chunk.id}`;
    } else {
      return '-';
    }
  }

  /**
   * Render information abaout task's last activity
   * @return html code containing task information, if agent is processing a task
   * @return html code containing information abaout tasks last activity
   * @private
   */
  private renderLastActivity(agent: JAgent): SafeHtml {
    const formattedDate = formatUnixTimestamp(agent.lastTime, this.dateTimeFormat);
    const action = `Action: ${agent.lastAct}<br>`;
    const time = `Time: ${formattedDate}<br>`;
    /*     const ip = agent.lastIp ? `<div>IP: ${agent.lastIp}</div>` : ''; */
    /*     const data = `${action}${time}${ip}`; */
    const data = `${action}${time}`;
    return this.sanitize(data);
  }
  private getMaxOrAvgValue(agent: JAgent, statType: ASC, avgOrMax: STATCALCULATION) {
    const stat = (agent.agentStats ?? []).filter((u) => u.statType == statType);
    if (stat && stat.length > 0) {
      switch (avgOrMax) {
        case STATCALCULATION.AVG_VALUE:
          return Math.round(stat.map((element) => element.value[0]).reduce((a, b) => a + b) / stat.length);
        case STATCALCULATION.MAX_VALUE:
          return Math.round(stat.map((element) => element.value[0]).reduce((a, b) => Math.max(a, b)));
      }
    }
    return 0;
  }
  // Modal Agent Utilisation and OffCanvas menu

  getTemp1(): number {
    return this.uiService.getUISettings()?.agentTempThreshold1 ?? 0;
  }

  getTemp2(): number {
    return this.uiService.getUISettings()?.agentTempThreshold2 ?? 0;
  }

  getUtil1(): number {
    return this.uiService.getUISettings()?.agentUtilThreshold1 ?? 0;
  }

  getUtil2(): number {
    return this.uiService.getUISettings()?.agentUtilThreshold2 ?? 0;
  }

  /**
   * Opens modal containing agent stat legend.
   */
  openStatDialog(): void {
    const dialogRef = this.dialog.open(AgentTemperatureInformationDialogComponent, {
      data: {
        agentData: [
          {
            tabName: 'GPU Utilisation',
            icon: 'devices',
            threshold1: this.getUtil1(),
            threshold2: this.getUtil2(),
            unitLabel: '%',
            statusLabel: 'GPU Utilisation'
          },
          {
            tabName: ' GPU Temperature',
            icon: 'device_thermostat',
            threshold1: this.getTemp1(),
            threshold2: this.getTemp2(),
            unitLabel: '°',
            statusLabel: ' GPU Temperature'
          },
          {
            tabName: 'CPU Utilisation',
            icon: 'computer',
            threshold1: this.getUtil1(),
            threshold2: this.getUtil2(),
            unitLabel: '%',
            statusLabel: 'CPU Utilisation'
          }
        ]
      }
    });
    dialogRef?.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }
}
