/**
 * This module contains the component class to create a new hashlist
 */
import { HTTP_SKIP_ERROR_HEADER_CONFIG, HttpMethod } from '@constants/http.config';
import { zConfigResponse, zGetAccessGroupsHelperApiResponse, zHashTypeListResponse } from '@generated/api/zod';
import { firstValueFrom, lastValueFrom } from 'rxjs';

import { HttpHeaders } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { JAccessGroup } from '@models/access-group.model';
import { JConfig } from '@models/configs.model';
import { ServerImportFile } from '@models/file.model';
import { JHashtype } from '@models/hashtype.model';
import { AccessGroupId, HashTypeId } from '@models/id.types';
import { ResponseWrapper } from '@models/response.model';

import { JsonAPISerializer } from '@services/api/serializer-service';
import { UploadTUSService } from '@services/files/files_tus.service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';
import { AutoTitleService } from '@services/shared/autotitle.service';

import {
  HCCAPX_PMKID_HASH_TYPE_IDS,
  HashListFormat,
  HashListFormatOptions,
  HashSource,
  HashSourceOptions,
  HashcatBrainFeatureOptions
} from '@src/app/core/_constants/hashlist.config';
import { ACCESS_GROUP_FIELD_MAPPING, HASHTYPE_FIELD_MAPPING } from '@src/app/core/_constants/select.config';
import { FileSizePipe } from '@src/app/core/_pipes/file-size.pipe';
import { NewHashlistForm, getNewHashlistForm } from '@src/app/hashlists/new-hashlist/new-hashlist.form';
import { HashtypeDetectorComponent } from '@src/app/shared/hashtype-detector/hashtype-detector.component';
import { SelectOption, handleEncode, removeFakePath, transformSelectOptions } from '@src/app/shared/utils/forms';

/** Id of the server config entry that toggles hashcat brain support. */
const HASHCAT_BRAIN_ENABLE_CONFIG_ID = 66;

/** Backend error payload shape carried on a failed request. */
type WithError = { error?: { title?: string; message?: string }; message?: string };

@Component({
  selector: 'app-new-hashlist',
  templateUrl: './new-hashlist.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [FileSizePipe],
  standalone: false
})
export class NewHashlistComponent implements OnInit {
  private destroyRef = inject(DestroyRef);
  private changeDetectorRef = inject(ChangeDetectorRef);
  private uploadService = inject(UploadTUSService);
  private titleService = inject(AutoTitleService);
  private alert = inject(AlertService);
  private gs = inject(GlobalService);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  /** Flag indicating whether data is still loading. */
  isLoadingAccessGroups = true;
  isLoadingHashtypes = true;

  /** Form group for the new Superhashlist. */
  form: FormGroup<NewHashlistForm>;

  /** On form create show a spinner loading */
  isCreatingLoading = false;

  // Lists of Selected inputs
  selectAccessgroup: SelectOption<AccessGroupId>[];
  selectHashtypes: SelectOption<HashTypeId>[];
  selectFormat = HashListFormatOptions;
  selectSource = HashSourceOptions;
  protected readonly HashSource = HashSource;

  // Lists of Hashtypes
  hashtypes: JHashtype[] = [];

  //Hashcat Brain Mode
  brainenabled: number;
  selectFormatbrain = HashcatBrainFeatureOptions;

  // Upload Hashlists
  selectedFiles: FileList | null = null;
  fileName: string;
  uploadProgress = 0;

  serverFiles: ServerImportFile[] = [];
  serverFileOptions: SelectOption[] = [];
  isLoadingServerFiles = false;

  /**
   * Deprecation message for legacy formats
   */
  deprecationMessage =
    'HCCAPX / PMKID and binary formats are deprecated and will be removed in a future hashcat release. Please use a ' +
    'text-based hash type instead as Hashtopolis does not support the deprecated formats anymore.';

  constructor() {
    this.buildForm();
    this.titleService.set(['New Hashlist']);
  }

  /**
   * Lifecycle hook called after component initialization.
   */
  ngOnInit(): void {
    this.loadData();

    const isSaltedCtrl = this.form.controls.isSalted;
    const separatorCtrl = this.form.controls.separator;

    // Disable separator if not salted
    if (isSaltedCtrl.value) {
      separatorCtrl.enable();
    } else {
      separatorCtrl.disable();
    }

    // Check for changes and enable/disable
    isSaltedCtrl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((val: boolean) => {
      if (val) {
        separatorCtrl.enable();
      } else {
        separatorCtrl.disable();
      }
    });

    this.form.controls.sourceType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((sourceType: HashSource) => {
        if (sourceType === HashSource.IMPORT && !this.isLoadingServerFiles) {
          void this.loadServerFiles();
        }

        if (sourceType !== HashSource.UPLOAD) {
          this.selectedFiles = null;
          this.fileName = '';
          this.uploadProgress = 0;
        }
      });
  }

  /**
   * Builds the form for creating a new Hashlist.
   */
  buildForm(): void {
    this.form = getNewHashlistForm();

    //subscribe to changes to handle select salted hashes
    this.form.controls.hashTypeId.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((newvalue) => {
      if (newvalue !== null) {
        this.handleSelectedItems(newvalue);
      }
    });
  }

  /**
   * Loads data, Access Groups and Hashtypes, for the component.
   */
  loadData(): void {
    this.loadConfigs();
    this.gs
      .ghelper(SERV.HELPER, 'getAccessGroups')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response: ResponseWrapper) => {
        const accessGroups: JAccessGroup[] = new JsonAPISerializer().deserialize(
          response,
          zGetAccessGroupsHelperApiResponse
        );
        this.selectAccessgroup = transformSelectOptions(accessGroups, ACCESS_GROUP_FIELD_MAPPING);
        if (this.selectAccessgroup.length > 0 && this.form.controls.accessGroupId.value === null) {
          this.form.patchValue({ accessGroupId: this.selectAccessgroup[0].id });
        }
        this.isLoadingAccessGroups = false;
        this.changeDetectorRef.detectChanges();
      });

    this.gs
      .getAll(SERV.HASHTYPES)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response: ResponseWrapper) => {
        this.hashtypes = new JsonAPISerializer().deserialize(response, zHashTypeListResponse);
        this.selectHashtypes = transformSelectOptions(this.hashtypes, HASHTYPE_FIELD_MAPPING);
        this.isLoadingHashtypes = false;
        this.changeDetectorRef.detectChanges();
      });
  }

  get sourceType() {
    return this.form.controls.sourceType.value;
  }

  get useBrain() {
    return this.form.controls.useBrain.value;
  }

  /**
   * Load configurations
   * ToDO. id could change
   */
  loadConfigs() {
    this.gs
      .get(SERV.CONFIGS, HASHCAT_BRAIN_ENABLE_CONFIG_ID)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response: ResponseWrapper) => {
        const config: JConfig = new JsonAPISerializer().deserialize(response, zConfigResponse);
        this.brainenabled = Number(config.value);
        this.changeDetectorRef.detectChanges();
      });
  }

  /**
   * Handles the file upload process and creates the hashlist
   * @param  files - The list of files to be uploaded.
   */
  onuploadFile(files: FileList | null): void {
    if (!files || files.length === 0) {
      this.alert.showErrorMessage('Please select a hash file to upload.');
      return;
    }

    this.isCreatingLoading = true;
    // Represents the modified form data without the fake path prefix.
    const newForm = { ...this.form.getRawValue() };

    newForm.sourceData = removeFakePath(this.fileName || files[0].name);

    newForm.sourceType = HashSource.IMPORT;

    this.uploadService
      .uploadFile(files[0], files[0].name, SERV.HASHLISTS, newForm, ['/hashlists/hashlist'])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (progress) => {
          this.uploadProgress = progress;
          this.changeDetectorRef.detectChanges();
          if (this.uploadProgress === 100) {
            this.isCreatingLoading = false;
          }
        },
        error: (error) => {
          this.uploadProgress = 0;
          this.isCreatingLoading = false;
          this.alert.showErrorMessage(this.buildUploadErrorMessage(error));
          this.changeDetectorRef.detectChanges();
        }
      });
  }

  /** Show the backend reason (e.g. "too many lines") when the create fails. */
  private buildUploadErrorMessage(error: unknown): string {
    const e = (typeof error === 'object' ? error : null) as WithError | null;
    const detail = typeof error === 'string' ? error : e?.error?.title || e?.error?.message || e?.message;

    return detail ? `Failed to create Hashlist: ${detail}` : 'Failed to create Hashlist.';
  }

  /**
   * Handle Input and return file size
   * @param files List of files
   */
  onFilesSelected(files: FileList): void {
    this.selectedFiles = files;
    this.fileName = files[0].name;
  }

  async loadServerFiles(): Promise<void> {
    this.isLoadingServerFiles = true;
    this.changeDetectorRef.detectChanges();
    try {
      // Surface a single toast on failure; skip the global error dialog to avoid double messaging.
      const httpOptions = { headers: new HttpHeaders(HTTP_SKIP_ERROR_HEADER_CONFIG) };
      const response = await lastValueFrom(
        this.gs.chelper<ResponseWrapper<ServerImportFile[]>>(
          SERV.HELPER,
          'importFile',
          undefined,
          HttpMethod.GET,
          httpOptions
        )
      );
      this.serverFiles = response.meta || [];
      this.serverFileOptions = this.serverFiles.map((file) => ({ id: file.file, name: file.file }));
    } catch (error) {
      console.error('Error fetching server import files:', error);
      this.alert.showErrorMessage('Could not load files from server import directory.');
    } finally {
      this.isLoadingServerFiles = false;
      this.changeDetectorRef.detectChanges();
    }
  }

  /**
   * Create Hashlist in case without file upload
   */
  async onSubmit() {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
      return; // form invalid, stop early
    }

    const sourceType = this.form.controls.sourceType.value;

    // Validate required input based on sourceType
    if (sourceType === HashSource.UPLOAD) {
      if (!this.selectedFiles || this.selectedFiles.length === 0) {
        this.alert.showErrorMessage('Please select a hash file to upload.');
        return; // stop submission
      }
    } else if (sourceType === HashSource.PASTE) {
      const sourceData = this.form.controls.sourceData.value;
      if (!sourceData || sourceData.trim() === '') {
        this.alert.showErrorMessage('Please paste your hashes.');
        return; // stop submission
      } else if (this.form.controls.isSalted.value) {
        if (!this.form.controls.separator.value) {
          this.alert.showErrorMessage('Salt separator cannot be empty when hashes are salted!');
          return; // stop submission
        } else {
          const hashLines = sourceData.split('\n');
          for (const line of hashLines) {
            const parts = line.split(this.form.controls.separator.value);
            if (parts.length < 2) {
              this.alert.showErrorMessage(
                `Each line must contain a hash and a salt separated by '${this.form.controls.separator.value}'.`
              );
              return; // stop submission
            }
          }
        }
      }
    } else if (sourceType === HashSource.IMPORT) {
      const sourceData = this.form.controls.sourceData.value;
      if (!sourceData || sourceData.trim() === '') {
        this.alert.showErrorMessage('Please select a file from the server import directory.');
        return;
      }
    } else if (sourceType === HashSource.URL) {
      const sourceData = this.form.controls.sourceData.value;
      if (!sourceData || sourceData.trim() === '') {
        this.alert.showErrorMessage('Please provide a URL to download hashes from.');
        return;
      }
    } else {
      this.alert.showErrorMessage('Unknown source type selected.');
      return; // stop submission
    }

    // Proceed with existing logic now that input is validated
    if (sourceType === HashSource.PASTE || sourceType === HashSource.IMPORT || sourceType === HashSource.URL) {
      // the required validators keep both set on a valid form
      const { hashTypeId, accessGroupId, ...attributes } = this.form.getRawValue();

      if (hashTypeId === null || accessGroupId === null) {
        return;
      }

      const sourceData =
        sourceType === HashSource.PASTE ? handleEncode(this.form.controls.sourceData.value) : attributes.sourceData;
      const payload = { ...attributes, hashTypeId, accessGroupId, sourceData };

      // Handle the error here so we can surface the backend reason; skip the global error dialog to avoid double messaging.
      const httpOptions = { headers: new HttpHeaders(HTTP_SKIP_ERROR_HEADER_CONFIG) };

      this.isCreatingLoading = true;
      try {
        await firstValueFrom(this.gs.create(SERV.HASHLISTS, payload, httpOptions));
        this.alert.showSuccessMessage('New Hashlist created');
        this.router.navigate(['/hashlists/hashlist']);
      } catch (error) {
        console.error('Error creating Hashlist', error);
        this.alert.showErrorMessage(this.buildUploadErrorMessage(error));
      } finally {
        this.isCreatingLoading = false;
      }
    } else {
      this.onuploadFile(this.selectedFiles);
    }
  }

  // Open Modal Hashtype Detector
  openHelpDialog(): void {
    this.dialog.open(HashtypeDetectorComponent, {
      width: '720px',
      maxWidth: '90vw'
    });
  }

  /**
   * Check if the selected format is deprecated
   */
  isFormatDeprecated(formatId: number): boolean {
    return [1, 2].includes(formatId);
  }

  /**
   * Handles changes in the hashTypeId form control and adjusts form values accordingly.
   * @param hashTypeId - The new value of the hashTypeId form control.
   */
  handleSelectedItems(hashTypeId: number): void {
    const filter = this.hashtypes.filter((hashtype) => hashtype.id === hashTypeId);
    const salted = filter.length > 0 ? filter[0]['isSalted'] : false;

    if (HCCAPX_PMKID_HASH_TYPE_IDS.includes(hashTypeId)) {
      this.form.patchValue({
        format: HashListFormat.HCCAPX_PMKID,
        isSalted: salted
      });
    } else {
      this.form.patchValue({
        isSalted: salted
      });
    }
  }
}
