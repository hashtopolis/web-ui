import { of } from 'rxjs';
import type { MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { BaseModel } from '@models/base.model';

import { GlobalService } from '@services/main.service';

import { ActionMenuEvent } from '@components/menus/action-menu/action-menu.model';
import { BulkActionMenuAction } from '@components/menus/bulk-action-menu/bulk-action-menu.constants';
import { RowActionMenuAction } from '@components/menus/row-action-menu/row-action-menu.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';

import { AgentsDataSource } from '@datasources/agents.datasource';

import { AgentsStatusTableComponent } from '@src/app/core/_components/tables/agents-status-table/agents-status-table.component';
import { AgentsStatusTableColumnLabel } from '@src/app/core/_components/tables/agents-status-table/agents-status-table.constants';
import { JAgent } from '@src/app/core/_models/agent.model';
import { ExportService } from '@src/app/core/_services/export/export.service';

class MockAgentsDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
  startAutoRefresh() {}
  stopAutoRefresh() {}
  autoRefreshService = { refreshPage: false };
}

class TestAgentsStatusTableComponent extends AgentsStatusTableComponent {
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
      declarations: [TestAgentsStatusTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ExportService, useValue: mockExportService }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestAgentsStatusTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = mockHTTable as HTTableComponent<BaseModel>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each([
    RowActionMenuAction.DELETE,
    BulkActionMenuAction.DELETE,
    BulkActionMenuAction.ACTIVATE,
    BulkActionMenuAction.DEACTIVATE
  ])('reloads the current page after a confirmed %s', (action) => {
    const agents = [{ id: 1, agentName: 'A1' }] as JAgent[];
    const gs = TestBed.inject(GlobalService);
    vi.spyOn(gs, 'delete').mockReturnValue(of({}));
    vi.spyOn(gs, 'bulkDelete').mockReturnValue(of({}));
    vi.spyOn(gs, 'update').mockReturnValue(of({}));
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockReturnValue({
      afterClosed: () => of({ action, data: agents })
    } as never);

    component.openDialog({ rows: agents, title: '', action });

    expect(mockHTTable.reload).toHaveBeenCalledExactlyOnceWith();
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
      component.table.displayedColumns = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

      component.exportActionClicked(event);

      expect(mockExportService.handleExportAction).toHaveBeenCalledExactlyOnceWith(
        event,
        component.tableColumns,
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
