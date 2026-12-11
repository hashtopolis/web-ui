/**
 * This module contains form definitions for creating new files (dictionaries, rules, etc.)
 */

import { FormControl, FormGroup, Validators } from '@angular/forms';

import { FileSource, FileType } from '@models/file.model';
import { AccessGroupId } from '@models/id.types';

/**
 * Interface definition for NewFilesForm
 */
export interface NewFilesForm {
  filename: FormControl<string>;
  isSecret: FormControl<boolean>;
  fileType: FormControl<FileType | null>;
  accessGroupId: FormControl<AccessGroupId>;
  sourceType: FormControl<FileSource>;
  sourceData: FormControl<string>;
  url: FormControl<string>;
}

/**
 * Interface for prepared form data used handled in onBeforeSubmit method
 */
export interface PreparedFormData {
  update: {
    filename: string;
    isSecret: boolean;
    fileType: FileType;
    accessGroupId: AccessGroupId;
    sourceType: FileSource;
    sourceData: string;
  };
  status: boolean;
}

/**
 * Get empty instance of NewFilesForm
 */
export const getNewFilesForm = () => {
  return new FormGroup<NewFilesForm>({
    filename: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    isSecret: new FormControl<boolean>(true, { nonNullable: true }),
    fileType: new FormControl<FileType | null>(null),
    accessGroupId: new FormControl<number>(1, { nonNullable: true }),
    sourceType: new FormControl<FileSource>(FileSource.IMPORT, { nonNullable: true }),
    sourceData: new FormControl<string>('', { nonNullable: true }),
    url: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] })
  });
};
