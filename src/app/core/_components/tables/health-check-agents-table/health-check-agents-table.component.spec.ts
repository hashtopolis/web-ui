import { firstValueFrom } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseModel } from '@models/base.model';
import { JHealthCheckAgent } from '@models/health-check.model';

import { UiSettingsService } from '@services/shared/ui-settings.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { HealthCheckAgentsTableComponent } from '@components/tables/health-check-agents-table/health-check-agents-table.component';
import { HealthCheckAgentsTableColColumnLabel } from '@components/tables/health-check-agents-table/health-check-agents-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';
import { HTTableColumn } from '@components/tables/ht-table/ht-table.models';

import { HealthCheckAgentsDataSource } from '@datasources/health-check-agents.datasource';

import { ExportService } from '@src/app/core/_services/export/export.service';

class MockHealthCheckAgentsDataSource {
  loadAll() {}
  setColumns() {}
  setHealthCheckId() {}
  clearFilter() {}
  reload() {}
}

class TestHealthCheckAgentsTableComponent extends HealthCheckAgentsTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(HealthCheckAgentsTableColColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockHealthCheckAgentsDataSource() as unknown as HealthCheckAgentsDataSource;
  }
}

describe('HealthCheckAgentsTableComponent', () => {
  let component: TestHealthCheckAgentsTableComponent;
  let fixture: ComponentFixture<TestHealthCheckAgentsTableComponent>;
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
      declarations: [TestHealthCheckAgentsTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHealthCheckAgentsTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('table columns', () => {
    it('should expose exactly six columns', () => {
      const ids = component.tableColumns.map((c) => c.id);
      expect(ids.length).toBe(6);
    });
  });

  describe('exportActionClicked', () => {
    it('should delegate to exportService with the correct file name', () => {
      const items = [{ id: 1, agentName: 'A1' }] as unknown as JHealthCheckAgent[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHealthCheckAgent[]>;
      component.table.displayedColumns = ['0', '1', '2', '3', '4', '5'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
        HealthCheckAgentsTableColColumnLabel,
        'hashtopolis-health-checks-view'
      );
    });

    it('should pass only visible columns when displayedColumns is set', () => {
      component.table.displayedColumns = ['0', '1'];
      const items = [{ id: 1 }, { id: 2 }] as unknown as JHealthCheckAgent[];
      const event = { data: items, menuItem: { action: 'excel', label: '' } } as ActionMenuEvent<JHealthCheckAgent[]>;

      component.exportActionClicked(event);

      const expectedColumns = component.tableColumns.filter((col: HTTableColumn) => [0, 1].includes(col.id));
      expect(mockExportService.handleExportAction).toHaveBeenCalledWith(
        event,
        expectedColumns,
        HealthCheckAgentsTableColColumnLabel,
        'hashtopolis-health-checks-view'
      );
    });
  });
});

describe('HealthCheckAgentsTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<HealthCheckAgentsTableComponent>;
  let component: HealthCheckAgentsTableComponent;
  let loadAllMock: MockInstance<HealthCheckAgentsDataSource['loadAll']>;
  const row = {
    id: 17,
    type: 'health-check-agents',
    agentId: 19,
    agent: { agentName: 'Worker' },
    status: 0,
    start: 1704067200,
    numGpus: 2,
    errors: 3
  };
  const timestamp = '2024-01-01 01:00:00';

  beforeEach(() => {
    const loadAll = vi.spyOn(HealthCheckAgentsDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      declarations: [HealthCheckAgentsTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).overrideTemplate(HealthCheckAgentsTableComponent, '');
    vi.spyOn(TestBed.inject(UiSettingsService), 'getDateTimeFormat').mockReturnValue('yyyy-MM-dd HH:mm:ss');
    fixture = TestBed.createComponent(HealthCheckAgentsTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('healthCheckId', 23);
    fixture.detectChanges();
    loadAllMock = loadAll;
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
  it.each([
    ['id', '17'],
    ['agentName', 'Worker'],
    ['start', timestamp],
    ['numGpus', '2'],
    ['errors', '3']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([['start', timestamp]])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it('links the agentName column to the associated record', async () => {
    const links = await firstValueFrom(column('agentName').routerLink!(row));

    expect(links).toStrictEqual([{ routerLink: ['/agents', 'show-agents', 19, 'edit'], label: 'Worker' }]);
  });

  it('shows and exports a running status and matches searches for it', async () => {
    expect(column('status').render!(row)).toBe('Running');
    await expect(column('status').export!(row)).resolves.toBe('Running');

    const { agent: _agent, ...attributes } = row;
    const agent: JHealthCheckAgent = { ...attributes, healthCheckId: 23, status: 0, cracked: 4, end: 0, errors: '0' };
    expect(component.filter(agent, '0')).toBe(true);
    expect(component.filter(agent, 'unknown')).toBe(false);
  });
});
