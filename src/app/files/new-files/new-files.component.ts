import { HttpMethod } from '@constants/http.config';
import { zGetAccessGroupsHelperApiResponse } from '@generated/api/zod';
import { catchError, firstValueFrom, forkJoin, last, lastValueFrom, map, of, tap } from 'rxjs';

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
  ViewChild,
  inject
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, Validators } from '@angular/forms';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';

import { JAccessGroup } from '@models/access-group.model';
import { FileSource, ServerImportFile } from '@models/file.model';
import { AccessGroupId } from '@models/id.types';
import { ResponseWrapper } from '@models/response.model';
import { NewFilesRouteKind, zNewFilesRouteData } from '@models/routes.schema';

import { JsonAPISerializer } from '@services/api/serializer-service';
import { UploadTUSService } from '@services/files/files_tus.service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';
import { AutoTitleService } from '@services/shared/autotitle.service';

import { ACCESS_GROUP_FIELD_MAPPING } from '@src/app/core/_constants/select.config';
import { NewFilesForm, PreparedFormData, getNewFilesForm } from '@src/app/files/new-files/new-files.form';
import { InputFileComponent } from '@src/app/shared/input/file/file.component';
import { SelectOption, transformSelectOptions } from '@src/app/shared/utils/forms';
import { formatFileSize } from '@src/app/shared/utils/util';
import { WordlistGeneratorComponent } from '@src/app/shared/wordlist-generator/wordlist-generator.component';

/** Upload tab shown on the page; the values double as the DOM ids of the tab panels. */
const NewFileTab = {
  UPLOAD: 'tab1',
  LINK: 'tab2',
  SERVER_IMPORT: 'tab3'
} as const;
type NewFileTab = (typeof NewFileTab)[keyof typeof NewFileTab];

/** Highest progress shown while a batch is in flight; 100 is reserved for the forkJoin success handler. */
const MAX_INTERMEDIATE_PROGRESS = 99;

/**
 * Aggregates per-file upload percentages into one batch percentage, weighted by file size so that a
 * finished tiny file does not dominate a large one still in flight. If every file is empty (total size 0),
 * each file counts equally. Non-finite progress values (e.g. NaN from a zero-byte TUS upload) count as 0.
 * The result is floored and capped at {@link MAX_INTERMEDIATE_PROGRESS}, so the UI only reaches 100%
 * (and shows "Upload completed!") once every upload has actually completed.
 *
 * @param progressPerFile - Upload percentage (0-100) for each file
 * @param fileSizes - Size in bytes for each file, same order as `progressPerFile`
 * @returns Batch progress in the range 0-99
 */
export function computeBatchUploadProgress(progressPerFile: readonly number[], fileSizes: readonly number[]): number {
  const totalBytes = fileSizes.reduce((sum, size) => sum + size, 0);
  const weights = totalBytes > 0 ? fileSizes : fileSizes.map(() => 1);
  const totalWeight = totalBytes > 0 ? totalBytes : fileSizes.length;
  if (totalWeight === 0) {
    return 0;
  }

  // UploadTUSService computes bytesUploaded / bytesTotal, which is NaN for a zero-byte file. NaN * 0 is still
  // NaN, so normalize non-finite values before weighting or one empty file poisons the whole batch.
  const weighted =
    progressPerFile.reduce((sum, progress, i) => sum + (Number.isFinite(progress) ? progress : 0) * weights[i], 0) /
    totalWeight;
  return Math.min(MAX_INTERMEDIATE_PROGRESS, Math.floor(weighted));
}

/** Outcome of one file in an upload batch; a failure carries the error so it can be reported per file. */
type FileUploadResult = { file: File; error?: unknown };

/**
 * Represents the NewFilesComponent responsible for creating and uploading files
 */
@Component({
  selector: 'app-new-files',
  templateUrl: './new-files.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class NewFilesComponent implements OnInit {
  /** Helper */
  formatFileSize = formatFileSize;

  /** Flag indicating whether data is still loading. */
  isLoading = true;

  /** Form group for the new File. */
  form: FormGroup<NewFilesForm>;
  submitted = false;

  /** On form create show a spinner loading */
  isCreatingLoading = false;

  /** Filtering and views. */
  filterType: number;
  viewMode: NewFileTab = NewFileTab.UPLOAD;
  protected readonly NewFileTab = NewFileTab;
  protected readonly FileSource = FileSource;
  title: string;
  redirect: string;

  // Lists of Selected inputs
  selectAccessgroup: SelectOption<AccessGroupId>[];

  // Upload files
  selectedFiles: FileList | File[] | null = null;

  @ViewChild(InputFileComponent) private fileInput?: InputFileComponent;
  fileName: string;
  uploadProgress = 0;

  // List of files available on the server in the import directory
  serverFiles: ServerImportFile[] = [];

  // Selected server files for import
  selectedServerFiles: Set<string> = new Set();

  /**
   * Component for handling new files.
   *
   * @constructor
   * @param {ChangeDetectorRef} changeDetectorRef - Reference to Angular's ChangeDetectorRef for manual change detection.
   * @param {UploadTUSService} uploadService - Service for handling file uploads using TUS protocol.
   * @param {AutoTitleService} titleService - Service for setting and managing page titles automatically.
   * @param {ActivatedRoute} route - Service for accessing the current route information.
   * @param {AlertService} alert - Service for displaying alerts to the user.
   * @param dialog
   * @param {GlobalService} gs - Service for accessing global application state.
   * @param {Router} router - Angular router service for navigating between views.
   */
  private destroyRef = inject(DestroyRef);
  private changeDetectorRef = inject(ChangeDetectorRef);
  private uploadService = inject(UploadTUSService);
  private titleService = inject(AutoTitleService);
  private route = inject(ActivatedRoute);
  private alert = inject(AlertService);
  private dialog = inject(MatDialog);
  private gs = inject(GlobalService);
  private router = inject(Router);

  constructor() {
    this.getLocation();
    this.buildForm();
    this.titleService.set([this.title]);
  }

  /**
   * Retrieves location information based on route data.
   * Sets filterType, title, and redirect properties accordingly.
   */
  getLocation() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const routeDataKind = zNewFilesRouteData.parse(data).kind;
      switch (routeDataKind) {
        case NewFilesRouteKind.NewWordlist:
          this.filterType = 0;
          this.title = 'New Wordlist';
          this.redirect = 'wordlist';
          break;

        case NewFilesRouteKind.NewRule:
          this.filterType = 1;
          this.title = 'New Rule';
          this.redirect = 'rules';
          break;

        case NewFilesRouteKind.NewOther:
          this.filterType = 2;
          this.title = 'New Other';
          this.redirect = 'other';
          break;
      }
    });
  }

  /**
   * Lifecycle hook called after component initialization.
   */
  ngOnInit() {
    void this.loadData();
  }

  /**
   * Builds the form for creating a new Hashlist.
   */
  buildForm() {
    this.form = getNewFilesForm();
    this.form.patchValue({ fileType: this.filterType });
    this.updateValidatorsBySourceType(this.form.controls.sourceType.value);
  }

  private updateValidatorsBySourceType(sourceType: FileSource): void {
    const filenameCtrl = this.form.controls.filename;
    const urlCtrl = this.form.controls.url;

    if (sourceType === FileSource.URL) {
      filenameCtrl.setValidators([Validators.required]);
      urlCtrl.setValidators([Validators.required]);
    } else {
      filenameCtrl.clearValidators();
      urlCtrl.clearValidators();
    }

    filenameCtrl.updateValueAndValidity({ emitEvent: false });
    urlCtrl.updateValueAndValidity({ emitEvent: false });
  }

  /**
   * Loads data, specifically access groups, for the component.
   */
  async loadData() {
    this.isLoading = true;

    try {
      const response: ResponseWrapper = await lastValueFrom(this.gs.ghelper(SERV.HELPER, 'getAccessGroups'));

      const accessGroups: JAccessGroup[] = new JsonAPISerializer().deserialize(
        response,
        zGetAccessGroupsHelperApiResponse
      );

      this.selectAccessgroup = transformSelectOptions(accessGroups, ACCESS_GROUP_FIELD_MAPPING);
    } catch (error) {
      console.error('Error fetching access groups:', error);
    } finally {
      this.isLoading = false;
      this.changeDetectorRef.detectChanges();
    }
  }

  /**
   * Loads the list of files available on the server in the import directory.
   */
  async loadServerFiles(): Promise<void> {
    try {
      const response = await lastValueFrom(
        this.gs.chelper<ResponseWrapper<ServerImportFile[]>>(SERV.HELPER, 'importFile', undefined, HttpMethod.GET)
      );
      this.serverFiles = response.meta || [];
      this.changeDetectorRef.detectChanges();
    } catch (error) {
      console.error('Error fetching server import files:', error);
      this.alert.showErrorMessage('Could not load files from server import directory.');
    }
  }

  /**
   * TODO: Unused until the API has a way to handle file uploads via URL
   * Handles the form submission for creating a new file.
   * Checks form validity and submits the form data to create a new file.
   * Navigates to the appropriate route upon successful creation.
   */
  async onSubmit(): Promise<void> {
    if (this.form.valid && !this.submitted) {
      const form = this.onBeforeSubmit(this.form.value as FormGroup<NewFilesForm>['value'], false);
      this.isCreatingLoading = true;
      this.submitted = true;

      if (form.status === false) {
        try {
          // Await the response from the API call
          await firstValueFrom(this.gs.create(SERV.FILES, form.update));

          // After successful creation, update form and show alert
          this.onBeforeSubmit(this.form.value, true);
          this.alert.showSuccessMessage('New File created');
          this.isCreatingLoading = false;
          this.submitted = false;

          // Navigate after successful creation
          void this.router.navigate(['/files', this.redirect]);
        } catch (error) {
          // Handle errors if needed (e.g., show an error message or log)
          this.isCreatingLoading = false;
          this.submitted = false;
          console.error('Error creating file:', error);
        }
      } else {
        this.form.markAllAsTouched();
        this.form.updateValueAndValidity();
      }
    } else {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
    }
  }

  /**
   * Prepares the form data before submission.
   * Determines source data and filename based on the selected source type.
   *
   * @param form The form data to be prepared.
   * @param status The status indicating the form's validity.
   * @returns Prepared form data.
   */
  onBeforeSubmit(form: FormGroup<NewFilesForm>['value'], status: boolean): PreparedFormData {
    const sourceType = form.sourceType || FileSource.IMPORT;
    const isUrl = sourceType === FileSource.URL;
    const fileName = isUrl ? form.filename : this.fileName;
    const sourceData = isUrl ? form.url : this.fileName;

    // Prepared form data for submission
    return {
      update: {
        filename: fileName,
        isSecret: form.isSecret,
        fileType: this.filterType,
        accessGroupId: form.accessGroupId,
        sourceType: form.sourceType,
        sourceData: sourceData
      },
      status: status
    };
  }

  /**
   * Handles the change of file upload type.
   * Updates the view mode and resets form values based on the selected type.
   *
   * @param {string} type - The selected file upload type.
   * @param {string} view - The selected view mode.
   */
  onChangeType(type: FileSource, view: NewFileTab): void {
    this.viewMode = view;
    this.form.patchValue({
      filename: '',
      accessGroupId: 1,
      sourceType: type,
      sourceData: ''
    });
    this.updateValidatorsBySourceType(type);

    if (view === NewFileTab.SERVER_IMPORT) {
      void this.loadServerFiles();
    }
  }

  /**
   * Handles the selection of files.
   * Updates the selected files and extracts the file name.
   *
   * @param {FileList} files - List of selected files.
   */

  onFilesSelected(files: FileList): void {
    this.selectedFiles = files;
    this.fileName = files[0].name;
  }

  showHelp(): void {
    const dialogRef = this.dialog.open(WordlistGeneratorComponent, {
      width: 'auto',
      maxWidth: '100vw'
    });
    dialogRef.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  /**
   * Handles the upload of files.
   * Every file is uploaded with its own payload. A failing file does not cancel the others: once all uploads have
   * settled, the component redirects if every file succeeded, and otherwise reports which files failed and keeps
   * only those selected, so a retry does not re-create files that already exist.
   *
   * @param {FileList | File[] | null} files - List of files to be uploaded.
   */
  onuploadFile(files: FileList | File[] | null): void {
    if (!files || files.length === 0) {
      this.alert.showErrorMessage('Please select a file to upload.');
      return;
    }
    const fileList = Array.from(files);

    // The backend does not store zero-byte TUS uploads, so creating their file record would fail.
    const emptyFiles = fileList.filter((file) => file.size === 0);
    if (emptyFiles.length > 0) {
      const names = emptyFiles.map((file) => file.name).join(', ');
      this.alert.showErrorMessage(
        emptyFiles.length === 1
          ? `${names} is empty and cannot be uploaded.`
          : `These files are empty and cannot be uploaded: ${names}`
      );
      return;
    }

    const baseForm = this.onBeforeSubmit(this.form.value as FormGroup<NewFilesForm>['value'], false).update;
    const progressPerFile = fileList.map(() => 0);
    const fileSizes = fileList.map((file) => file.size);
    this.isCreatingLoading = true;
    this.uploadProgress = 0;

    const uploads = fileList.map((file, index) =>
      this.uploadService
        .uploadFile(file, file.name, SERV.FILES, { ...baseForm, filename: file.name, sourceData: file.name }, null)
        .pipe(
          tap((progress) => {
            progressPerFile[index] = progress;
            this.uploadProgress = computeBatchUploadProgress(progressPerFile, fileSizes);
            this.changeDetectorRef.detectChanges();
          }),
          last(),
          map((): FileUploadResult => ({ file })),
          catchError((error: unknown) => of<FileUploadResult>({ file, error }))
        )
    );

    forkJoin(uploads)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((results) => {
        this.isCreatingLoading = false;
        const failed = results.filter((result) => 'error' in result);
        if (failed.length === 0) {
          this.uploadProgress = 100;
          void this.router.navigate(['/files', this.redirect]);
          return;
        }

        this.uploadProgress = 0;
        const remaining = failed.map((result) => result.file);
        this.selectedFiles = remaining;
        this.fileName = remaining[0].name;
        this.fileInput?.showFiles(remaining);
        this.alert.showErrorMessage(this.buildBatchErrorMessage(failed, results.length));
        this.changeDetectorRef.detectChanges();
      });
  }

  /**
   * Builds the alert for a batch with failures. A single-file batch keeps the plain message; a larger batch names
   * each failed file and says how many succeeded.
   */
  private buildBatchErrorMessage(failed: FileUploadResult[], total: number): string {
    if (total === 1) {
      return this.buildUploadErrorMessage(failed[0].error);
    }
    const details = failed.map((result) => `${result.file.name} (${this.describeUploadError(result.error)})`);
    const succeeded = total - failed.length;
    return (
      `Uploaded ${succeeded} of ${total} files. Failed: ${details.join('; ')}. ` +
      'Only the failed files are still selected; click Create to retry them.'
    );
  }

  private buildUploadErrorMessage(error: unknown): string {
    const reason = this.extractUploadErrorReason(error);
    return reason ? `Failed to upload file: ${reason}` : 'Failed to upload file.';
  }

  private describeUploadError(error: unknown): string {
    return this.extractUploadErrorReason(error) ?? 'unknown error';
  }

  /** Returns the most specific message available from a string, backend error body or Error, if any. */
  private extractUploadErrorReason(error: unknown): string | undefined {
    if (typeof error === 'string') {
      return error;
    }

    if (error && typeof error === 'object') {
      const errorObject = error as { error?: { title?: string; message?: string }; message?: string };
      return errorObject.error?.title || errorObject.error?.message || errorObject.message || undefined;
    }

    return undefined;
  }

  /**
   * Handles the submission of selected server files for import.
   * @protected
   */
  protected async onSubmitServerImport() {
    if (this.selectedServerFiles.size === 0) return;
    if (this.submitted) return;
    if (this.form.invalid) return;

    this.isCreatingLoading = true;
    this.submitted = true;

    try {
      const requests = Array.from(this.selectedServerFiles).map((file) => {
        // Build form data for each server file
        const payload = {
          filename: file,
          isSecret: this.form.value.isSecret || false,
          fileType: this.filterType,
          accessGroupId: this.form.value.accessGroupId,
          sourceType: FileSource.IMPORT, // IMPORTANT: tells backend to pick it from server import dir
          sourceData: file // some backends require this too
        };

        // POST to SERV.FILES endpoint like a normal new file
        return firstValueFrom(this.gs.create(SERV.FILES, payload));
      });

      // Wait for all imports
      await Promise.all(requests);

      this.alert.showSuccessMessage('Server files imported successfully!');
      this.selectedServerFiles.clear();
      void this.router.navigate(['/files', this.redirect]);
    } catch (error) {
      console.error('Error importing server files:', error);
      this.alert.showErrorMessage('Could not import selected files.');
    } finally {
      this.isCreatingLoading = false;
      this.submitted = false;
      this.changeDetectorRef.detectChanges();
    }
  }

  /**
   * Toggles the selection of a server file for import.
   * @param $event The checkbox change event.
   * @param file The server import file to toggle.
   * @protected
   */
  protected toggleServerFile($event: MatCheckboxChange, file: ServerImportFile) {
    if ($event.checked) {
      this.selectedServerFiles.add(file.file);
    } else {
      this.selectedServerFiles.delete(file.file);
    }
  }

  /**
   * Toggles all server files selection.
   * @param event MatCheckboxChange event
   */
  toggleSelectAll(event: MatCheckboxChange) {
    if (event.checked) {
      // Add all file names to the Set
      this.serverFiles.forEach((file) => this.selectedServerFiles.add(file.file));
    } else {
      // Clear all selections
      this.selectedServerFiles.clear();
    }
  }
}
