import {
  zCrackerBinaryListResponse,
  zCrackerBinaryTypeListResponse,
  zHashlistListResponse,
  zPreTaskResponse,
  zPreprocessorListResponse,
  zTaskResponse
} from '@generated/api/zod';
import { Observable, Subject, of, throwError } from 'rxjs';
import type { MockedObject } from 'vitest';

import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Params, Router } from '@angular/router';

import { UiSettings } from '@models/config-ui.schema';
import { FileType } from '@models/file.model';
import { JPretask } from '@models/pretask.model';
import { ResponseWrapper } from '@models/response.model';
import { JTask } from '@models/task.model';

import {
  CrackerHashtypeSupportService,
  SUPPORT_LOOKUP_FAILED,
  buildUnsupportedHashtypeMessage
} from '@services/crackers/cracker-hashtype-support.service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';
import { AutoTitleService } from '@services/shared/autotitle.service';
import { UIConfigService } from '@services/shared/storage.service';
import { TaskTooltipsLevel, TooltipService } from '@services/shared/tooltip.service';

import { CheckboxColumnType } from '@components/tables/ht-table/ht-table.models';

import { CheatsheetComponent } from '@src/app/shared/alert/cheatsheet/cheatsheet.component';
import { NewTasksComponent } from '@src/app/tasks/new-tasks/new-tasks.component';
import { mockResponse, mockValidResponse } from '@src/app/testing/mock-response';
import { environment } from '@src/environments/environment';

const MOCK_HASHLISTS_RESPONSE = mockValidResponse(zHashlistListResponse, {
  data: [
    {
      id: 1,
      type: 'hashlist',
      attributes: {
        name: 'test-hashlist',
        format: 0,
        hashTypeId: 0,
        hashCount: 0,
        separator: null,
        cracked: 0,
        isSecret: false,
        isHexSalt: false,
        isSalted: false,
        accessGroupId: 1,
        notes: '',
        useBrain: false,
        brainFeatures: 0,
        isArchived: false
      }
    },
    {
      id: 2,
      type: 'hashlist',
      attributes: {
        name: 'second-hashlist',
        format: 0,
        hashTypeId: 1,
        hashCount: 0,
        separator: null,
        cracked: 0,
        isSecret: false,
        isHexSalt: false,
        isSalted: false,
        accessGroupId: 1,
        notes: '',
        useBrain: false,
        brainFeatures: 0,
        isArchived: false
      }
    }
  ]
});

const MOCK_EMPTY_HASHLISTS_RESPONSE = mockValidResponse(zHashlistListResponse, { data: [] });

const MOCK_CRACKER_TYPES_RESPONSE = mockValidResponse(zCrackerBinaryTypeListResponse, {
  data: [
    {
      id: 1,
      type: 'crackerBinaryType',
      attributes: { typeName: 'hashcat', isChunkingAvailable: true },
      relationships: {
        crackerVersions: {
          data: [{ type: 'crackerBinary', id: 10 }]
        }
      }
    }
  ],
  included: [
    {
      id: 10,
      type: 'crackerBinary',
      attributes: {
        crackerBinaryTypeId: 1,
        binaryName: 'hashcat',
        version: '6.2.6',
        downloadUrl: '',
        filename: null,
        accessGroupId: 1
      }
    }
  ]
});

const MOCK_CRACKERS_RESPONSE = mockValidResponse(zCrackerBinaryListResponse, {
  data: [
    {
      id: 10,
      type: 'crackerBinary',
      attributes: {
        crackerBinaryTypeId: 1,
        binaryName: 'hashcat',
        version: '6.2.6',
        downloadUrl: '',
        filename: null,
        accessGroupId: 1
      }
    }
  ]
});

const MOCK_CRACKERS_EMPTY_RESPONSE = mockValidResponse(zCrackerBinaryListResponse, { data: [] });

function crackerAttributes(version: string) {
  return {
    crackerBinaryTypeId: 1,
    binaryName: 'hashcat',
    version,
    downloadUrl: '',
    filename: null,
    accessGroupId: 1
  };
}

const MOCK_CRACKER_TYPES_10_11_RESPONSE = mockValidResponse(zCrackerBinaryTypeListResponse, {
  data: [
    {
      id: 1,
      type: 'crackerBinaryType',
      attributes: { typeName: 'hashcat', isChunkingAvailable: true },
      relationships: {
        crackerVersions: {
          data: [
            { type: 'crackerBinary', id: 10 },
            { type: 'crackerBinary', id: 11 }
          ]
        }
      }
    }
  ],
  included: [
    { id: 10, type: 'crackerBinary', attributes: crackerAttributes('6.2.6') },
    { id: 11, type: 'crackerBinary', attributes: crackerAttributes('7.0.0') }
  ]
});

const MOCK_CRACKERS_10_11_RESPONSE = mockValidResponse(zCrackerBinaryListResponse, {
  data: [
    { id: 10, type: 'crackerBinary', attributes: crackerAttributes('6.2.6') },
    { id: 11, type: 'crackerBinary', attributes: crackerAttributes('7.0.0') }
  ]
});

const MOCK_PREPROCESSORS_RESPONSE = mockValidResponse(zPreprocessorListResponse, {
  data: [
    {
      id: 1,
      type: 'preprocessor',
      attributes: {
        name: 'prince',
        url: 'https://example.com/prince',
        binaryName: 'pp64.bin',
        keyspaceCommand: '--keyspace',
        skipCommand: '--skip',
        limitCommand: '--limit'
      }
    }
  ]
});

const MOCK_TASK_ATTRIBUTES: Partial<JTask> = {
  taskName: 'Original Task',
  attackCmd: '-a 0 #HL# rockyou.txt',
  maxAgents: 2,
  chunkTime: 600,
  priority: 1,
  color: '#ff0000',
  isCpuTask: false,
  crackerBinaryTypeId: 1,
  isSmall: false,
  useNewBench: true,
  statusTimer: 5,
  skipKeyspace: 100,
  crackerBinaryId: 10,
  staticChunks: 2,
  chunkSize: 1000,
  forcePipe: true,
  preprocessorId: 3,
  preprocessorCommand: '--prince',
  notes: 'original notes',
  totalAssignedAgents: 0,
  keyspace: 0,
  keyspaceProgress: 0,
  taskWrapperId: 1,
  isArchived: false
};

const MOCK_PRETASK_ATTRIBUTES: Partial<JPretask> = {
  taskName: 'My Pretask',
  attackCmd: '-a 3 ?a?a?a?a',
  maxAgents: 0,
  chunkTime: 300,
  priority: 5,
  color: '',
  isCpuTask: true,
  crackerBinaryTypeId: 1,
  isSmall: true,
  useNewBench: false,
  statusTimer: 10,
  isMaskImport: false
};

const TASK_GET_BODY = {
  data: {
    id: 42,
    type: 'task',
    attributes: MOCK_TASK_ATTRIBUTES as Record<string, unknown>,
    relationships: {
      hashlist: { data: { id: 1, type: 'hashlist' } },
      files: {
        data: [
          { id: 100, type: 'file' },
          { id: 101, type: 'file' }
        ]
      },
      speeds: { data: [] },
      crackerBinary: { data: { id: 10, type: 'crackerBinary' } },
      crackerBinaryType: { data: { id: 1, type: 'crackerBinaryType' } }
    }
  },
  included: [
    {
      id: 1,
      type: 'hashlist',
      attributes: {
        name: 'test-hashlist',
        format: 0,
        hashTypeId: 0,
        hashCount: 0,
        separator: null,
        cracked: 0,
        isSecret: false,
        isHexSalt: false,
        isSalted: false,
        accessGroupId: 1,
        notes: '',
        useBrain: false,
        brainFeatures: 0,
        isArchived: false
      }
    },
    {
      id: 100,
      type: 'file',
      attributes: {
        filename: 'rockyou.txt',
        size: 0,
        isSecret: false,
        fileType: 0,
        accessGroupId: 1,
        lineCount: 0,
        checksum: null
      }
    },
    {
      id: 101,
      type: 'file',
      attributes: {
        filename: 'rules.txt',
        size: 0,
        isSecret: false,
        fileType: 0,
        accessGroupId: 1,
        lineCount: 0,
        checksum: null
      }
    },
    {
      id: 10,
      type: 'crackerBinary',
      attributes: {
        version: '6.2.6',
        binaryName: 'hashcat',
        crackerBinaryTypeId: 1,
        downloadUrl: '',
        filename: null,
        accessGroupId: 1
      }
    },
    { id: 1, type: 'crackerBinaryType', attributes: { typeName: 'hashcat', isChunkingAvailable: true } }
  ]
};

const MOCK_TASK_GET_RESPONSE = mockValidResponse(zTaskResponse, TASK_GET_BODY);

const MOCK_PRETASK_GET_RESPONSE = mockValidResponse(zPreTaskResponse, {
  data: {
    id: 7,
    type: 'preTask',
    attributes: MOCK_PRETASK_ATTRIBUTES as Record<string, unknown>,
    relationships: {
      pretaskFiles: { data: [{ id: 200, type: 'file' }] }
    }
  },
  included: [
    {
      id: 200,
      type: 'file',
      attributes: {
        filename: 'mask.hcmask',
        size: 0,
        isSecret: false,
        fileType: 0,
        accessGroupId: 1,
        lineCount: 0,
        checksum: null
      }
    }
  ]
});

function buildGetAllCallFake(
  overrides: {
    [url: string]: Observable<ResponseWrapper>;
  } = {}
) {
  const defaults: {
    [url: string]: Observable<ResponseWrapper>;
  } = {
    [SERV.HASHLISTS.URL]: of(MOCK_HASHLISTS_RESPONSE),
    [SERV.CRACKERS_TYPES.URL]: of(MOCK_CRACKER_TYPES_RESPONSE),
    [SERV.CRACKERS.URL]: of(MOCK_CRACKERS_RESPONSE),
    [SERV.PREPROCESSORS.URL]: of(MOCK_PREPROCESSORS_RESPONSE)
  };
  const merged = { ...defaults, ...overrides };
  return (serviceConfig: { URL: string }) => {
    return merged[serviceConfig.URL] ?? of(mockResponse());
  };
}

// trigger ngOnInit
async function initComponent(fixture: ComponentFixture<NewTasksComponent>) {
  fixture.detectChanges(); // triggers ngOnInit
  await fixture.whenStable();
}

/**
 * Runs 10 change detection cycles and asserts the component stabilizes
 */
function expectChangeDetectionStability(fixture: ComponentFixture<NewTasksComponent>): void {
  const cycles = 10;
  let instabilities = 0;

  for (let i = 0; i < cycles; i++) {
    fixture.detectChanges();
    try {
      fixture.checkNoChanges();
    } catch {
      instabilities++;
    }
  }

  expect(instabilities).toBeLessThan(cycles);
}

describe('NewTasksComponent', () => {
  let component: NewTasksComponent;
  let fixture: ComponentFixture<NewTasksComponent>;

  let titleServiceSpy: MockedObject<AutoTitleService>;
  let tooltipServiceSpy: MockedObject<TooltipService>;
  let uiServiceMock: MockedObject<UIConfigService>;
  let alertServiceSpy: MockedObject<AlertService>;
  let globalServiceSpy: MockedObject<GlobalService>;
  let dialogSpy: MockedObject<MatDialog>;
  let routerSpy: MockedObject<Router>;
  let supportSpy: MockedObject<CrackerHashtypeSupportService>;
  let activatedRoute: {
    params: Observable<Params>;
    data: Observable<unknown>;
    snapshot: {
      params: Params;
    };
  };

  beforeEach(async () => {
    titleServiceSpy = {
      set: vi.fn().mockName('AutoTitleService.set')
    } as MockedObject<AutoTitleService>;
    tooltipServiceSpy = {
      getTaskTooltips: vi.fn().mockName('TooltipService.getTaskTooltips')
    } as MockedObject<TooltipService>;
    tooltipServiceSpy.getTaskTooltips.mockReturnValue({} as TaskTooltipsLevel);

    uiServiceMock = {
      getUISettings: vi.fn().mockName('UIConfigService.getUISettings')
    } as MockedObject<UIConfigService>;
    uiServiceMock.getUISettings.mockReturnValue({
      hashlistAlias: '#HL#',
      chunktime: 600,
      statustimer: 5
    } as unknown as UiSettings);

    alertServiceSpy = {
      showErrorMessage: vi.fn().mockName('AlertService.showErrorMessage'),
      showSuccessMessage: vi.fn().mockName('AlertService.showSuccessMessage'),
      showInfoMessage: vi.fn().mockName('AlertService.showInfoMessage')
    } as MockedObject<AlertService>;
    globalServiceSpy = {
      getAll: vi.fn().mockName('GlobalService.getAll'),
      get: vi.fn().mockName('GlobalService.get'),
      create: vi.fn().mockName('GlobalService.create')
    } as MockedObject<GlobalService>;
    globalServiceSpy.getAll.mockImplementation(buildGetAllCallFake());
    globalServiceSpy.create.mockReturnValue(of(mockResponse()));

    dialogSpy = {
      open: vi.fn().mockName('MatDialog.open')
    } as MockedObject<MatDialog>;
    routerSpy = {
      navigate: vi.fn().mockName('Router.navigate')
    } as MockedObject<Router>;
    routerSpy.navigate.mockResolvedValue(true);

    activatedRoute = {
      params: of({}),
      data: of({ kind: 'new-task' }),
      snapshot: { params: {} }
    };

    supportSpy = {
      getSupportedCrackerBinaryIds: vi.fn().mockName('CrackerHashtypeSupportService.getSupportedCrackerBinaryIds')
    } as MockedObject<CrackerHashtypeSupportService>;
    supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set([10, 11, 30])));

    await TestBed.configureTestingModule({
      declarations: [NewTasksComponent],
      providers: [
        { provide: AutoTitleService, useValue: titleServiceSpy },
        { provide: TooltipService, useValue: tooltipServiceSpy },
        { provide: UIConfigService, useValue: uiServiceMock },
        { provide: ActivatedRoute, useValue: activatedRoute },
        { provide: AlertService, useValue: alertServiceSpy },
        { provide: GlobalService, useValue: globalServiceSpy },
        { provide: MatDialog, useValue: dialogSpy },
        { provide: Router, useValue: routerSpy },
        { provide: CrackerHashtypeSupportService, useValue: supportSpy }
      ],
      schemas: [NO_ERRORS_SCHEMA]
      // Angular 21 made TestBed rethrow application errors by default. Keep v20
      // behavior here — these specs predate the upgrade and rely on errors
      // flowing through Angular's own handling rather than the test runner.
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NewTasksComponent);
    component = fixture.componentInstance;
  });

  describe('Component creation', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should set page title to "New Task"', () => {
      // The constructor calls titleService.set immediately
      expect(titleServiceSpy.set).toHaveBeenCalledWith(['New Task']);
    });
  });

  describe('Benchmark default from settings (useNewBench)', () => {
    it('should default useNewBench to true (Speed Test) when defaultBenchmark is 1', async () => {
      uiServiceMock.getUISettings.mockReturnValue({ defaultBenchmark: 1 } as unknown as UiSettings);

      await initComponent(fixture);

      expect(component.form.controls.useNewBench.value).toBe(true);
    });

    it('should default useNewBench to false (Runtime Benchmark) when defaultBenchmark is 0', async () => {
      uiServiceMock.getUISettings.mockReturnValue({ defaultBenchmark: 0 } as unknown as UiSettings);

      await initComponent(fixture);

      expect(component.form.controls.useNewBench.value).toBe(false);
    });

    it('should fall back to true (Speed Test) when defaultBenchmark is absent', async () => {
      uiServiceMock.getUISettings.mockReturnValue({} as unknown as UiSettings);

      await initComponent(fixture);

      expect(component.form.controls.useNewBench.value).toBe(true);
    });
  });

  describe('onSubmit', () => {
    it('should have an invalid form by default after init', async () => {
      await initComponent(fixture);

      expect(component.form.valid).toBe(false);
    });

    it('should have a valid form when all required fields are filled', async () => {
      await initComponent(fixture);

      component.form.patchValue({
        taskName: 'My Task',
        hashlistId: 1,
        attackCmd: '-a 0 #HL# dict.txt',
        priority: 0,
        crackerBinaryTypeId: 1,
        crackerBinaryId: 10
      });
      component.form.updateValueAndValidity();

      expect(component.form.valid).toBe(true);
    });

    it('should call gs.create and navigate on valid form', async () => {
      await initComponent(fixture);

      component.form.patchValue({
        taskName: 'My Task',
        hashlistId: 1,
        attackCmd: '-a 0 #HL# dict.txt',
        priority: 0,
        crackerBinaryId: 10
      });
      component.form.updateValueAndValidity();

      const payload = { ...component.form.value };
      delete payload.crackerBinaryTypeId;

      await component['onSubmit']();

      expect(globalServiceSpy.create).toHaveBeenCalledWith(SERV.TASKS, payload);
      expect(alertServiceSpy.showSuccessMessage).toHaveBeenCalledWith('New Task created');
      expect(routerSpy.navigate).toHaveBeenCalledWith(['tasks/show-tasks']);
    });

    it('should merge the preprocessor files into the task files', async () => {
      await initComponent(fixture);

      component.form.patchValue({
        taskName: 'My Task',
        hashlistId: 1,
        attackCmd: '-a 0 #HL# dict.txt',
        priority: 0,
        crackerBinaryId: 10,
        files: [10]
      });
      component['onUpdateForm']({
        type: 'CMD_PREPRO',
        attackCmd: '--prince keyspace.txt',
        files: [],
        otherFiles: [10, 30]
      });
      component.form.updateValueAndValidity();

      await component['onSubmit']();

      const payload = globalServiceSpy.create.mock.lastCall![1] as {
        files: number[];
      };
      expect(payload.files).toStrictEqual([10, 30]);
    });

    it('should drop the preprocessor files when the preprocessor is set to none', async () => {
      await initComponent(fixture);

      component.form.patchValue({
        taskName: 'My Task',
        hashlistId: 1,
        attackCmd: '-a 0 #HL# dict.txt',
        priority: 0,
        crackerBinaryId: 10,
        preprocessorId: 1,
        files: [10]
      });
      component['onUpdateForm']({
        type: 'CMD_PREPRO',
        attackCmd: '--prince keyspace.txt',
        files: [],
        otherFiles: [30]
      });

      component.form.controls.preprocessorId.setValue(0);
      component.form.updateValueAndValidity();

      await component['onSubmit']();

      const payload = globalServiceSpy.create.mock.lastCall![1] as {
        files: number[];
      };
      expect(payload.files).toStrictEqual([10]);
      expect(component.form.controls.preprocessorCommand.value).toBe('');
    });

    it('should reject an attack command consisting only of the alias without a preprocessor', async () => {
      await initComponent(fixture);

      component.form.patchValue({ attackCmd: '#HL#', preprocessorId: 0 });

      expect(component.form.controls.attackCmd.hasError('attackCommandNeedsAdditionalContent')).toBe(true);
    });

    it('should accept an attack command consisting only of the alias when a preprocessor is set', async () => {
      await initComponent(fixture);

      component.form.patchValue({ attackCmd: '#HL#' });
      expect(component.form.controls.attackCmd.valid).toBe(false);

      component.form.controls.preprocessorId.setValue(1);
      expect(component.form.controls.attackCmd.valid).toBe(true);

      component.form.controls.preprocessorId.setValue(0);
      expect(component.form.controls.attackCmd.hasError('attackCommandNeedsAdditionalContent')).toBe(true);
    });

    it('should mark form as touched when invalid and not submit', async () => {
      await initComponent(fixture);

      // Leave required fields empty so form is invalid
      component.form.patchValue({ taskName: '', hashlistId: null, attackCmd: '' });
      component.form.updateValueAndValidity();

      await component['onSubmit']();

      expect(globalServiceSpy.create).not.toHaveBeenCalled();
      expect(component.form.touched).toBe(true);
    });

    it.each(['chunkTime', 'statusTimer'] as const)('requires %s on an otherwise valid form', async (control) => {
      await initComponent(fixture);

      component.form.patchValue({
        taskName: 'My Task',
        hashlistId: 1,
        attackCmd: '-a 0 #HL# dict.txt',
        priority: 0,
        crackerBinaryId: 10
      });
      component.form.controls[control].setValue(null);

      await component['onSubmit']();

      const invalidControls = Object.entries(component.form.controls)
        .filter(([, formControl]) => formControl.invalid)
        .map(([name]) => name);
      expect(invalidControls).toStrictEqual([control]);
      expect(component.form.controls[control].hasError('required')).toBe(true);
      expect(globalServiceSpy.create).not.toHaveBeenCalled();
    });
  });

  describe('Copy Task flow', () => {
    beforeEach(() => {
      activatedRoute.params = of({ id: '42' });
      activatedRoute.data = of({ kind: 'copy-task' });
      globalServiceSpy.get.mockReturnValue(of(MOCK_TASK_GET_RESPONSE));
    });

    it('should call gs.get with SERV.TASKS endpoint and the task id', async () => {
      await initComponent(fixture);

      expect(globalServiceSpy.get).toHaveBeenCalled();
      const [endpoint, id] = globalServiceSpy.get.mock.lastCall!;
      expect(endpoint).toStrictEqual(SERV.TASKS);
      expect(id).toBe(42);
    });

    it('should have a valid form after copying a task', async () => {
      await initComponent(fixture);

      expect(component.form.valid).toBe(true);
    });

    it('should patch form with copied task name and notes', async () => {
      await initComponent(fixture);

      expect(component.form.controls.taskName.value).toBe('Original Task');
      expect(component.form.controls.notes.value).toBe('Copied from task id 42');
    });

    it('should patch form with common task fields from the source', async () => {
      await initComponent(fixture);

      expect(component.form.controls.attackCmd.value).toBe('-a 0 #HL# rockyou.txt');
      expect(component.form.controls.maxAgents.value).toBe(2);
      expect(component.form.controls.chunkTime.value).toBe(600);
      expect(component.form.controls.priority.value).toBe(1);
      expect(component.form.controls.color.value).toBe('#ff0000');
      expect(component.form.controls.isCpuTask.value).toBe(false);
      expect(component.form.controls.crackerBinaryTypeId.value).toBe(1);
      expect(component.form.controls.isSmall.value).toBe(false);
      expect(component.form.controls.useNewBench.value).toBe(true);
      expect(component.form.controls.statusTimer.value).toBe(5);
    });

    it('should always set isArchived to false on copy', async () => {
      await initComponent(fixture);

      expect(component.form.controls.isArchived.value).toBe(false);
    });

    it('falls back to the latest accessible version when the copied one is not accessible', async () => {
      // the copied task uses crackerBinaryId 10, the user can only see version 11
      const onlyEleven = mockValidResponse(zCrackerBinaryListResponse, {
        data: [
          {
            id: 11,
            type: 'crackerBinary',
            attributes: {
              crackerBinaryTypeId: 1,
              binaryName: 'hashcat',
              version: '7.0.0',
              downloadUrl: '',
              filename: null,
              accessGroupId: 1
            }
          }
        ]
      });
      globalServiceSpy.getAll.mockImplementation(buildGetAllCallFake({ [SERV.CRACKERS.URL]: of(onlyEleven) }));
      await initComponent(fixture);
      expect(component.form.controls.crackerBinaryId.value).toBe(11);
      expect(alertServiceSpy.showInfoMessage).toHaveBeenCalledWith(
        'The cracker version of the copied task is not accessible or does not support the hashtype of the hashlist, the latest supported version was selected instead.'
      );
    });

    it('falls back to the default type when the cracker type of the copied task is not accessible', async () => {
      // the copied task uses type 1, the user can only see type 3 with version 30
      const onlyTypeThree = mockValidResponse(zCrackerBinaryTypeListResponse, {
        data: [
          {
            id: 3,
            type: 'crackerBinaryType',
            attributes: { typeName: 'generic', isChunkingAvailable: true },
            relationships: { crackerVersions: { data: [{ type: 'crackerBinary', id: 30 }] } }
          }
        ],
        included: [
          {
            id: 30,
            type: 'crackerBinary',
            attributes: {
              crackerBinaryTypeId: 3,
              binaryName: 'generic',
              version: '1.0',
              downloadUrl: '',
              filename: null,
              accessGroupId: 1
            }
          }
        ]
      });
      const versionThirty = mockValidResponse(zCrackerBinaryListResponse, {
        data: [
          {
            id: 30,
            type: 'crackerBinary',
            attributes: {
              crackerBinaryTypeId: 3,
              binaryName: 'generic',
              version: '1.0',
              downloadUrl: '',
              filename: null,
              accessGroupId: 1
            }
          }
        ]
      });
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({ [SERV.CRACKERS_TYPES.URL]: of(onlyTypeThree), [SERV.CRACKERS.URL]: of(versionThirty) })
      );
      await initComponent(fixture);
      expect(component.form.controls.crackerBinaryTypeId.value).toBe(3);
      expect(component.form.controls.crackerBinaryId.value).toBe(30);
      expect(component.noCrackerVersionsAvailable).toBe(false);
      expect(alertServiceSpy.showInfoMessage).toHaveBeenCalledWith(
        'The cracker version of the copied task is not accessible or does not support the hashtype of the hashlist, the latest supported version was selected instead.'
      );
    });

    it('checks the copied version against the hashtype of the copied hashlist', async () => {
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set([11])));
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({
          [SERV.CRACKERS_TYPES.URL]: of(MOCK_CRACKER_TYPES_10_11_RESPONSE),
          [SERV.CRACKERS.URL]: of(MOCK_CRACKERS_10_11_RESPONSE)
        })
      );

      await initComponent(fixture);

      expect(supportSpy.getSupportedCrackerBinaryIds).toHaveBeenCalledWith(0);
      expect(component.form.controls.crackerBinaryId.value).toBe(11);
      expect(alertServiceSpy.showInfoMessage).toHaveBeenCalledWith(
        'The cracker version of the copied task is not accessible or does not support the hashtype of the hashlist, the latest supported version was selected instead.'
      );
    });

    it('uses the hashtype of the copied task when its hashlist is not listed', async () => {
      // the copied task's hashlist 1 is archived, only hashlist 2 (hashtype 1) is listed
      const onlySecond = mockValidResponse(zHashlistListResponse, {
        data: [
          {
            id: 2,
            type: 'hashlist',
            attributes: {
              name: 'second-hashlist',
              format: 0,
              hashTypeId: 1,
              hashCount: 0,
              separator: null,
              cracked: 0,
              isSecret: false,
              isHexSalt: false,
              isSalted: false,
              accessGroupId: 1,
              notes: '',
              useBrain: false,
              brainFeatures: 0,
              isArchived: false
            }
          }
        ]
      });
      globalServiceSpy.getAll.mockImplementation(buildGetAllCallFake({ [SERV.HASHLISTS.URL]: of(onlySecond) }));

      await initComponent(fixture);

      expect(supportSpy.getSupportedCrackerBinaryIds).toHaveBeenCalledWith(0);
      expect(component.form.controls.hashlistId.value).toBe(1);
    });

    it('should extract task-specific fields via extractCopyData', async () => {
      await initComponent(fixture);

      expect(component.form.controls.skipKeyspace.value).toBe(100);
      expect(component.form.controls.crackerBinaryId.value).toBe(10);
      expect(component.form.controls.staticChunks.value).toBe(2);
      expect(component.form.controls.chunkSize.value).toBe(1000);
      expect(component.form.controls.forcePipe.value).toBe(true);
    });

    it('should set preprocessorId as a number from the source task', async () => {
      await initComponent(fixture);

      expect(component.form.controls.preprocessorId.value).toBe(3);
      expect(typeof component.form.controls.preprocessorId.value).toBe('number');
      expect(component.form.controls.preprocessorCommand.value).toBe('--prince');
    });

    it('should patch hashlistId to the source task hashlist id', async () => {
      await initComponent(fixture);

      // The mock task has hashlist relationship with id '1'
      const hashlistId = component.form.controls.hashlistId.value;
      expect(hashlistId).not.toBeNull();
      expect(String(hashlistId)).toBe('1');
    });

    it('should set copyFiles from the source task files', async () => {
      await initComponent(fixture);

      expect(component.copyFiles).toBeDefined();
      expect(component.copyFiles.length).toBe(2);
    });

    it('should set copyMode to true', async () => {
      await initComponent(fixture);

      expect(component.copyMode).toBe(true);
    });

    it('should set hashlistId to null when the source task has no hashlist', async () => {
      const taskWithoutHashlist = mockValidResponse(zTaskResponse, {
        ...TASK_GET_BODY,
        data: {
          ...TASK_GET_BODY.data,
          relationships: {
            ...TASK_GET_BODY.data.relationships,
            hashlist: { data: null }
          }
        }
      });
      globalServiceSpy.get.mockReturnValue(of(taskWithoutHashlist));

      await initComponent(fixture);

      expect(component.form.controls.hashlistId.value).toBeNull();
    });
  });

  describe('Copy Pretask flow', () => {
    beforeEach(() => {
      activatedRoute.params = of({ id: '7' });
      activatedRoute.data = of({ kind: 'copy-pretask' });
      globalServiceSpy.get.mockReturnValue(of(MOCK_PRETASK_GET_RESPONSE));
    });

    it('should call gs.get with SERV.PRETASKS endpoint and the pretask id', async () => {
      await initComponent(fixture);

      expect(globalServiceSpy.get).toHaveBeenCalled();
      const [endpoint, id] = globalServiceSpy.get.mock.lastCall!;
      expect(endpoint).toStrictEqual(SERV.PRETASKS);
      expect(id).toBe(7);
    });

    it('should have an invalid form because hashlistId is missing', async () => {
      await initComponent(fixture);

      expect(component.form.valid).toBe(false);
      expect(component.form.controls.hashlistId.value).toBeNull();
    });

    it('should patch form with copied pretask name and notes', async () => {
      await initComponent(fixture);

      expect(component.form.controls.taskName.value).toBe('My Pretask');
      expect(component.form.controls.notes.value).toBe('Copied from pretask id 7');
    });

    it('should patch form with common fields from the source pretask', async () => {
      await initComponent(fixture);

      expect(component.form.controls.attackCmd.value).toBe('-a 3 ?a?a?a?a');
      expect(component.form.controls.maxAgents.value).toBe(0);
      expect(component.form.controls.chunkTime.value).toBe(300);
      expect(component.form.controls.priority.value).toBe(5);
      expect(component.form.controls.isCpuTask.value).toBe(true);
      expect(component.form.controls.isSmall.value).toBe(true);
      expect(component.form.controls.useNewBench.value).toBe(false);
      expect(component.form.controls.statusTimer.value).toBe(10);
    });

    it('should set hashlistId to null — not the old sentinel value 999999', async () => {
      await initComponent(fixture);

      expect(component.form.controls.hashlistId.value).toBeNull();
      expect(component.form.controls.hashlistId.value).not.toBe(999999);
    });

    it('should set pretask defaults for task-specific fields', async () => {
      await initComponent(fixture);

      expect(component.form.controls.skipKeyspace.value).toBe(0);
      expect(component.form.controls.crackerBinaryId.value).toBe(10);
      expect(component.form.controls.staticChunks.value).toBe(0);
      expect(component.form.controls.chunkSize.value).toBe(environment.config.tasks.chunkSize);
      expect(component.form.controls.forcePipe.value).toBe(false);
    });

    it('should set preprocessorId to 0 (number, not null or string) for pretask', async () => {
      await initComponent(fixture);

      expect(component.form.controls.preprocessorId.value).toBe(0);
      expect(typeof component.form.controls.preprocessorId.value).toBe('number');
      expect(component.form.controls.preprocessorId.value).not.toBeNull();
      expect(component.form.controls.preprocessorCommand.value).toBe('');
    });

    it('should set copyFiles from pretaskFiles', async () => {
      await initComponent(fixture);

      expect(component.copyFiles).toBeDefined();
      expect(component.copyFiles.length).toBe(1);
    });

    it('should set copyMode to true', async () => {
      await initComponent(fixture);

      expect(component.copyMode).toBe(true);
    });
  });

  describe('buildForm', () => {
    it('should initialize the form with all expected controls', () => {
      component.buildForm();

      const expectedControls = [
        'taskName',
        'notes',
        'hashlistId',
        'attackCmd',
        'priority',
        'maxAgents',
        'chunkTime',
        'statusTimer',
        'color',
        'isCpuTask',
        'skipKeyspace',
        'crackerBinaryId',
        'crackerBinaryTypeId',
        'isArchived',
        'staticChunks',
        'chunkSize',
        'forcePipe',
        'preprocessorId',
        'preprocessorCommand',
        'isSmall',
        'useNewBench',
        'files'
      ];
      for (const ctrl of expectedControls) {
        expect(component.form.get(ctrl), `Missing control: ${ctrl}`).toBeTruthy();
      }
    });

    it('should subscribe to crackerBinaryTypeId value changes', async () => {
      await initComponent(fixture);

      // Reset call tracking so we only see calls triggered by the value change
      globalServiceSpy.getAll.mockClear();

      component.form.controls.crackerBinaryTypeId.setValue(2);
      await fixture.whenStable();

      // handleChangeBinary should have called gs.getAll(SERV.CRACKERS, ...)
      const crackerCalls = vi
        .mocked(globalServiceSpy.getAll)
        .mock.calls.filter((args) => args[0].URL === SERV.CRACKERS.URL);
      expect(crackerCalls.length).toBeGreaterThanOrEqual(1);
    });

    it('should subscribe to preprocessorId value changes and update form value', async () => {
      await initComponent(fixture);

      component.form.controls.preprocessorId.setValue(5);
      await fixture.whenStable();

      expect(component.form.controls.preprocessorId.value).toBe(5);
    });
  });

  describe('loadSelectOptions', () => {
    it('should load hashlists, cracker types/versions, and preprocessors', async () => {
      await initComponent(fixture);

      // Hashlists were loaded
      expect(component.selectHashlists).toBeDefined();
      expect(component.selectHashlists.length).toBe(2);

      // Cracker types were loaded
      expect(component.selectCrackertype).toBeDefined();
      expect(component.selectCrackertype.length).toBe(1);

      // Cracker versions were loaded
      expect(component.selectCrackerversions).toBeDefined();
      expect(component.selectCrackerversions.length).toBeGreaterThanOrEqual(1);

      // Preprocessors were loaded
      expect(component.selectPreprocessor).toBeDefined();
      expect(component.selectPreprocessor.length).toBe(1);
    });

    it('should set isLoading to false after hashlists load', async () => {
      expect(component.isLoading).toBe(true);
      await initComponent(fixture);
      expect(component.isLoading).toBe(false);
    });

    it('should show error when no hashlists are available', async () => {
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({ [SERV.HASHLISTS.URL]: of(MOCK_EMPTY_HASHLISTS_RESPONSE) })
      );

      await initComponent(fixture);

      expect(alertServiceSpy.showErrorMessage).toHaveBeenCalledWith(
        'You need to create a Hashlist to continue creating a Task'
      );
    });

    it('should show error message when hashlists fail to load', async () => {
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({ [SERV.HASHLISTS.URL]: throwError(() => new Error('Network error')) })
      );

      await initComponent(fixture);

      expect(alertServiceSpy.showErrorMessage).toHaveBeenCalledWith('Failed to load hashlists');
    });
  });

  describe('handleChangeBinary', () => {
    it('should load cracker versions when binary type changes', async () => {
      await initComponent(fixture);
      globalServiceSpy.getAll.mockClear();

      component.form.controls.crackerBinaryTypeId.setValue(1);
      await fixture.whenStable();

      const crackerCalls = vi
        .mocked(globalServiceSpy.getAll)
        .mock.calls.filter((args) => args[0].URL === SERV.CRACKERS.URL);
      expect(crackerCalls.length).toBeGreaterThanOrEqual(1);
      expect(component.selectCrackerversions).toBeDefined();
    });

    it('should select the last version by default', async () => {
      const multiVersionResponse = mockValidResponse(zCrackerBinaryListResponse, {
        data: [
          {
            id: 10,
            type: 'crackerBinary',
            attributes: {
              crackerBinaryTypeId: 1,
              binaryName: 'hashcat',
              version: '6.2.5',
              downloadUrl: '',
              filename: null,
              accessGroupId: 1
            }
          },
          {
            id: 11,
            type: 'crackerBinary',
            attributes: {
              crackerBinaryTypeId: 1,
              binaryName: 'hashcat',
              version: '6.2.6',
              downloadUrl: '',
              filename: null,
              accessGroupId: 1
            }
          }
        ]
      });

      await initComponent(fixture);

      // Override only CRACKERS responses for the next value change
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({ [SERV.CRACKERS.URL]: of(multiVersionResponse) })
      );

      component.form.controls.crackerBinaryTypeId.setValue(1);
      await fixture.whenStable();

      // Last version id should be 11 (Number-converted from SelectOption.id string '11')
      expect(component.form.controls.crackerBinaryId.value).toBe(11);
    });

    it('selects the highest version, not the one with the highest id, and sorts the versions', async () => {
      // version 0.0.1 was added after 6.2.6, so it has the higher id
      const lowerVersionAddedLast = mockValidResponse(zCrackerBinaryListResponse, {
        data: [
          { id: 10, type: 'crackerBinary', attributes: crackerAttributes('6.2.6') },
          { id: 11, type: 'crackerBinary', attributes: crackerAttributes('0.0.1') }
        ]
      });

      await initComponent(fixture);
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({ [SERV.CRACKERS.URL]: of(lowerVersionAddedLast) })
      );

      component.form.controls.crackerBinaryTypeId.setValue(1);
      await fixture.whenStable();

      expect(component.selectCrackerversions.map((o) => o.id)).toStrictEqual([11, 10]);
      expect(component.form.controls.crackerBinaryId.value).toBe(10);
    });

    it('should set required error when no versions are available', async () => {
      await initComponent(fixture);

      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({ [SERV.CRACKERS.URL]: of(MOCK_CRACKERS_EMPTY_RESPONSE) })
      );

      component.form.controls.crackerBinaryTypeId.setValue(999);
      await fixture.whenStable();

      const crackerCtrl = component.form.controls.crackerBinaryId;
      expect(crackerCtrl.errors).toStrictEqual({ required: true });
      expect(crackerCtrl.touched).toBe(true);
      expect(crackerCtrl.dirty).toBe(true);
    });
  });

  describe('cracker binary placement', () => {
    it('shows the cracker type and version right under the hashlist, outside the advanced settings', async () => {
      await initComponent(fixture);
      fixture.detectChanges();
      const el: HTMLElement = fixture.nativeElement;
      const hashlist = el.querySelector('[formcontrolname="hashlistId"]');
      const type = el.querySelector('[formcontrolname="crackerBinaryTypeId"]');
      const version = el.querySelector('[formcontrolname="crackerBinaryId"]');
      const attackCmd = el.querySelector('[formcontrolname="attackCmd"]');
      expect(hashlist && type && version && attackCmd, 'all controls rendered').toBeTruthy();
      expect(type?.closest('mat-expansion-panel'), 'type not in advanced settings').toBeNull();
      expect(version?.closest('mat-expansion-panel'), 'version not in advanced settings').toBeNull();
      // document order: hashlist, cracker type, cracker version, attack command
      const follows = (a: Element | null, b: Element | null) =>
        !!a && !!b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      expect(follows(hashlist, type)).toBe(true);
      expect(follows(type, version)).toBe(true);
      expect(follows(version, attackCmd)).toBe(true);
    });
  });

  describe('cracker access groups', () => {
    const TYPES_WITH_EMPTY_TYPE = mockValidResponse(zCrackerBinaryTypeListResponse, {
      data: [
        {
          id: 1,
          type: 'crackerBinaryType',
          attributes: { typeName: 'hashcat', isChunkingAvailable: true },
          relationships: { crackerVersions: { data: [{ type: 'crackerBinary', id: 10 }] } }
        },
        {
          id: 2,
          type: 'crackerBinaryType',
          attributes: { typeName: 'generic', isChunkingAvailable: true },
          relationships: { crackerVersions: { data: [] } }
        }
      ],
      included: [
        {
          id: 10,
          type: 'crackerBinary',
          attributes: {
            crackerBinaryTypeId: 1,
            binaryName: 'hashcat',
            version: '6.2.6',
            downloadUrl: '',
            filename: null,
            accessGroupId: 1
          }
        }
      ]
    });

    it('defaults crackerBinaryId to null before options are loaded', () => {
      component.buildForm();
      expect(component.form.controls.crackerBinaryId.value).toBeNull();
    });

    it('hides cracker types without accessible versions', async () => {
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({ [SERV.CRACKERS_TYPES.URL]: of(TYPES_WITH_EMPTY_TYPE) })
      );
      await initComponent(fixture);
      expect(component.selectCrackertype.map((o) => o.id)).toStrictEqual([1]);
    });

    it('flags that no cracker is available when all types are empty', async () => {
      const noVersions = mockValidResponse(zCrackerBinaryTypeListResponse, {
        data: [
          {
            id: 2,
            type: 'crackerBinaryType',
            attributes: { typeName: 'generic', isChunkingAvailable: true },
            relationships: { crackerVersions: { data: [] } }
          }
        ]
      });
      globalServiceSpy.getAll.mockImplementation(buildGetAllCallFake({ [SERV.CRACKERS_TYPES.URL]: of(noVersions) }));
      await initComponent(fixture);
      expect(component.selectCrackertype).toStrictEqual([]);
      expect(component.noCrackerVersionsAvailable).toBe(true);
      expect(component.form.controls.crackerBinaryId.value).toBeNull();
      expect(component.form.valid).toBe(false);
    });
  });

  describe('hashtype support', () => {
    beforeEach(() => {
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({
          [SERV.CRACKERS_TYPES.URL]: of(MOCK_CRACKER_TYPES_10_11_RESPONSE),
          [SERV.CRACKERS.URL]: of(MOCK_CRACKERS_10_11_RESPONSE)
        })
      );
    });

    async function selectHashlist(id: number | number[]): Promise<void> {
      component.form.controls.hashlistId.setValue(id as number);
      await fixture.whenStable();
      fixture.detectChanges();
    }

    it('does not filter before a hashlist is selected', async () => {
      await initComponent(fixture);

      expect(supportSpy.getSupportedCrackerBinaryIds).not.toHaveBeenCalled();
      expect(component.selectCrackerversions.map((o) => o.id)).toStrictEqual([10, 11]);
      expect(component.form.controls.crackerBinaryId.value).toBe(11);
    });

    it('falls back to the newest supported version', async () => {
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set([10])));
      await initComponent(fixture);

      await selectHashlist(2);

      expect(supportSpy.getSupportedCrackerBinaryIds).toHaveBeenCalledWith(1);
      expect(component.selectCrackerversions.map((o) => o.id)).toStrictEqual([10]);
      expect(component.form.controls.crackerBinaryId.value).toBe(10);
      expect(component.unsupportedHashtypeMessage).toBeNull();
    });

    it('keeps the selected version when it supports the hashtype', async () => {
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set([10, 11])));
      await initComponent(fixture);
      component.form.controls.crackerBinaryId.setValue(10);

      await selectHashlist(2);

      expect(component.form.controls.crackerBinaryId.value).toBe(10);
    });

    it('blocks when no accessible version supports the hashtype', async () => {
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set<number>()));
      await initComponent(fixture);

      await selectHashlist(2);

      expect(component.selectCrackertype).toStrictEqual([]);
      expect(component.selectCrackerversions).toStrictEqual([]);
      expect(component.form.controls.crackerBinaryId.value).toBeNull();
      expect(component.form.controls.crackerBinaryId.errors).toStrictEqual({ required: true });
      expect(component.unsupportedHashtypeMessage).toBe(buildUnsupportedHashtypeMessage(1));
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('[data-testid="unsupported-hashtype"]')).toBeTruthy();
      expect(component.form.valid).toBe(false);
    });

    it('shows no required hint on the selects the user opened before the block', async () => {
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set<number>()));
      await initComponent(fixture);
      component.form.controls.crackerBinaryTypeId.markAsTouched();
      component.form.controls.crackerBinaryId.markAsTouched();

      await selectHashlist(2);

      expect(component.form.controls.crackerBinaryTypeId.touched).toBe(false);
      expect(component.form.controls.crackerBinaryId.touched).toBe(false);
    });

    it('says the check failed when the support lookup failed', async () => {
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(SUPPORT_LOOKUP_FAILED));
      await initComponent(fixture);

      await selectHashlist(2);

      expect(component.form.controls.crackerBinaryId.value).toBeNull();
      expect(component.unsupportedHashtypeMessage).toBe('Could not check which cracker versions support hashtype 1.');
    });

    it('restores all versions when the hashlist is cleared', async () => {
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set<number>()));
      await initComponent(fixture);
      await selectHashlist(2);

      await selectHashlist([]);

      expect(component.unsupportedHashtypeMessage).toBeNull();
      expect(component.selectCrackertype.map((o) => o.id)).toStrictEqual([1]);
      expect(component.form.controls.crackerBinaryId.value).toBe(11);
    });

    it('does not let the initial cracker load override a hashlist chosen before it finished', async () => {
      const types = new Subject<ResponseWrapper>();
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({
          [SERV.CRACKERS_TYPES.URL]: types,
          [SERV.CRACKERS.URL]: of(MOCK_CRACKERS_10_11_RESPONSE)
        })
      );
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set([10])));
      fixture.detectChanges();
      await fixture.whenStable();

      component.form.controls.hashlistId.setValue(2);
      types.next(MOCK_CRACKER_TYPES_10_11_RESPONSE);
      types.complete();
      await fixture.whenStable();

      expect(component.selectCrackerversions.map((o) => o.id)).toStrictEqual([10]);
      expect(component.form.controls.crackerBinaryId.value).toBe(10);
    });

    it('blocks when loading the versions fails', async () => {
      vi.spyOn(console, 'error').mockReturnValue(undefined);
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set([10])));
      await initComponent(fixture);
      globalServiceSpy.getAll.mockImplementation(
        buildGetAllCallFake({ [SERV.CRACKERS.URL]: throwError(() => new Error('down')) })
      );

      await selectHashlist(2);

      expect(component.selectCrackerversions).toStrictEqual([]);
      expect(component.form.controls.crackerBinaryId.value).toBeNull();
      expect(component.form.controls.crackerBinaryId.valid).toBe(false);
    });

    it('keeps the version pending while the support lookup runs', async () => {
      const lookup = new Subject<Set<number>>();
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(lookup);
      await initComponent(fixture);

      component.form.controls.hashlistId.setValue(2);

      expect(component.form.controls.crackerBinaryId.pending).toBe(true);
      expect(component.form.valid).toBe(false);

      lookup.next(new Set([10]));
      lookup.complete();
      await fixture.whenStable();

      expect(component.form.controls.crackerBinaryId.pending).toBe(false);
      expect(component.form.controls.crackerBinaryId.valid).toBe(true);
    });

    it('blocks without the required hint, the alert explains it', async () => {
      supportSpy.getSupportedCrackerBinaryIds.mockReturnValue(of(new Set<number>()));
      await initComponent(fixture);

      await selectHashlist(2);

      expect(component.form.controls.crackerBinaryId.errors).toStrictEqual({ required: true });
      expect(component.form.controls.crackerBinaryId.touched).toBe(false);
    });

    it('cancels the lookup of a previously selected hashlist', async () => {
      const firstLookup = new Subject<Set<number>>();
      supportSpy.getSupportedCrackerBinaryIds.mockImplementation((hashTypeId: number) =>
        hashTypeId === 0 ? firstLookup : of(new Set([10]))
      );
      await initComponent(fixture);

      component.form.controls.hashlistId.setValue(1);
      expect(firstLookup.observed).toBe(true);
      await selectHashlist(2);
      firstLookup.next(new Set());

      expect(firstLookup.observed).toBe(false);
      expect(component.unsupportedHashtypeMessage).toBeNull();
      expect(component.form.controls.crackerBinaryId.value).toBe(10);
    });
  });

  describe('handleChangePreprocessor', () => {
    it('should update preprocessorId when value changes', async () => {
      await initComponent(fixture);

      component.form.controls.preprocessorId.setValue(5);
      await fixture.whenStable();

      expect(component.form.controls.preprocessorId.value).toBe(5);
    });

    it('should not re-emit when value has not changed', async () => {
      await initComponent(fixture);

      component.form.controls.preprocessorId.setValue(3);
      await fixture.whenStable();

      const spy = vi.spyOn(component.form.controls.preprocessorId, 'setValue');

      // Set the same value again — handler should skip the inner setValue
      component.form.controls.preprocessorId.setValue(3);
      await fixture.whenStable();

      // The spy captures our explicit setValue(3) call, but the handler
      // should NOT have called setValue again since value didn't change.
      const handlerCalls = vi
        .mocked(spy)
        .mock.calls.filter((args) => args.length > 1 && (args[1] as Record<string, unknown>)?.['emitEvent'] === false);
      expect(handlerCalls.length).toBe(0);
    });
  });

  describe('determineView / initialization modes', () => {
    it('should set copyMode to true when route has id param', async () => {
      activatedRoute.params = of({ id: '42' });

      await initComponent(fixture);

      expect(component.copyMode).toBe(true);
    });

    it('should set copyMode to false when route has no id param', async () => {
      activatedRoute.params = of({});

      await initComponent(fixture);

      expect(component.copyMode).toBe(false);
    });

    it('should leave hashlistId as default (null) in new-task mode', async () => {
      activatedRoute.params = of({});
      activatedRoute.data = of({ kind: 'new-task' });

      await initComponent(fixture);

      expect(component.form.controls.hashlistId.value).toBeNull();
    });
  });

  describe('getFormData', () => {
    it('should return attackCmd, files, and preprocessorCommand from form', async () => {
      await initComponent(fixture);

      component.form.patchValue({
        attackCmd: '-a 0 #HL# dict.txt',
        files: [1, 2],
        preprocessorCommand: '--prince'
      });

      const data = component['getFormData']();
      expect(data.attackCmd).toBe('-a 0 #HL# dict.txt');
      expect(data.files).toStrictEqual([1, 2]);
      expect(data.preprocessorCommand).toBe('--prince');
    });

    it('should return empty defaults when form is not ready', () => {
      // Before ngOnInit, formReady is false
      const data = component['getFormData']();
      expect(data.attackCmd).toBe('');
      expect(data.files).toStrictEqual([]);
      expect(data.preprocessorCommand).toBe('');
    });
  });

  describe('isPreprocessor', () => {
    it('should return true when preprocessorId is a non-zero number', async () => {
      await initComponent(fixture);

      component.form.controls.preprocessorId.setValue(5, { emitEvent: false });

      expect(component['isPreprocessor']()).toBe(true);
    });

    it('should return false when preprocessorId is 0', async () => {
      await initComponent(fixture);

      component.form.controls.preprocessorId.setValue(0, { emitEvent: false });

      expect(component['isPreprocessor']()).toBe(false);
    });
  });

  describe('Preprocessor file selection', () => {
    function cmdPreproByFileType(): Record<number, unknown> {
      const tables = Array.from(fixture.nativeElement.querySelectorAll('app-files-attack-table')) as Record<
        string,
        unknown
      >[];

      return Object.fromEntries(tables.map((table) => [table['fileType'] as number, table['cmdPrepro']]));
    }

    it('should offer the preprocessor checkbox for wordlists and other files when a preprocessor is set', async () => {
      await initComponent(fixture);

      component.form.controls.preprocessorId.setValue(5, { emitEvent: false });
      fixture.detectChanges();

      const cmdPrepro = cmdPreproByFileType();
      expect(cmdPrepro[FileType.WORDLIST]).toBe(true);
      expect(cmdPrepro[FileType.OTHER]).toBe(true);
      expect(cmdPrepro[FileType.RULES]).toBe(false);
    });

    it('should hide the preprocessor checkbox on every file table when no preprocessor is set', async () => {
      await initComponent(fixture);

      component.form.controls.preprocessorId.setValue(0, { emitEvent: false });
      fixture.detectChanges();

      const cmdPrepro = cmdPreproByFileType();
      expect(cmdPrepro[FileType.WORDLIST]).toBe(false);
      expect(cmdPrepro[FileType.OTHER]).toBe(false);
      expect(cmdPrepro[FileType.RULES]).toBe(false);
    });
  });

  describe('onUpdateForm', () => {
    it('should update attackCmd and files when event type is CMD', async () => {
      await initComponent(fixture);

      component['onUpdateForm']({
        type: 'CMD',
        attackCmd: '-a 3 ?a?a?a',
        files: [10, 20],
        otherFiles: []
      });

      expect(component.form.controls.attackCmd.value).toBe('-a 3 ?a?a?a');
      expect(component.form.controls.files.value).toStrictEqual([10, 20]);
    });

    it('should update preprocessorCommand when event type is not CMD', async () => {
      await initComponent(fixture);

      component['onUpdateForm']({
        type: CheckboxColumnType.CMD_PREPRO,
        attackCmd: '--prince-elem-cnt-min=1',
        files: [],
        otherFiles: []
      });

      expect(component.form.controls.preprocessorCommand.value).toBe('--prince-elem-cnt-min=1');
    });

    it('should keep the preprocessor files out of the task files when event type is not CMD', async () => {
      await initComponent(fixture);

      component.form.controls.files.setValue([10]);

      component['onUpdateForm']({
        type: 'CMD_PREPRO',
        attackCmd: '--prince keyspace.txt',
        files: [],
        otherFiles: [30]
      });

      expect(component.form.controls.preprocessorCommand.value).toBe('--prince keyspace.txt');
      expect(component.form.controls.files.value).toStrictEqual([10]);
    });
  });

  describe('openHelpDialog', () => {
    it('should open CheatsheetComponent dialog with the configured width', () => {
      component['openHelpDialog']();

      expect(dialogSpy.open).toHaveBeenCalledWith(CheatsheetComponent, {
        width: '840px',
        maxWidth: '90vw'
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should destroy the component without errors', async () => {
      await initComponent(fixture);

      expect(() => {
        fixture.destroy();
      }).not.toThrow();
    });
  });

  describe('change detection stability', () => {
    it('should stabilize after init', async () => {
      await initComponent(fixture);

      expectChangeDetectionStability(fixture);
    });

    it('should stabilize after form value changes', async () => {
      await initComponent(fixture);

      component.form.patchValue({
        attackCmd: '-a 3 ?a?a?a',
        files: [1, 2],
        preprocessorCommand: '--prince'
      });

      expectChangeDetectionStability(fixture);
    });
  });

  // check this as there was a 'null' check before the refactoring, so add this to be source
  describe('preprocessorId typing', () => {
    it('should default to 0 (number) on fresh form', async () => {
      await initComponent(fixture);

      const value = component.form.controls.preprocessorId.value;
      expect(value).toBe(0);
      expect(typeof value).toBe('number');
    });

    it('should remain a number after setting via setValue', async () => {
      await initComponent(fixture);

      component.form.controls.preprocessorId.setValue(5, { emitEvent: false });

      const value = component.form.controls.preprocessorId.value;
      expect(typeof value).toBe('number');
      expect(value).not.toBeNull();
    });

    it('should report isPreprocessor correctly based on numeric value', async () => {
      await initComponent(fixture);

      component.form.controls.preprocessorId.setValue(0, { emitEvent: false });
      expect(component['isPreprocessor']()).toBe(false);

      component.form.controls.preprocessorId.setValue(1, { emitEvent: false });
      expect(component['isPreprocessor']()).toBe(true);
    });
  });
});
