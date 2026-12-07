import { zCrackerBinaryListResponse } from '@generated/api/zod';
import { of } from 'rxjs';
import type { MockedObject } from 'vitest';

import { provideLocationMocks } from '@angular/common/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink, provideRouter } from '@angular/router';

import { JPretask } from '@models/pretask.model';
import { FilterType } from '@models/request-params.model';

import {
  CrackerHashtypeSupportService,
  SUPPORT_LOOKUP_FAILED,
  buildUnsupportedHashtypeMessage
} from '@services/crackers/cracker-hashtype-support.service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { HashlistPretaskBuilderTableComponent } from '@components/tables/hashlist-pretask-builder-table/hashlist-pretask-builder-table.component';

import { HashlistPretaskBuilderDataSource } from '@datasources/hashlist-pretask-builder.datasource';

import { mockValidResponse } from '@src/app/testing/mock-response';

class TestHashlistPretaskBuilderTableComponent extends HashlistPretaskBuilderTableComponent {
  override ngOnInit(): void {}
  override ngOnDestroy(): void {}
}

function crackerVersion(id: number) {
  return {
    id,
    type: 'crackerBinary' as const,
    attributes: {
      crackerBinaryTypeId: 1,
      binaryName: 'hashcat',
      version: `${id}`,
      downloadUrl: '',
      filename: null,
      accessGroupId: 1
    }
  };
}

const VERSIONS = mockValidResponse(zCrackerBinaryListResponse, { data: [crackerVersion(10), crackerVersion(11)] });

describe('HashlistPretaskBuilderTableComponent', () => {
  let component: TestHashlistPretaskBuilderTableComponent;
  let fixture: ComponentFixture<TestHashlistPretaskBuilderTableComponent>;
  let mockGlobalService: MockedObject<GlobalService>;
  let mockAlertService: MockedObject<AlertService>;
  let support: MockedObject<CrackerHashtypeSupportService>;

  beforeEach(async () => {
    mockGlobalService = {
      create: vi.fn().mockName('GlobalService.create'),
      getAll: vi.fn().mockName('GlobalService.getAll')
    } as MockedObject<GlobalService>;
    mockGlobalService.create.mockReturnValue(of({}) as unknown as ReturnType<typeof mockGlobalService.create>);
    mockGlobalService.getAll.mockReturnValue(of({}) as unknown as ReturnType<typeof mockGlobalService.getAll>);

    mockAlertService = {
      showSuccessMessage: vi.fn().mockName('AlertService.showSuccessMessage'),
      showErrorMessage: vi.fn().mockName('AlertService.showErrorMessage')
    } as MockedObject<AlertService>;

    support = {
      getSupportedCrackerBinaryIds: vi.fn().mockName('CrackerHashtypeSupportService.getSupportedCrackerBinaryIds')
    } as MockedObject<CrackerHashtypeSupportService>;
    support.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set([10])));

    await TestBed.configureTestingModule({
      declarations: [TestHashlistPretaskBuilderTableComponent],
      providers: [
        { provide: GlobalService, useValue: mockGlobalService },
        { provide: AlertService, useValue: mockAlertService },
        { provide: CrackerHashtypeSupportService, useValue: support },
        provideRouter([]),
        provideLocationMocks()
      ],
      imports: [
        RouterLink,
        FormsModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatSelectModule
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(TestHashlistPretaskBuilderTableComponent);
    component = fixture.componentInstance;
    component.hashlistId = 4;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('search filter', () => {
    let mockDataSource: MockedObject<Pick<HashlistPretaskBuilderDataSource, 'loadAll' | 'clearFilter'>>;

    beforeEach(() => {
      mockDataSource = {
        loadAll: vi.fn().mockName('HashlistPretaskBuilderDataSource.loadAll'),
        clearFilter: vi.fn().mockName('HashlistPretaskBuilderDataSource.clearFilter')
      };
      Object.assign(component, { dataSource: mockDataSource });
    });

    it('defaults to searching by name', () => {
      expect(component.selectedFilterColumn.field).toBe('taskName');
    });

    it.each([0, 1, 2])('uses the selected search field %s and clears selection', (columnIndex) => {
      component.selectedFilterColumn = component.filterColumns[columnIndex];
      component.filterQueryFormGroup.controls.textFilter.setValue('test', { emitEvent: false });
      component.selectedPretaskIds = new Set([1]);
      component.filterError = 'Previous error';

      component.filter();

      expect(mockDataSource.loadAll).toHaveBeenCalledExactlyOnceWith({
        field: component.filterColumns[columnIndex].field,
        operator: FilterType.ICONTAINS,
        value: 'test'
      });
      expect(component.selectedPretaskIds.size).toBe(0);
      expect(component.filterError).toBeNull();
    });

    it.each(['', '   '])('clears the backend filter for an empty search %j', (input) => {
      component.filterQueryFormGroup.controls.textFilter.setValue(input, { emitEvent: false });

      component.filter();

      expect(mockDataSource.clearFilter).toHaveBeenCalledExactlyOnceWith();
      expect(mockDataSource.loadAll).not.toHaveBeenCalled();
    });

    it('filters when Enter is pressed in the search input', () => {
      component.filterQueryFormGroup.controls.textFilter.setValue('wordlist', { emitEvent: false });
      const input = fixture.nativeElement.querySelector('input[aria-label="Filter pretasks"]') as HTMLInputElement;

      input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));

      expect(mockDataSource.loadAll).toHaveBeenCalledExactlyOnceWith({
        field: 'taskName',
        operator: FilterType.ICONTAINS,
        value: 'wordlist'
      });
    });

    it('consumes the pending search on Enter without clearing a subsequent row selection', async () => {
      vi.useFakeTimers();
      try {
        const input = fixture.nativeElement.querySelector('input[aria-label="Filter pretasks"]') as HTMLInputElement;
        input.value = 'wordlist';
        input.dispatchEvent(new Event('input'));
        await vi.advanceTimersByTimeAsync(100);
        input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));

        const query = { field: 'taskName', operator: FilterType.ICONTAINS, value: 'wordlist' };
        expect(mockDataSource.loadAll).toHaveBeenCalledExactlyOnceWith(query);
        component.togglePretaskSelection(1, true);

        await vi.advanceTimersByTimeAsync(500);
        fixture.detectChanges();

        expect(mockDataSource.loadAll).toHaveBeenCalledExactlyOnceWith(query);
        expect([...component.selectedPretaskIds]).toStrictEqual([1]);
      } finally {
        vi.useRealTimers();
      }
    });

    it('clears an Enter-applied filter even when the previous debounced value was empty', async () => {
      vi.useFakeTimers();
      try {
        const button = fixture.nativeElement.querySelector('button[aria-label="Clear filter"]') as HTMLButtonElement;
        button.click();
        await vi.advanceTimersByTimeAsync(500);
        fixture.detectChanges();
        expect(mockDataSource.clearFilter).toHaveBeenCalledExactlyOnceWith();
        mockDataSource.clearFilter.mockClear();

        const input = fixture.nativeElement.querySelector('input[aria-label="Filter pretasks"]') as HTMLInputElement;
        input.value = 'wordlist';
        input.dispatchEvent(new Event('input'));
        input.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
        expect(mockDataSource.loadAll).toHaveBeenCalledExactlyOnceWith({
          field: 'taskName',
          operator: FilterType.ICONTAINS,
          value: 'wordlist'
        });

        await vi.advanceTimersByTimeAsync(100);
        button.click();
        await vi.advanceTimersByTimeAsync(500);
        fixture.detectChanges();

        expect(mockDataSource.clearFilter).toHaveBeenCalledExactlyOnceWith();
        expect(mockDataSource.loadAll).toHaveBeenCalledTimes(1);
        expect(component.filterQueryFormGroup.controls.textFilter.value).toBe('');
      } finally {
        vi.useRealTimers();
      }
    });

    it('clears the search input immediately and the backend filter after the debounce delay', async () => {
      vi.useFakeTimers();
      try {
        component.filterQueryFormGroup.controls.textFilter.setValue('wordlist', { emitEvent: false });

        const button = fixture.nativeElement.querySelector('button[aria-label="Clear filter"]') as HTMLButtonElement;
        button.click();

        expect(component.filterQueryFormGroup.controls.textFilter.value).toBe('');
        expect(mockDataSource.clearFilter).not.toHaveBeenCalled();

        await vi.advanceTimersByTimeAsync(499);
        expect(mockDataSource.clearFilter).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(1);
        fixture.detectChanges();

        expect(mockDataSource.clearFilter).toHaveBeenCalledExactlyOnceWith();
      } finally {
        vi.useRealTimers();
      }
    });

    it('searches for the same term again after clearing through the debounced stream', async () => {
      vi.useFakeTimers();
      try {
        const input = fixture.nativeElement.querySelector('input[aria-label="Filter pretasks"]') as HTMLInputElement;
        input.value = 'wordlist';
        input.dispatchEvent(new Event('input'));
        await vi.advanceTimersByTimeAsync(500);
        fixture.detectChanges();

        const query = { field: 'taskName', operator: FilterType.ICONTAINS, value: 'wordlist' };
        expect(mockDataSource.loadAll).toHaveBeenCalledExactlyOnceWith(query);

        const button = fixture.nativeElement.querySelector('button[aria-label="Clear filter"]') as HTMLButtonElement;
        button.click();
        await vi.advanceTimersByTimeAsync(500);
        fixture.detectChanges();
        expect(mockDataSource.clearFilter).toHaveBeenCalledExactlyOnceWith();

        mockDataSource.loadAll.mockClear();
        for (const partialTerm of ['w', 'wo', 'wor', 'word', 'wordl', 'wordli', 'wordlis', 'wordlist']) {
          input.value = partialTerm;
          input.dispatchEvent(new Event('input'));
          await vi.advanceTimersByTimeAsync(25);
        }

        expect(mockDataSource.loadAll).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(500);
        fixture.detectChanges();

        expect(mockDataSource.loadAll).toHaveBeenCalledExactlyOnceWith(query);
        expect(mockDataSource.clearFilter).toHaveBeenCalledExactlyOnceWith();
      } finally {
        vi.useRealTimers();
      }
    });
  });

  it('should render ID, Color and Name headers', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    const headers = Array.from(fixture.nativeElement.querySelectorAll('th') as NodeListOf<Element>).map((th) =>
      th.textContent?.trim()
    );

    expect(headers).toStrictEqual(['ID', 'Color', 'Name']);
  });

  it('should render color preview when pretask has color and keep empty when no color', async () => {
    component.pretasks = [
      { id: 1, taskName: 'Stored without hash', color: 'ff0000', type: 'pretask' } as JPretask,
      { id: 2, taskName: 'Stored with hash', color: '#00ff00', type: 'pretask' } as JPretask,
      { id: 3, taskName: 'No color', color: '', type: 'pretask' } as JPretask,
      { id: 4, taskName: 'Invalid color', color: 'not-a-color', type: 'pretask' } as JPretask
    ];

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const previews = fixture.nativeElement.querySelectorAll('.color-preview') as NodeListOf<HTMLElement>;
    expect(previews.length).toBe(4);
    expect(previews[0].style.backgroundColor).toBe('rgb(255, 0, 0)');
    expect(previews[1].style.backgroundColor).toBe('rgb(0, 255, 0)');
    expect(previews[2].style.backgroundColor).toBe('');
    expect(previews[3].style.backgroundColor).toBe('');
  });

  it('should link the name to the pretask', async () => {
    component.pretasks = [{ id: 7, taskName: 'Linked', type: 'pretask' } as JPretask];

    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const nameLink = fixture.nativeElement.querySelector('.name-col a') as HTMLAnchorElement;
    expect(nameLink.textContent?.trim()).toBe('Linked');
    expect(nameLink.getAttribute('href')).toBe('/tasks/preconfigured-tasks/7/edit');
  });

  it('should select and unselect all rows', () => {
    component.pretasks = [
      { id: 1, taskName: 'A', type: 'pretask' } as JPretask,
      { id: 2, taskName: 'B', type: 'pretask' } as JPretask
    ];

    component.toggleSelectAll(true);
    expect(component.selectedPretaskIds.size).toBe(2);

    component.toggleSelectAll(false);
    expect(component.selectedPretaskIds.size).toBe(0);
  });

  it('should keep the selection when rows are re-emitted and drop ids that vanished', () => {
    const rows = [
      { id: 1, taskName: 'A', type: 'pretask' } as JPretask,
      { id: 2, taskName: 'B', type: 'pretask' } as JPretask
    ];
    component.pretasks = rows;
    component.selectedPretaskIds = new Set([1, 2]);

    const privateComponent = component as unknown as {
      retainSelection(rows: JPretask[]): void;
    };

    privateComponent.retainSelection(rows);
    expect(Array.from(component.selectedPretaskIds)).toStrictEqual([1, 2]);

    privateComponent.retainSelection([rows[0]]);
    expect(Array.from(component.selectedPretaskIds)).toStrictEqual([1]);
  });

  it('should show an error when creating with no selection', async () => {
    await component.createTasksFromSelection();
    await fixture.whenStable();

    expect(mockAlertService.showErrorMessage).toHaveBeenCalledWith('Select at least one pre-configured task.');
  });

  it('should report success and failed count for mixed create results', async () => {
    component.pretasks = [
      { id: 1, taskName: 'A', type: 'pretask' } as JPretask,
      { id: 2, taskName: 'B', type: 'pretask' } as JPretask
    ];
    component.selectedPretaskIds = new Set([1, 2]);

    const privateComponent = component as unknown as {
      [key: string]: unknown;
    };
    privateComponent['createTaskFromPretask'] = async (pretask: JPretask): Promise<boolean> => pretask.id !== 2;

    await component.createTasksFromSelection();
    await fixture.whenStable();

    expect(mockAlertService.showSuccessMessage).toHaveBeenCalledWith('Created 1 task(s) from pre-configured tasks.');
    expect(mockAlertService.showErrorMessage).toHaveBeenCalledWith('Failed to create 1 task(s).');
  });

  it('should keep the after cursor and clear selection when paging forward', () => {
    const setPaginationConfig = vi.fn().mockName('setPaginationConfig');
    const reload = vi.fn().mockName('reload');
    component.selectedPretaskIds = new Set([1, 2]);
    (
      component as unknown as {
        dataSource: unknown;
      }
    ).dataSource = {
      pageAfter: 'AFTER',
      pageBefore: 'BEFORE',
      index: 0,
      pageSize: 10,
      totalItems: 30,
      setPaginationConfig,
      reload
    };

    component.onPageChange({ pageIndex: 1, pageSize: 10, length: 30, previousPageIndex: 0 });

    expect(component.selectedPretaskIds.size).toBe(0);
    expect(setPaginationConfig).toHaveBeenCalledWith(10, 30, 'AFTER', null, 1);
    expect(reload).toHaveBeenCalled();
  });

  it('should reset cursors when jumping to the first page', () => {
    const setPaginationConfig = vi.fn().mockName('setPaginationConfig');
    const reload = vi.fn().mockName('reload');
    (
      component as unknown as {
        dataSource: unknown;
      }
    ).dataSource = {
      pageAfter: 'AFTER',
      pageBefore: 'BEFORE',
      index: 2,
      pageSize: 10,
      totalItems: 30,
      setPaginationConfig,
      reload
    };

    component.onPageChange({ pageIndex: 0, pageSize: 10, length: 30, previousPageIndex: 2 });

    expect(setPaginationConfig).toHaveBeenCalledWith(10, 30, null, null, 0);
    expect(reload).toHaveBeenCalled();
  });

  describe('hashtype support', () => {
    function pretask(id: number): JPretask {
      return {
        id,
        taskName: `P${id}`,
        type: 'pretask',
        attackCmd: '#HL# -a 3 ?a',
        crackerBinaryTypeId: 1,
        pretaskFiles: []
      } as unknown as JPretask;
    }

    beforeEach(() => {
      mockGlobalService.getAll.mockReturnValue(of(VERSIONS) as unknown as ReturnType<typeof mockGlobalService.getAll>);
      component.hashTypeId = 1000;
      component.hashtypeDescription = 'NTLM';
    });

    it('creates the task with the newest supported version', async () => {
      component.pretasks = [pretask(1)];
      component.selectedPretaskIds = new Set([1]);

      await component.createTasksFromSelection();

      expect(support.getSupportedCrackerBinaryIds).toHaveBeenCalledWith(1000);
      expect(mockGlobalService.create).toHaveBeenCalledWith(
        SERV.TASKS,
        expect.objectContaining({ crackerBinaryId: 10, hashlistId: 4 }),
        expect.anything()
      );
    });

    it('shows the block message once for several pretasks of one type', async () => {
      support.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set<number>()));
      component.pretasks = [pretask(1), pretask(2)];
      component.selectedPretaskIds = new Set([1, 2]);

      await component.createTasksFromSelection();

      const message = buildUnsupportedHashtypeMessage(1000, 'NTLM');
      // one snackbar at a time: the explanation must be part of the last message, not replaced by it
      expect(mockAlertService.showErrorMessage).toHaveBeenCalledExactlyOnceWith(
        `Failed to create 2 task(s). ${message}`
      );
      expect(mockGlobalService.getAll).toHaveBeenCalledTimes(1);
      expect(support.getSupportedCrackerBinaryIds).toHaveBeenCalledTimes(1);
      expect(mockGlobalService.create).not.toHaveBeenCalled();
    });

    it('says the check failed when the support lookup failed', async () => {
      support.getSupportedCrackerBinaryIds.mockReturnValue(of(SUPPORT_LOOKUP_FAILED));
      component.pretasks = [pretask(1)];
      component.selectedPretaskIds = new Set([1]);

      await component.createTasksFromSelection();

      expect(mockAlertService.showErrorMessage).toHaveBeenCalledWith(
        'Failed to create 1 task(s). Could not check which cracker versions support hashtype 1000 (NTLM).'
      );
      expect(mockGlobalService.create).not.toHaveBeenCalled();
    });

    it('explains the block again on a later create', async () => {
      support.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set<number>()));
      component.pretasks = [pretask(1)];
      component.selectedPretaskIds = new Set([1]);
      await component.createTasksFromSelection();

      component.selectedPretaskIds = new Set([1]);
      await component.createTasksFromSelection();

      expect(mockAlertService.showErrorMessage.mock.lastCall![0]).toBe(
        `Failed to create 1 task(s). ${buildUnsupportedHashtypeMessage(1000, 'NTLM')}`
      );
    });
  });
});
