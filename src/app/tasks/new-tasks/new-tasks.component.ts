import {
  zCrackerBinaryListResponse,
  zCrackerBinaryTypeListResponse,
  zHashlistListResponse,
  zPreTaskResponse,
  zPreprocessorListResponse,
  zTaskResponse
} from '@generated/api/zod';
import { EMPTY, Observable, Subject, catchError, combineLatest, lastValueFrom, map, of, switchMap, tap } from 'rxjs';

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';

import { JCrackerBinary, JCrackerBinaryType, zCrackerBinaryTypeList } from '@models/cracker-binary.model';
import { FileType, TaskSelectFile } from '@models/file.model';
import { JHashlist } from '@models/hashlist.model';
import { CrackerBinaryId, CrackerBinaryTypeId, FileId, HashTypeId, HashlistId, PreprocessorId } from '@models/id.types';
import { JPreprocessor } from '@models/preprocessor.model';
import { JPretask } from '@models/pretask.model';
import { Filter, FilterType } from '@models/request-params.model';
import { ResponseWrapper } from '@models/response.model';
import { zNewTaskRouteData, zOptionalIdRouteParams } from '@models/routes.schema';
import { JTask } from '@models/task.model';

import { JsonAPISerializer } from '@services/api/serializer-service';
import {
  CrackerHashtypeSupportService,
  SupportedCrackerBinaryIds,
  buildUnsupportedHashtypeMessage,
  filterSupportedCrackerTypes,
  filterSupportedCrackerVersions,
  pickDefaultCrackerTypeId
} from '@services/crackers/cracker-hashtype-support.service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { RequestParamBuilder } from '@services/params/builder-implementation.service';
import { AlertService } from '@services/shared/alert.service';
import { AutoTitleService } from '@services/shared/autotitle.service';
import { UIConfigService } from '@services/shared/storage.service';
import { TaskTooltipsLevel, TooltipService } from '@services/shared/tooltip.service';

import { CheckboxColumnType } from '@components/tables/ht-table/ht-table.models';

import {
  CRACKER_TYPE_FIELD_MAPPING,
  CRACKER_VERSION_FIELD_MAPPING,
  DEFAULT_FIELD_MAPPING
} from '@src/app/core/_constants/select.config';
import {
  BenchmarkTypeOptions,
  StaticChunkingMode,
  StaticChunkingModeOptions
} from '@src/app/core/_constants/tasks.config';
import { CheatsheetComponent } from '@src/app/shared/alert/cheatsheet/cheatsheet.component';
import { SelectOption, transformSelectOptions } from '@src/app/shared/utils/forms';
import { sortByVersion } from '@src/app/shared/utils/version';
import { AttackCommandData, NewTaskForm, getNewTaskForm } from '@src/app/tasks/new-tasks/new-tasks.form';
import { NewTaskRouteKind } from '@src/app/tasks/tasks-routing.constants';
import { environment } from '@src/environments/environment';

/** Restrict the cracker selects to the hashtype of a hashlist, keeping the given type and version if possible */
interface CrackerSelectionRequest {
  /** Selected hashlist, the multiselect emits [] when it is cleared */
  hashlistId: HashlistId | number[] | null;
  /** Hashtype if known, e.g. of a copied task whose hashlist is not listed */
  hashTypeId?: HashTypeId | undefined;
  typeId: CrackerBinaryTypeId | null;
  versionId: CrackerBinaryId | null;
  /** The version is the one of a copied task, the user is told when it had to be replaced */
  copied: boolean;
}

/** Load the versions of a cracker type, keeping the preferred version if it is available */
interface CrackerVersionRequest {
  typeId: CrackerBinaryTypeId;
  preferredId: CrackerBinaryId | null;
  copied: boolean;
}

type CopyData = Pick<
  JTask,
  'skipKeyspace' | 'staticChunks' | 'chunkSize' | 'forcePipe' | 'preprocessorId' | 'preprocessorCommand'
> & {
  files: FileId[];
  hashlistId: HashlistId | null;
  crackerBinaryId: CrackerBinaryId | null;
};

/**
 * Represents the NewTasksComponent responsible for creating a new Tasks.
 */
@Component({
  selector: 'app-new-tasks',
  templateUrl: './new-tasks.component.html',
  styleUrls: ['./new-tasks.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  host: { class: 'block' },
  standalone: false
})
export class NewTasksComponent implements OnInit {
  /** Flag indicating whether data is still loading. */
  isLoading = true;

  /** Form group for the new Task. */
  form: FormGroup<NewTaskForm>;

  /** On form create show a spinner loading */
  isCreatingLoading = false;

  /** Select Options. */
  selectHashlists: SelectOption<HashlistId>[];
  selectStaticChunking = StaticChunkingModeOptions;
  selectBenchmarktype = BenchmarkTypeOptions;
  selectCrackertype: SelectOption<CrackerBinaryTypeId>[];
  selectCrackerversions: SelectOption<CrackerBinaryId>[];
  selectPreprocessor: SelectOption<PreprocessorId>[];

  // Copy Task or Preconfigured Task configuration
  copyMode = false;
  copyFiles: FileId[];
  editedIndex: number;

  /** True if no cracker binary is accessible for the current user */
  noCrackerVersionsAvailable = false;

  /** Block message when no accessible cracker version supports the hashtype of the selected hashlist */
  unsupportedHashtypeMessage: string | null = null;

  /** Accessible cracker types with their versions, null until they are loaded */
  private crackerTypes: JCrackerBinaryType[] | null = null;

  /** Loaded hashlists, to look up the hashtype of the selected one */
  private hashlists: JHashlist[] = [];

  /** Versions supporting the hashtype of the selected hashlist, null while no hashlist is selected */
  private supportedCrackerBinaryIds: SupportedCrackerBinaryIds = null;

  /** Cracker selection requests, the latest one wins and superseded support lookups are cancelled */
  private readonly crackerSelection$ = new Subject<CrackerSelectionRequest>();

  /** Version loads of a cracker type, the latest one wins and superseded requests are cancelled */
  private readonly versionRequest$ = new Subject<CrackerVersionRequest>();

  private preprocessorFiles: FileId[] = [];

  // Tooltips
  tasktip: TaskTooltipsLevel;

  // Tables File Types
  protected readonly FileType = FileType;
  protected readonly StaticChunkingMode = StaticChunkingMode;

  private formReady = false;

  private destroyRef = inject(DestroyRef);
  private changeDetectorRef = inject(ChangeDetectorRef);
  private titleService = inject(AutoTitleService);
  private tooltipService = inject(TooltipService);
  private uiService = inject(UIConfigService);
  private route = inject(ActivatedRoute);
  private alert = inject(AlertService);
  private gs = inject(GlobalService);
  private dialog = inject(MatDialog);
  private router = inject(Router);
  private crackerSupport = inject(CrackerHashtypeSupportService);

  constructor() {
    this.titleService.set(['New Task']);
  }

  /**
   * Initialize the component: subscribe to route params, build form,
   * load select options, and determine the view.
   */
  ngOnInit(): void {
    this.tasktip = this.tooltipService.getTaskTooltips();
    this.setupCrackerSelection();

    combineLatest([this.route.params, this.route.data])
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap(async ([params, data]) => {
          const { id } = zOptionalIdRouteParams.parse(params);
          this.editedIndex = id ?? NaN;
          this.copyMode = id !== undefined;
          this.buildForm();
          await this.loadSelectOptions();
          const routeKind = zNewTaskRouteData.parse(data).kind;
          await this.determineView(routeKind);
        })
      )
      .subscribe();
  }

  /**
   * Determine the view and set up the component accordingly.
   * @param kind The type of data (e.g., 'new-task', 'copy-task', 'copy-pretask').
   */
  private async determineView(kind: NewTaskRouteKind): Promise<void> {
    switch (kind) {
      case NewTaskRouteKind.CopyTask:
        await this.initForm(true);
        break;

      case NewTaskRouteKind.CopyPreTask:
        await this.initForm(false);
        break;
    }
  }

  /**
   * Builds the form for creating a Task.
   * Initializes the form controls with default or UI settings values.
   */
  buildForm(): void {
    this.form = getNewTaskForm(this.uiService);
    this.formReady = true;

    this.form.controls.crackerBinaryTypeId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((newTypeId) => {
        if (newTypeId !== null) {
          this.versionRequest$.next({ typeId: newTypeId, preferredId: null, copied: false });
        }
      });

    this.form.controls.hashlistId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((hashlistId) => {
      this.crackerSelection$.next({
        hashlistId,
        typeId: this.form.controls.crackerBinaryTypeId.value,
        versionId: this.form.controls.crackerBinaryId.value,
        copied: false
      });
    });

    this.form.controls.preprocessorId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((newValue) => {
      if (newValue === 0) {
        this.preprocessorFiles = [];
        this.form.controls.preprocessorCommand.setValue('', { emitEvent: false });
      }
      this.handleChangePreprocessor(newValue);
      // Attack command validity depends on whether a preprocessor is selected
      this.form.controls.attackCmd.updateValueAndValidity();
    });
  }

  /**
   * Loads all select options required for the form.
   */
  async loadSelectOptions(): Promise<void> {
    await Promise.all([
      this.loadHashlistSelectOptions(),
      this.loadCrackerSelectOptions(),
      this.loadPreprocessorSelectOptions()
    ]);
  }

  /**
   * Loads hashlists select options.
   */
  private async loadHashlistSelectOptions(): Promise<void> {
    const filter: Filter[] = [{ field: 'isArchived', operator: FilterType.EQUAL, value: false }];
    try {
      const response: ResponseWrapper = await lastValueFrom(
        this.gs.getAll(SERV.HASHLISTS, { filter, include: ['hashType'] })
      );
      const hashlists: JHashlist[] = new JsonAPISerializer().deserialize(response, zHashlistListResponse);
      this.hashlists = hashlists;
      this.selectHashlists = transformSelectOptions(hashlists, DEFAULT_FIELD_MAPPING);
      this.isLoading = false;
      if (!this.selectHashlists.length) {
        this.alert.showErrorMessage('You need to create a Hashlist to continue creating a Task');
      }
      this.changeDetectorRef.detectChanges();
    } catch (error) {
      console.error('Error loading hashlist select options', error);
      this.alert.showErrorMessage('Failed to load hashlists');
    }
  }

  /**
   * Loads cracker type and version select options.
   */
  private async loadCrackerSelectOptions(): Promise<void> {
    try {
      const typeResponse: ResponseWrapper = await lastValueFrom(
        this.gs.getAll(SERV.CRACKERS_TYPES, { include: ['crackerVersions'] })
      );
      const crackerTypes: JCrackerBinaryType[] = zCrackerBinaryTypeList.parse(
        new JsonAPISerializer().deserialize(typeResponse, zCrackerBinaryTypeListResponse)
      );
      const accessibleTypes = crackerTypes.filter((type) => type.crackerVersions.length > 0);
      this.crackerTypes = accessibleTypes;
      this.selectCrackertype = transformSelectOptions(accessibleTypes, CRACKER_TYPE_FIELD_MAPPING);
      this.noCrackerVersionsAvailable = accessibleTypes.length === 0;

      // the default type and version go through the cracker selection as well, so a hashlist chosen while the
      // types were loading is applied instead of being overwritten
      this.crackerSelection$.next({
        hashlistId: this.form.controls.hashlistId.value,
        typeId: null,
        versionId: null,
        copied: false
      });

      this.changeDetectorRef.detectChanges();
    } catch (error) {
      console.error('Error loading cracker options', error);
      this.alert.showErrorMessage('Failed to load cracker types or versions');
    }
  }

  /**
   * Loads preprocessor select options.
   */
  private async loadPreprocessorSelectOptions(): Promise<void> {
    try {
      const response: ResponseWrapper = await lastValueFrom(this.gs.getAll(SERV.PREPROCESSORS));
      const preprocessors: JPreprocessor[] = new JsonAPISerializer().deserialize(response, zPreprocessorListResponse);
      this.selectPreprocessor = transformSelectOptions(preprocessors, DEFAULT_FIELD_MAPPING);
      this.changeDetectorRef.detectChanges();
    } catch (error) {
      console.error('Error loading preprocessor options', error);
      this.alert.showErrorMessage('Failed to load preprocessors');
    }
  }

  /**
   * Retrieves the form data containing attack command and files.
   * @returns An object with attack command and files.
   */
  protected getFormData(): AttackCommandData {
    if (!this.formReady) return { attackCmd: '', files: [], preprocessorCommand: '' };
    return {
      attackCmd: this.form.controls.attackCmd.value,
      files: this.form.controls.files.value,
      otherFiles: this.preprocessorFiles,
      preprocessorCommand: this.form.controls.preprocessorCommand.value
    };
  }

  /**
   * Check if the current form has preprocessor enabled, otherwise dont show on table
   * @returns {boolean} True if the form is for a preprocessor task, false otherwise.
   */
  protected isPreprocessor(): boolean {
    if (!this.formReady) return false;
    return this.form.controls.preprocessorId.value !== 0;
  }

  /**
   * Updates the form based on the provided event data.
   * @param event - The event data containing attack command and files.
   */
  protected onUpdateForm(event: TaskSelectFile): void {
    if (event.type === CheckboxColumnType.CMD) {
      this.form.patchValue({
        attackCmd: event.attackCmd,
        files: event.files
      });
    } else {
      this.preprocessorFiles = event.otherFiles;
      this.form.patchValue({
        preprocessorCommand: event.attackCmd
      });
    }
  }

  /**
   * Wire the cracker selection: a hashlist restricts the cracker selects to the versions supporting its hashtype,
   * a type loads its versions. switchMap cancels superseded requests, so the latest selection always wins.
   */
  private setupCrackerSelection(): void {
    // while a lookup or version load runs, the version selected before must not be submittable
    const markVersionPending = () => this.form.controls.crackerBinaryId.markAsPending();

    this.crackerSelection$
      .pipe(
        tap(markVersionPending),
        switchMap((request) => {
          const isSelected = typeof request.hashlistId === 'number';
          const hashlist = isSelected ? this.hashlists.find((item) => item.id === request.hashlistId) : undefined;
          const hashTypeId = isSelected ? (request.hashTypeId ?? hashlist?.hashTypeId) : undefined;
          const supported$: Observable<SupportedCrackerBinaryIds> =
            hashTypeId === undefined ? of(null) : this.crackerSupport.getSupportedCrackerBinaryIds(hashTypeId);
          return supported$.pipe(
            map((supported) => ({ request, hashTypeId, description: hashlist?.hashType?.description, supported }))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(({ request, hashTypeId, description, supported }) =>
        this.applyCrackerSupport(request, supported, hashTypeId, description)
      );

    this.versionRequest$
      .pipe(
        tap(markVersionPending),
        switchMap((request) => {
          const requestParams = new RequestParamBuilder()
            .addFilter({ field: 'crackerBinaryTypeId', operator: FilterType.EQUAL, value: request.typeId })
            .create();
          return this.gs.getAll(SERV.CRACKERS, requestParams).pipe(
            map((response: ResponseWrapper) => {
              const crackers: JCrackerBinary[] = new JsonAPISerializer().deserialize(
                response,
                zCrackerBinaryListResponse
              );
              // sorted by version, not by id, so the highest version is preselected even if it was added first
              const supported = filterSupportedCrackerVersions(crackers, this.supportedCrackerBinaryIds);
              return { request, crackers: sortByVersion(supported) };
            }),
            catchError((error: unknown) => {
              console.error('Error loading cracker versions:', error);
              this.alert.showErrorMessage('Failed to load cracker versions');
              // fail closed, the version selected before belongs to another type or hashlist
              this.selectCrackerversions = [];
              this.blockCrackerVersion();
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(({ request, crackers }) => this.applyCrackerVersions(request, crackers));
  }

  /**
   * Restrict the cracker types to the ones with a supported version and load the versions of the selected type.
   * Without any supported version the selection is blocked with an explanation.
   */
  private applyCrackerSupport(
    request: CrackerSelectionRequest,
    supported: SupportedCrackerBinaryIds,
    hashTypeId: HashTypeId | undefined,
    description: string | undefined
  ): void {
    this.supportedCrackerBinaryIds = supported;
    if (this.crackerTypes === null) {
      // the initial cracker selection applies the hashlist once the types are loaded
      return;
    }

    const types = filterSupportedCrackerTypes(this.crackerTypes, supported);
    this.selectCrackertype = transformSelectOptions(types, CRACKER_TYPE_FIELD_MAPPING);
    const typeCtrl = this.form.controls.crackerBinaryTypeId;

    if (types.length === 0) {
      this.noCrackerVersionsAvailable = this.crackerTypes.length === 0;
      this.unsupportedHashtypeMessage =
        hashTypeId !== undefined && this.crackerTypes.length > 0
          ? buildUnsupportedHashtypeMessage(hashTypeId, description, supported)
          : null;
      this.selectCrackerversions = [];
      typeCtrl.patchValue(null, { emitEvent: false });
      // the alert explains the block, both selects keep their layout without the required hint, even when the user
      // opened them before
      typeCtrl.markAsUntouched();
      this.blockCrackerVersion(false);
      return;
    }

    this.unsupportedHashtypeMessage = null;
    // a type without supported versions is not selectable, use the default type instead
    const keepType = request.typeId !== null && types.some((type) => type.id === request.typeId);
    const typeId = (keepType ? request.typeId : pickDefaultCrackerTypeId(types)) as CrackerBinaryTypeId;
    typeCtrl.patchValue(typeId, { emitEvent: false });
    this.versionRequest$.next({ typeId, preferredId: request.versionId, copied: request.copied });
  }

  /**
   * Offer the loaded versions and select the preferred one if it is available, else the highest version.
   */
  private applyCrackerVersions(request: CrackerVersionRequest, crackers: JCrackerBinary[]): void {
    this.selectCrackerversions = transformSelectOptions(crackers, CRACKER_VERSION_FIELD_MAPPING);

    const versionIds = this.selectCrackerversions.map((option) => Number(option.id));
    const keepPreferred = request.preferredId !== null && versionIds.includes(request.preferredId);
    const selectedId = keepPreferred ? (request.preferredId as CrackerBinaryId) : versionIds.at(-1);
    if (request.copied && request.preferredId !== null && !keepPreferred && selectedId !== undefined) {
      this.alert.showInfoMessage(
        'The cracker version of the copied task is not accessible or does not support the hashtype of the hashlist, the latest supported version was selected instead.'
      );
    }

    const crackerCtrl = this.form.controls.crackerBinaryId;
    this.noCrackerVersionsAvailable = selectedId === undefined;
    if (selectedId !== undefined) {
      crackerCtrl.patchValue(selectedId, { emitEvent: false });
      crackerCtrl.setErrors(null);
    } else {
      this.blockCrackerVersion();
    }
  }

  /**
   * Empty the version selection and mark it invalid, so the task cannot be created
   * @param showRequiredHint  Mark the control touched, so the select shows its required hint
   */
  private blockCrackerVersion(showRequiredHint = true): void {
    const crackerCtrl = this.form.controls.crackerBinaryId;
    crackerCtrl.patchValue(null, { emitEvent: false });
    crackerCtrl.setErrors({ required: true });
    if (showRequiredHint) {
      crackerCtrl.markAsTouched();
      crackerCtrl.markAsDirty();
    } else {
      crackerCtrl.markAsUntouched();
    }
    this.changeDetectorRef.detectChanges();
  }

  /**
   * Handle the change of preprocessor ID and update the form value accordingly.
   * - Only update value when necessary to avoid recursive calls
   * @param newId
   */
  private handleChangePreprocessor(newId: number): void {
    if (newId !== this.form.controls.preprocessorId.value) {
      this.form.controls.preprocessorId.setValue(newId, { emitEvent: false });
    }
  }

  /**
   * Initialize the form based on the copied data.
   * @param isTask Determines whether the copied data is a Task or Pretask.
   */
  private async initForm(isTask: boolean): Promise<void> {
    if (!this.copyMode) return;

    const endpoint = isTask ? SERV.TASKS : SERV.PRETASKS;
    const includedResources: string[] = isTask
      ? ['hashlist', 'speeds', 'crackerBinary', 'crackerBinaryType', 'files']
      : ['pretaskFiles'];

    const requestParamBuilder = new RequestParamBuilder();
    includedResources.forEach((resource) => requestParamBuilder.addInclude(resource));
    const requestParams = requestParamBuilder.create();

    try {
      const response: ResponseWrapper = await lastValueFrom(this.gs.get(endpoint, this.editedIndex, requestParams));
      const schema = isTask ? zTaskResponse : zPreTaskResponse;
      const task: JTask | JPretask = new JsonAPISerializer().deserialize(response, schema);

      const { crackerBinaryId, hashlistId, ...copyData } = this.extractCopyData(task, isTask);
      this.copyFiles = copyData.files;

      this.form.patchValue({
        taskName: task.taskName ?? '',
        notes: `Copied from ${isTask ? 'task' : 'pretask'} id ${this.editedIndex}`,
        attackCmd: task.attackCmd,
        maxAgents: task.maxAgents,
        chunkTime: task.chunkTime,
        priority: task.priority,
        color: task.color ?? '',
        isCpuTask: task.isCpuTask,
        isSmall: task.isSmall,
        useNewBench: task.useNewBench,
        isArchived: false,
        statusTimer: task.statusTimer,
        ...copyData
      });

      // Select the copied cracker type and version where they are accessible and support the hashtype of the
      // copied hashlist. The hashlist may be archived and missing from the select, so its hashtype comes from the task.
      this.form.controls.hashlistId.setValue(hashlistId, { emitEvent: false });
      this.crackerSelection$.next({
        hashlistId,
        hashTypeId: isTask ? (task as JTask).hashlist?.hashTypeId : undefined,
        typeId: task.crackerBinaryTypeId,
        versionId: crackerBinaryId,
        copied: true
      });
    } catch (error) {
      console.error('Error initializing form with task data:', error);
      this.alert.showErrorMessage('Failed to load task for copying.');
    }
  }

  /**
   * Submits the form data and creates a new Task.
   */
  protected onSubmit(): void {
    // The required validators keep these set on a valid form. The cracker type only filters the version select.
    const {
      crackerBinaryTypeId: _crackerBinaryTypeId,
      hashlistId,
      chunkTime,
      statusTimer,
      crackerBinaryId,
      ...attributes
    } = this.form.getRawValue();

    if (
      this.form.valid &&
      hashlistId !== null &&
      chunkTime !== null &&
      statusTimer !== null &&
      crackerBinaryId !== null
    ) {
      this.isCreatingLoading = true;

      const payload = {
        ...attributes,
        hashlistId,
        chunkTime,
        statusTimer,
        crackerBinaryId,
        files: [...new Set([...attributes.files, ...this.preprocessorFiles])]
      };

      this.gs.create(SERV.TASKS, payload).subscribe({
        next: () => {
          this.alert.showSuccessMessage('New Task created');
          this.isCreatingLoading = false;
          this.router
            .navigate(['tasks/show-tasks'])
            .then((success) => {
              if (!success) {
                console.error('Navigation failed.');
              }
            })
            .catch((error) => {
              console.error('Error navigating to tasks/show-tasks:', error);
            });
        },
        error: (err) => {
          console.error('Error creating task:', err);
          this.isCreatingLoading = false;
        }
      });
    } else {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
    }
  }

  // Modal Information
  protected openHelpDialog(): void {
    this.dialog.open(CheatsheetComponent, {
      width: '840px',
      maxWidth: '90vw'
    });
  }

  /**
   * Returns values that differ between JTask and JPretask as a single object.
   */
  private extractCopyData(task: JTask | JPretask, isTask: boolean): CopyData {
    if (isTask) {
      const t = task as JTask;
      return {
        files: (t.files ?? []).map((f) => f.id),
        hashlistId: t.hashlist?.id ?? null,
        skipKeyspace: t.skipKeyspace,
        crackerBinaryId: t.crackerBinaryId,
        staticChunks: t.staticChunks,
        chunkSize: t.chunkSize,
        forcePipe: t.forcePipe,
        preprocessorId: t.preprocessorId,
        preprocessorCommand: t.preprocessorCommand
      };
    }

    const p = task as JPretask;
    return {
      files: (p.pretaskFiles ?? []).map((f) => f.id),
      hashlistId: null,
      skipKeyspace: 0,
      crackerBinaryId: null,
      staticChunks: StaticChunkingMode.NONE,
      chunkSize: environment.config.tasks.chunkSize,
      forcePipe: false,
      preprocessorId: 0,
      preprocessorCommand: ''
    };
  }
}
