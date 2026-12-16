import { VirtualTimeScheduler, of } from 'rxjs';
import type { MockedObject } from 'vitest';

import { CommonModule } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseModel } from '@models/base.model';
import { TableConfig, uiConfigDefault } from '@models/config-ui.model';
import { uiConfigSchema } from '@models/config-ui.schema';

import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';
import { UiSettingsService } from '@services/shared/ui-settings.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableTypeDefaultComponent } from '@components/tables/ht-table/type/default/ht-table-type-default.component';

import { AgentsDataSource } from '@datasources/agents.datasource';

import { AgentsStatusTableComponent } from '@src/app/core/_components/tables/agents-status-table/agents-status-table.component';
import {
  AgentsStatusTableCol,
  AgentsStatusTableColumnLabel,
  orderAgentStatusColumns
} from '@src/app/core/_components/tables/agents-status-table/agents-status-table.constants';
import { JAgent } from '@src/app/core/_models/agent.model';
import { ExportService } from '@src/app/core/_services/export/export.service';
import { ExportUtil } from '@src/app/core/_services/export/export.util';
import { mockResponse } from '@src/app/testing/mock-response';

class MockAgentsDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
  startAutoRefresh() {}
  stopAutoRefresh() {}
  autoRefreshService = { refreshPage: false };
}

let connectivityScheduler: VirtualTimeScheduler;

class TestAgentsStatusTableComponent extends AgentsStatusTableComponent {
  protected override connectivityScheduler(): VirtualTimeScheduler {
    return connectivityScheduler;
  }

  override ngOnInit(): void {
    this.setColumnLabels(AgentsStatusTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockAgentsDataSource() as unknown as AgentsDataSource;
  }
}

describe('AgentsStatusTableComponent', () => {
  let component: TestAgentsStatusTableComponent;
  let fixture: ComponentFixture<TestAgentsStatusTableComponent>;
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
      declarations: [TestAgentsStatusTableComponent, HTTableTypeDefaultComponent],
      imports: [CommonModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    vi.useFakeTimers({ toFake: ['Date', 'performance'] });
    vi.setSystemTime(1760000000000);
    connectivityScheduler = new VirtualTimeScheduler(undefined, 0);
    fixture = TestBed.createComponent(TestAgentsStatusTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  async function advanceClock(ms: number): Promise<void> {
    await vi.advanceTimersByTimeAsync(ms);
    connectivityScheduler.maxFrames += ms;
    connectivityScheduler.flush();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('cancels the connectivity ticker when the table is destroyed', () => {
    expect(connectivityScheduler.actions).toHaveLength(1);
    fixture.destroy();
    expect(connectivityScheduler.actions).toHaveLength(0);
  });

  const now = 1760000000;
  function observedAgent(lastTime: number, overrides: Partial<JAgent> = {}, serverTime = now): JAgent {
    return {
      lastTime,
      connectivityObservation: { serverTime, requestedAt: performance.now(), receivedAt: performance.now() },
      ...overrides
    } as JAgent;
  }

  function connectivityColumn() {
    return component.getColumns().find((col) => col.id === AgentsStatusTableCol.CONNECTIVITY)!;
  }

  it('explains a missing backend timestamp even when the response contains no agents', () => {
    const notice = () => fixture.nativeElement.querySelector('[role="status"]');
    expect(notice()).toBeNull();
    component.dataSource.lastConnectivityObservation = null;
    fixture.detectChanges();
    expect(notice().textContent).toContain('Update the backend');
    expect(notice().textContent).toContain('meta.serverTime');
    component.dataSource.lastConnectivityObservation = observedAgent(now).connectivityObservation!;
    fixture.detectChanges();
    expect(notice()).toBeNull();
  });

  it('shows the age of the observation using the monotonic clock and indicates expiry', async () => {
    const ageText = () =>
      fixture.nativeElement.querySelector('[data-testid="connectivity-observation-age"]')?.textContent;
    component.dataSource.lastConnectivityObservation = observedAgent(now).connectivityObservation!;
    fixture.detectChanges();
    expect(ageText()).toContain('up to 0 s');
    vi.setSystemTime((now + 3600) * 1000);
    await advanceClock(121_000);
    fixture.detectChanges();
    expect(ageText()).toContain('up to 121 s');
    expect(ageText()).toContain('Observation expired');
    component.dataSource.lastConnectivityObservation = observedAgent(now + 121, {}, now + 121).connectivityObservation!;
    fixture.detectChanges();
    expect(ageText()).toContain('up to 0 s');
    expect(ageText()).not.toContain('Observation expired');
  });

  it('classifies the server observation independently of browser wall-clock skew and activation', async () => {
    vi.setSystemTime((now + 3600) * 1000);
    const column = connectivityColumn();
    expect(await column.export!(observedAgent(now, { isActive: false }))).toBe('Online');
    expect(await column.export!(observedAgent(now - 120))).toBe('Online');
    expect(await column.export!(observedAgent(now - 121))).toBe('Offline');
    expect(await column.export!(observedAgent(0))).toBe('Offline');
    vi.setSystemTime((now - 3600) * 1000);
    expect(await column.export!(observedAgent(now))).toBe('Online');
    expect(await column.export!(observedAgent(now - 121))).toBe('Offline');
  });

  it('does not turn a healthy but unrefreshed observation into Offline', async () => {
    const column = connectivityColumn();
    const row = observedAgent(now);
    const offline = observedAgent(now - 121);
    expect(await column.export!(row)).toBe('Online');
    expect(await column.export!(offline)).toBe('Offline');
    await advanceClock(120_000);
    expect(await column.export!(row)).toBe('Online');
    await advanceClock(1000);
    expect(await column.export!(row)).toBe('Unknown');
    expect(await column.export!(offline)).toBe('Unknown');
    expect(await column.export!(observedAgent(now + 121, {}, now + 121))).toBe('Online');
    expect(await column.export!(observedAgent(now, {}, now + 121))).toBe('Offline');
  });

  it('expires both a newly rendered badge and its CSV value between UI ticks', async () => {
    const row = observedAgent(now);
    await advanceClock(120_001);
    const column = connectivityColumn();
    const cell = TestBed.createComponent(HTTableTypeDefaultComponent);
    cell.componentRef.setInput('element', row);
    cell.componentRef.setInput('tableColumn', column);
    cell.detectChanges();
    expect((cell.nativeElement as HTMLElement).textContent?.trim()).toBe('Unknown');
    const rows = await new ExportUtil().toCsvRows([column], [row]);
    expect(rows).toStrictEqual([['Unknown']]);
  });

  it('reads the current page again after a successful activation on a middle page', () => {
    const source = new AgentsDataSource(fixture.debugElement.injector);
    component.dataSource = source;
    source.setConnectivityRequired(true);
    source.pageSize = 5;
    source.index = 1;
    source.pageAfter = 'page-two';
    const service = TestBed.inject(GlobalService);
    const read = vi.spyOn(service, 'getAll').mockReturnValue(
      of(
        mockResponse({
          links: { next: 'http://localhost/?page[after]=page-three', prev: 'http://localhost/?page[before]=page-one' },
          meta: { page: { total_elements: 15 }, serverTime: now }
        })
      )
    );
    vi.spyOn(source.serializer, 'deserialize').mockReturnValue([]);
    vi.spyOn(service, 'update').mockReturnValue(of(mockResponse()));
    vi.spyOn(TestBed.inject(AlertService), 'showSuccessMessage').mockImplementation(() => {});
    source.loadAll();
    component.rowActionClicked({ data: { id: 1 } as JAgent, menuItem: { action: 'activate', label: '' } });
    expect(read).toHaveBeenCalledTimes(2);
    expect(read.mock.lastCall![1]?.page).toStrictEqual(read.mock.calls[0]![1]?.page);
  });

  it('does not trust future timestamps, invalid contact values or an unavailable server clock', async () => {
    const column = connectivityColumn();
    for (const lastTime of [now + 3600, NaN, -1, Infinity]) {
      expect(await column.export!(observedAgent(lastTime))).toBe('Unknown');
    }
    expect(await column.export!({ lastTime: now } as JAgent)).toBe('Unknown');
  });

  it('does not assert Online or Offline when a delayed collection read may straddle the threshold', async () => {
    const row = observedAgent(now - 120);
    // The response can arrive between ticks of the shared UI clock.
    await advanceClock(500);
    Object.assign(row.connectivityObservation!, { receivedAt: performance.now() });
    expect(await connectivityColumn().export!(row)).toBe('Unknown');
  });

  it('exports Connectivity and Last Activity as separate Excel fields', async () => {
    const columns = component
      .getColumns()
      .filter((col) => [AgentsStatusTableCol.CONNECTIVITY, AgentsStatusTableCol.LAST_ACTIVITY].includes(col.id));
    const agent = observedAgent(now);
    const rows = await new ExportUtil().toExcelRows(columns, [agent]);
    expect(rows).toStrictEqual([{ connectivity: 'Online', lastTime: await columns[1]!.export!(agent) }]);
    expect(await new ExportUtil().toCsvRows(columns, [agent])).toStrictEqual([['Online', rows[0]!['lastTime']]]);
    await advanceClock(121_000);
    expect((await new ExportUtil().toExcelRows(columns, [agent]))[0]!['connectivity']).toBe('Unknown');
    expect((await new ExportUtil().toCsvRows(columns, [agent]))[0]![0]).toBe('Unknown');
  });

  it('uses the configured online threshold independently of the server task timeout', async () => {
    const setting = vi.spyOn(TestBed.inject(UiSettingsService), 'getSetting').mockReturnValue(30);
    try {
      const column = connectivityColumn();
      expect(await column.export!(observedAgent(now - 30))).toBe('Online');
      expect(await column.export!(observedAgent(now - 31))).toBe('Offline');
      setting.mockReturnValue(1);
      const agent = observedAgent(now - 5, { isActive: true, taskId: 123, lastAct: 'sendProgress' });
      const taskStatus = component.getColumns().find((col) => col.id === AgentsStatusTableCol.STATUS)!;
      expect(await column.export!(agent)).toBe('Offline');
      expect(await taskStatus.export!(agent)).toBe('Running task');
    } finally {
      setting.mockRestore();
    }
  });

  it('updates the actual OnPush cell and export to Unknown on expiry, and Offline only on a fresh observation', async () => {
    const setting = vi.spyOn(TestBed.inject(UiSettingsService), 'getSetting').mockReturnValue(1);
    const cell = TestBed.createComponent(HTTableTypeDefaultComponent);
    try {
      const column = connectivityColumn();
      const row = observedAgent(now);
      cell.componentRef.setInput('element', row);
      cell.componentRef.setInput('tableColumn', column);
      cell.autoDetectChanges();
      const displayed = () => (cell.nativeElement as HTMLElement).textContent?.trim();
      expect(displayed()).toBe('Online');
      expect(await column.export!(row)).toBe('Online');
      await advanceClock(1000);
      TestBed.inject(ApplicationRef).tick();
      expect(displayed()).toBe('Online');
      await advanceClock(1000);
      TestBed.inject(ApplicationRef).tick();
      expect(displayed()).toBe('Unknown');
      expect(await column.export!(row)).toBe('Unknown');
      cell.componentRef.setInput('element', observedAgent(now, {}, now + 2));
      TestBed.inject(ApplicationRef).tick();
      expect(displayed()).toBe('Offline');
      cell.componentRef.setInput('element', observedAgent(now + 2, {}, now + 2));
      TestBed.inject(ApplicationRef).tick();
      expect(displayed()).toBe('Online');
    } finally {
      cell.destroy();
      setting.mockRestore();
    }
  });

  describe('table columns', () => {
    it('should expose the correct number of columns', () => {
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
        component.table.displayedColumns.flatMap((id) => component.tableColumns.filter((col) => col.id === Number(id))),
        AgentsStatusTableColumnLabel,
        'hashtopolis-agents'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1 }, { id: 2 }] as JAgent[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JAgent[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        AgentsStatusTableColumnLabel,
        'hashtopolis-agents'
      );
    });
  });
});

it('preserves saved layouts and includes Connectivity in the default layout', () => {
  const fresh = uiConfigDefault.tableSettings['agentStatusTable'] as TableConfig;
  expect(fresh.columns).toContain(AgentsStatusTableCol.CONNECTIVITY);
  const legacyColumns = fresh.columns.filter((column) => column !== AgentsStatusTableCol.CONNECTIVITY);
  const stored = { ...fresh, columns: legacyColumns };
  const config = uiConfigSchema.parse({ tableSettings: { agentStatusTable: stored } });
  expect(config.tableSettings['agentStatusTable']).toStrictEqual(stored);
  const fromLegacyArray = uiConfigSchema.parse({ tableSettings: { agentStatusTable: legacyColumns } });
  expect(fromLegacyArray.tableSettings['agentStatusTable']).toStrictEqual(stored);
});

it('places newly enabled Connectivity beside Agent Status without reordering retained columns', () => {
  const { ID, NAME, AGENT_STATUS, STATUS, LAST_ACTIVITY, CONNECTIVITY } = AgentsStatusTableCol;
  expect(
    orderAgentStatusColumns(
      [ID, STATUS, NAME, AGENT_STATUS, LAST_ACTIVITY, CONNECTIVITY],
      [ID, NAME, AGENT_STATUS, STATUS, LAST_ACTIVITY]
    )
  ).toStrictEqual([ID, NAME, AGENT_STATUS, CONNECTIVITY, STATUS, LAST_ACTIVITY]);
  expect(orderAgentStatusColumns([ID, NAME, CONNECTIVITY], [ID, NAME])).toStrictEqual([ID, NAME, CONNECTIVITY]);
  expect(orderAgentStatusColumns([ID, NAME], [ID, NAME, CONNECTIVITY])).toStrictEqual([ID, NAME]);
});
