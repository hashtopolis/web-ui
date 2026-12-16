import { firstValueFrom, of } from 'rxjs';
import type { MockInstance, MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { BaseModel } from '@models/base.model';
import { JCrackerBinaryType } from '@models/cracker-binary.model';

import { CrackerBinaryTypesService } from '@services/crackers/cracker-binary-types.service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { CrackersTableComponent } from '@components/tables/crackers-table/crackers-table.component';
import { CrackersTableColumnLabel } from '@components/tables/crackers-table/crackers-table.constants';
import { HTTableComponent } from '@components/tables/ht-table/ht-table.component';

import { CrackersDataSource } from '@datasources/crackers.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';

class MockCrackersDataSource {
  loadAll() {}
  setColumns() {}
  clearFilter() {}
  reload() {}
}

class TestCrackersTableComponent extends CrackersTableComponent {
  override ngOnInit(): void {
    this.setColumnLabels(CrackersTableColumnLabel);
    this.tableColumns = this.getColumns();
    this.dataSource = new MockCrackersDataSource() as unknown as CrackersDataSource;
  }
}

type DeleteMethods = {
  rowActionDelete(crackers: JCrackerBinaryType[]): void;
  bulkActionDelete(crackers: JCrackerBinaryType[]): void;
};

describe('CrackersTableComponent', () => {
  let component: TestCrackersTableComponent;
  let fixture: ComponentFixture<TestCrackersTableComponent>;
  let gs: MockedObject<GlobalService>;
  let crackerBinaryTypes: MockedObject<CrackerBinaryTypesService>;

  const crackerType = {
    id: 3,
    type: 'crackerBinaryType',
    typeName: 'generic',
    crackerVersions: []
  } as JCrackerBinaryType;

  beforeEach(async () => {
    gs = {
      delete: vi.fn().mockName('GlobalService.delete'),
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete')
    } as MockedObject<GlobalService>;
    gs.delete.mockReturnValue(of({}));
    gs.bulkDelete.mockReturnValue(of({}));
    crackerBinaryTypes = {
      invalidate: vi.fn().mockName('CrackerBinaryTypesService.invalidate')
    } as MockedObject<CrackerBinaryTypesService>;

    await TestBed.configureTestingModule({
      declarations: [TestCrackersTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: gs },
        { provide: CrackerBinaryTypesService, useValue: crackerBinaryTypes },
        {
          provide: AlertService,
          useValue: {
            showSuccessMessage: vi.fn().mockName('AlertService.showSuccessMessage'),
            showErrorMessage: vi.fn().mockName('AlertService.showErrorMessage')
          }
        }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestCrackersTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.table = {
      reload: vi.fn().mockName('HTTableComponent.reload')
    } as unknown as HTTableComponent<BaseModel>;
  });

  it('invalidates the cracker types after deleting one', () => {
    (component as unknown as DeleteMethods).rowActionDelete([crackerType]);
    expect(gs.delete).toHaveBeenCalledWith(SERV.CRACKERS_TYPES, 3);
    expect(crackerBinaryTypes.invalidate).toHaveBeenCalled();
  });

  it('invalidates the cracker types after a bulk delete', () => {
    (component as unknown as DeleteMethods).bulkActionDelete([crackerType]);
    expect(gs.bulkDelete).toHaveBeenCalledWith(SERV.CRACKERS_TYPES, [crackerType]);
    expect(crackerBinaryTypes.invalidate).toHaveBeenCalled();
  });
});

describe('CrackersTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<CrackersTableComponent>;
  let component: CrackersTableComponent;
  let loadAllMock: MockInstance<CrackersDataSource['loadAll']>;
  let api: MockedObject<Pick<GlobalService, 'bulkDelete' | 'delete'>>;
  let showSuccess: ReturnType<typeof vi.fn>;
  let reload: ReturnType<typeof vi.fn>;
  const row = {
    id: 17,
    type: 'crackers',
    typeName: 'Generic',
    crackerVersions: [{ id: 18, binaryName: 'Generic', version: '2.0' }]
  } as JCrackerBinaryType;

  beforeEach(() => {
    const loadAll = vi.spyOn(CrackersDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    api = {
      bulkDelete: vi.fn().mockName('GlobalService.bulkDelete').mockReturnValue(of({})),
      delete: vi.fn().mockName('GlobalService.delete').mockReturnValue(of({}))
    };
    const success = vi.fn().mockName('AlertService.showSuccessMessage');
    TestBed.configureTestingModule({
      declarations: [CrackersTableComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: { showSuccessMessage: success } }
      ]
    }).overrideTemplate(CrackersTableComponent, '');
    fixture = TestBed.createComponent(CrackersTableComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
    loadAllMock = loadAll;
    showSuccess = success;
    reload = vi.fn().mockName('HTTableComponent.reload');
    component.table = { reload } as unknown as HTTableComponent<BaseModel>;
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

    component.filter('Sample');

    expect(loadAllMock).toHaveBeenCalledExactlyOnceWith({
      value: 'Sample',
      field: 'name',
      operator: FilterType.ICONTAINS,
      parent: 'group'
    });
  });
  it('loads all rows when no search value is supplied', () => {
    loadAllMock.mockClear();

    component.filter('');

    expect(loadAllMock).toHaveBeenCalledExactlyOnceWith();
  });
  it('clears the backend filter for whitespace', () => {
    const clearFilter = vi.spyOn(component.dataSource, 'clearFilter').mockImplementation(() => {});

    component.handleBackendSqlFilter('  ');

    expect(clearFilter).toHaveBeenCalledExactlyOnceWith();
  });
  it('forwards a nonblank search to the backend filter', () => {
    component.selectedFilterColumn = { id: 1, dataKey: 'id' };
    loadAllMock.mockClear();

    component.handleBackendSqlFilter('17');

    expect(loadAllMock).toHaveBeenCalledExactlyOnceWith({
      value: '17',
      field: 'id',
      operator: FilterType.ICONTAINS,
      parent: undefined
    });
  });
  it.each([
    ['id', '17'],
    ['typeName', 'Generic']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it('requests navigation for the new action', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    component.rowActionClicked({ data: row, menuItem: { action: 'new', label: '' } });

    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/config', 'engine', 'crackers', 17, 'new']);
  });
  it('submits a confirmed row deletion', () => {
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of({ action: 'delete', data: [row] }) } as ReturnType<MatDialog['open']>);

    component.rowActionClicked({ data: row, menuItem: { action: 'delete', label: '' } });

    expect(open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        data: expect.objectContaining({ rows: [row], action: 'delete' })
      })
    );
    expect(api.delete).toHaveBeenCalledExactlyOnceWith(SERV.CRACKERS_TYPES, row.id);
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });
  it('submits a confirmed bulk deletion', () => {
    const open = vi
      .spyOn(TestBed.inject(MatDialog), 'open')
      .mockReturnValue({ afterClosed: () => of({ action: 'bulk-delete', data: [row] }) } as ReturnType<
        MatDialog['open']
      >);

    component.bulkActionClicked({ data: [row], menuItem: { action: 'bulk-delete', label: '' } });

    expect(open).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        data: expect.objectContaining({ rows: [row], action: 'bulk-delete' })
      })
    );
    expect(api.bulkDelete).toHaveBeenCalledExactlyOnceWith(SERV.CRACKERS_TYPES, [row]);
    expect(showSuccess).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledExactlyOnceWith();
  });

  it('links each installed version and exports its name and version', async () => {
    const versions = column('crackerVersions');

    await expect(firstValueFrom(versions.routerLink!(row))).resolves.toStrictEqual([
      { label: 'Generic 2.0', routerLink: ['/config', 'engine', 'crackers', 18, 'edit'] }
    ]);
    await expect(versions.export!(row)).resolves.toBe('Generic 2.0');
  });
});
