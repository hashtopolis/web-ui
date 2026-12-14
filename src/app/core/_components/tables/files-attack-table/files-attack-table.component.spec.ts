import type { MockInstance } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileType, JFile } from '@models/file.model';

import { FilesAttackTableComponent } from '@components/tables/files-attack-table/files-attack-table.component';
import { CheckboxChangeEvent } from '@components/tables/ht-table/ht-table.models';

import { FilesDataSource } from '@datasources/files.datasource';

import { FilterType } from '@src/app/core/_models/request-params.model';

describe('FilesAttackTableComponent', () => {
  const rule = (id: number, filename: string): JFile => ({
    id,
    type: 'file',
    filename,
    size: 0,
    isSecret: false,
    fileType: FileType.RULES,
    accessGroupId: 1,
    lineCount: 0,
    checksum: null
  });

  const unchecked = (row: JFile): CheckboxChangeEvent => ({
    row,
    columnType: 'CMD',
    checked: false
  });

  // onPrepareAttack is pure, so no Angular fixture is needed for these command transformations.
  const component = Object.create(FilesAttackTableComponent.prototype) as FilesAttackTableComponent;

  it('does not remove another rule flag when the unchecked rule was manually removed', () => {
    const result = component.onPrepareAttack(
      {
        attackCmd: '#HL# -r dive.rule',
        files: [9, 10]
      },
      unchecked(rule(9, 'best66.rule'))
    );

    expect(result.attackCmd).toBe('#HL# -r dive.rule');
    expect(result.files).toStrictEqual([10]);
  });

  it('removes only the flag paired with the unchecked rule', () => {
    const result = component.onPrepareAttack(
      {
        attackCmd: '#HL# -r best66.rule -r dive.rule',
        files: [9, 10]
      },
      unchecked(rule(9, 'best66.rule'))
    );

    expect(result.attackCmd).toBe('#HL# -r dive.rule');
    expect(result.files).toStrictEqual([10]);
  });
});

describe('FilesAttackTableComponent lifecycle and interactions', () => {
  let fixture: ComponentFixture<FilesAttackTableComponent>;
  let component: FilesAttackTableComponent;
  let loadAllMock: MockInstance<FilesDataSource['loadAll']>;
  const row = {
    id: 17,
    type: 'files-attack',
    filename: 'test.rule',
    size: 12,
    isSecret: true,
    fileType: FileType.RULES,
    accessGroupId: 1,
    lineCount: 1,
    checksum: null
  };

  beforeEach(() => {
    const loadAll = vi.spyOn(FilesDataSource.prototype, 'loadAll').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      declarations: [FilesAttackTableComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).overrideTemplate(FilesAttackTableComponent, '');
    fixture = TestBed.createComponent(FilesAttackTableComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('fileType', FileType.RULES);
    fixture.componentRef.setInput('formData', { attackCmd: '#HL#', files: [3] });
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
    ['filename', 'test.rule'],
    ['size', '12 B']
  ])('exports %s', async (key, expected) => {
    await expect(column(key).export!(row)).resolves.toBe(expected);
  });
  it.each([
    ['filename', 'test.rule'],
    ['size', '12 B']
  ])('renders %s', (key, expected) => {
    expect(column(key).render!(row)).toBe(expected);
  });
  it.each([['filename', 'lock']])('renders the icon for %s', (key, expected) => {
    expect(column(key).icon!(row).name).toBe(expected);
  });
  it('adds a rule and emits the updated attack command', () => {
    const update = vi.fn().mockName('updateFormEvent');
    component.updateFormEvent.subscribe(update);

    component.onCheckboxChanged({ row, columnType: 'CMD', checked: true });

    expect(update).toHaveBeenCalledExactlyOnceWith({
      attackCmd: '#HL# -r test.rule',
      files: [3, 17],
      otherFiles: [3, 17],
      type: 'CMD'
    });
  });
  it('updates the preprocessor command without changing the attack command', () => {
    const form = { attackCmd: '#HL#', files: [3] };
    const result = component.onPrepareAttack(form, {
      row: { ...row, fileType: FileType.OTHER } as JFile,
      columnType: 'CMD_PREPRO',
      checked: true
    });

    expect(result).toStrictEqual({ attackCmd: 'test.rule', files: [17], otherFiles: [17], type: 'CMD_PREPRO' });
    expect(form).toStrictEqual({ attackCmd: '#HL#', files: [3] });
  });

  it('removes the selected wordlist from the command and file IDs', () => {
    const wordlist: JFile = { ...row, filename: 'words.txt', fileType: FileType.WORDLIST };

    const result = component.onPrepareAttack(
      { attackCmd: '#HL# words.txt other.txt', files: [17, 29] },
      {
        row: wordlist,
        checked: false,
        columnType: 'CMD'
      }
    );

    expect(result).toStrictEqual({ attackCmd: '#HL# other.txt', files: [29], otherFiles: [29], type: 'CMD' });
  });
});
