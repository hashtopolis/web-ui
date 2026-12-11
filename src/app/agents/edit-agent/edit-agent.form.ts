/**
 * This module contains form definitions for the Edit agent page.
 */
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { TaskId, UserId } from '@models/id.types';

import { IgnoreErrors } from '@src/app/core/_constants/agentsc.config';

/**
 * Form to edit an agent
 */
export interface EditAgentForm {
  isActive: FormControl<boolean>;
  userId: FormControl<UserId | null>;
  agentName: FormControl<string>;
  cpuOnly: FormControl<boolean>;
  cmdPars: FormControl<string>;
  ignoreErrors: FormControl<IgnoreErrors>;
  isTrusted: FormControl<boolean>;
}

/**
 * Form to update an agent's assignment to a task
 */
export interface UpdateAssignmentForm {
  taskId: FormControl<TaskId | null>;
}

/**
 * Get empty EditAgentForm
 * @returns Empty Instance of EditAgentForm
 */
export const getEditAgentForm = (readonly: boolean = false) => {
  return new FormGroup<EditAgentForm>({
    isActive: new FormControl<boolean>(
      { value: false, disabled: readonly },
      { nonNullable: true, validators: [Validators.required] }
    ),
    userId: new FormControl<number | null>({ value: null, disabled: readonly }),
    agentName: new FormControl<string>(
      { value: '', disabled: readonly },
      { nonNullable: true, validators: [Validators.required] }
    ),
    cpuOnly: new FormControl<boolean>({ value: false, disabled: readonly }, { nonNullable: true }),
    cmdPars: new FormControl<string>({ value: '', disabled: readonly }, { nonNullable: true }),
    ignoreErrors: new FormControl<IgnoreErrors>({ value: IgnoreErrors.NO, disabled: readonly }, { nonNullable: true }),
    isTrusted: new FormControl<boolean>({ value: false, disabled: readonly }, { nonNullable: true })
  });
};

/**
 * Get empty instance of updateAssignmentForm
 */
export const getUpdateAssignmentForm = (readonly: boolean = false) => {
  return new FormGroup<UpdateAssignmentForm>({
    taskId: new FormControl<number | null>({ value: null, disabled: readonly })
  });
};
