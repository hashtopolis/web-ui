import { of, throwError } from 'rxjs';
import type { Mock, MockInstance } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';

import { BaseModel } from '@models/base.model';
import { JHashtype } from '@models/hashtype.model';
import { Filter, FilterType } from '@models/request-params.model';

import { RelationshipType, SERV } from '@services/main.config';

import { BulkActionMenuAction } from '@components/menus/bulk-action-menu/bulk-action-menu.constants';
import { RowActionMenuAction } from '@components/menus/row-action-menu/row-action-menu.constants';
import { CrackerHashtypesTableComponent } from '@components/tables/cracker-hashtypes-table/cracker-hashtypes-table.component';
import {
  CrackerHashtypesTableCol,
  CrackerHashtypesTableColumnLabel
} from '@components/tables/cracker-hashtypes-table/cracker-hashtypes-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';

import { CrackerHashtypesDataSource } from '@datasources/cracker-hashtypes.datasource';

import { ExportService } from '@src/app/core/_services/export/export.service';

class MockCrackerHashtypesDataSource {
  loadAll(_query?: Filter) {}
  setColumns() {}
  setCrackerBinaryId() {}
  clearFilter() {}
  reload() {}
}

class TestCrackerHashtypesTableComponent extends CrackerHashtypesTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(CrackerHashtypesTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockCrackerHashtypesDataSource() as unknown as CrackerHashtypesDataSource;
  }
}

function hashtype(id: number, description: string): JHashtype {
  return { id, type: 'hashType', description, isSalted: false, isSlowHash: false };
}

describe('CrackerHashtypesTableComponent', () => {
  let component: TestCrackerHashtypesTableComponent;
  let fixture: ComponentFixture<TestCrackerHashtypesTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TestCrackerHashtypesTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ExportService,
          useValue: {
            handleExportAction: vi.fn().mockName('ExportService.handleExportAction')
          }
        }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestCrackerHashtypesTableComponent);
    component = fixture.componentInstance;
    component.crackerBinaryId = 12;
    fixture.detectChanges();
    component.table = {
      reload: vi.fn().mockName('HTTableComponent.reload')
    } as unknown as HTTableComponent<BaseModel>;
  });

  it('exposes hashtype, description, salted and slow hash columns', () => {
    expect(component.tableColumns.map((col) => col.id)).toStrictEqual([
      CrackerHashtypesTableCol.HASHTYPE,
      CrackerHashtypesTableCol.DESCRIPTION,
      CrackerHashtypesTableCol.SALTED,
      CrackerHashtypesTableCol.SLOW_HASH
    ]);
  });

  describe('server side filter', () => {
    it('loads the matching hashtypes for a search', () => {
      const ds = component.dataSource as unknown as MockCrackerHashtypesDataSource;
      vi.spyOn(ds, 'loadAll').mockReturnValue(undefined as never);
      component.selectedFilterColumn = component.tableColumns[1];

      component.handleBackendSqlFilter('md5');

      expect(ds.loadAll).toHaveBeenCalledWith({
        value: 'md5',
        field: 'description',
        operator: FilterType.ICONTAINS,
        parent: undefined
      });
    });

    it('clears the filter for an empty search', () => {
      const ds = component.dataSource as unknown as MockCrackerHashtypesDataSource;
      vi.spyOn(ds, 'clearFilter').mockReturnValue(undefined as never);

      component.handleBackendSqlFilter('');

      expect(ds.clearFilter).toHaveBeenCalled();
    });
  });

  describe('remove actions', () => {
    let deleteRelationships: Mock;
    let dialogOpen: Mock;
    let showSuccess: Mock;
    let reload: Mock;

    function confirmDialog(action: string, data: JHashtype[]) {
      dialogOpen.mockReturnValue({ afterClosed: () => of({ action, data }) } as unknown as MatDialogRef<unknown>);
    }

    let removed: Mock;

    beforeEach(() => {
      removed = vi.fn().mockName('removed');
      component.hashtypesRemoved.subscribe(removed);
      deleteRelationships = vi.spyOn(component['gs'], 'deleteRelationships').mockReturnValue(of({}));
      dialogOpen = vi.spyOn(component.dialog, 'open').mockReturnValue(undefined as never);
      showSuccess = vi.spyOn(component['alertService'], 'showSuccessMessage').mockReturnValue(undefined as never);
      reload = vi.spyOn(component, 'reload').mockReturnValue(undefined as never);
    });

    it('removes a hashtype after confirmation', () => {
      const row = hashtype(1000, 'NTLM');
      confirmDialog(RowActionMenuAction.DELETE, [row]);

      component.rowActionClicked({ data: row, menuItem: { action: RowActionMenuAction.DELETE, label: '' } });

      expect(deleteRelationships).toHaveBeenCalledWith(SERV.CRACKERS, 12, RelationshipType.HASHTYPES, {
        data: [{ type: 'hashType', id: 1000 }]
      });
      expect(showSuccess).toHaveBeenCalledWith('Removed 1 hashtype');
      expect(reload).toHaveBeenCalled();
      expect(removed).toHaveBeenCalled();
    });

    it('removes several hashtypes in bulk', () => {
      const rows = [hashtype(0, 'MD5'), hashtype(1000, 'NTLM')];
      confirmDialog(BulkActionMenuAction.DELETE, rows);

      component.bulkActionClicked({ data: rows, menuItem: { action: BulkActionMenuAction.DELETE, label: '' } });

      expect(deleteRelationships).toHaveBeenCalledWith(SERV.CRACKERS, 12, RelationshipType.HASHTYPES, {
        data: [
          { type: 'hashType', id: 0 },
          { type: 'hashType', id: 1000 }
        ]
      });
      expect(showSuccess).toHaveBeenCalledWith('Removed 2 hashtypes');
    });

    it('reloads without success toast when removing fails', () => {
      vi.spyOn(console, 'error').mockReturnValue(undefined as never);
      const row = hashtype(1000, 'NTLM');
      confirmDialog(RowActionMenuAction.DELETE, [row]);
      deleteRelationships.mockReturnValue(throwError(() => ({ status: 403 })));

      component.rowActionClicked({ data: row, menuItem: { action: RowActionMenuAction.DELETE, label: '' } });

      expect(showSuccess).not.toHaveBeenCalled();
      expect(reload).toHaveBeenCalled();
    });

    it('does nothing when the dialog is cancelled', () => {
      dialogOpen.mockReturnValue({ afterClosed: () => of(undefined) } as unknown as MatDialogRef<unknown>);

      component.rowActionClicked({
        data: hashtype(0, 'MD5'),
        menuItem: { action: RowActionMenuAction.DELETE, label: '' }
      });

      expect(deleteRelationships).not.toHaveBeenCalled();
    });
  });

  it('has no context menu when not editable', () => {
    fixture = TestBed.createComponent(TestCrackerHashtypesTableComponent);
    const readonly = fixture.componentInstance;
    readonly.crackerBinaryId = 12;
    readonly.editable = false;
    // the real ngOnInit decides about the context menu, call the part that does it
    readonly['setupContextMenu']();
    expect(readonly['contextMenuService']).toBeUndefined();
  });

  it('offers remove actions when editable', () => {
    component.editable = true;
    component['setupContextMenu']();
    expect(component['contextMenuService']).toBeDefined();
  });
});

describe('CrackerHashtypesTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<CrackerHashtypesTableComponent>;
  let component: CrackerHashtypesTableComponent;
  let loadAllMock: MockInstance<CrackerHashtypesDataSource['loadAll']>;
  const row = {
    id: 17,
    type: 'cracker-hashtypes',
    description: 'Example hash type',
    isSalted: true,
    isSlowHash: false
  };

  beforeEach(() => {
    const loadAll = vi.spyOn(CrackerHashtypesDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      declarations: [CrackerHashtypesTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).overrideTemplate(CrackerHashtypesTableComponent, '');
    fixture = TestBed.createComponent(CrackerHashtypesTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('crackerBinaryId', 23);
    fixture.componentRef.setInput('editable', true);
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
  it('requests a case-insensitive search on the selected column', () => {
    component.selectedFilterColumn = { id: 1, dataKey: 'name', parent: 'group' };
    loadAllMock.mockClear();

    component.handleBackendSqlFilter('Sample');

    expect(loadAllMock).toHaveBeenCalledExactlyOnceWith({
      value: 'Sample',
      field: 'name',
      operator: FilterType.ICONTAINS,
      parent: 'group'
    });
  });
  it('clears the backend filter for whitespace', () => {
    const clearFilter = vi.spyOn(component.dataSource, 'clearFilter').mockImplementation(() => {});

    component.handleBackendSqlFilter('  ');

    expect(clearFilter).toHaveBeenCalledExactlyOnceWith();
  });
  it.each([
    ['id', '17'],
    ['description', 'Example hash type'],
    ['isSalted', 'Yes'],
    ['isSlowHash', 'No']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([
    ['isSalted', 'check_circle'],
    ['isSlowHash', '']
  ])('renders the icon for %s', (key, expected) => {
    expect(column(key).icon!(row).name).toBe(expected);
  });
});
