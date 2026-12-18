import { zAgentListResponse, zHashlistListResponse, zTaskListResponse, zUserListResponse } from '@generated/api/zod';
import { forkJoin } from 'rxjs';

import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { ThinJAgent } from '@models/agent.model';
import { JHashlist } from '@models/hashlist.model';
import { ResponseWrapper } from '@models/response.model';
import { JTask } from '@models/task.model';
import { JUser } from '@models/user.model';

import { JsonAPISerializer } from '@services/api/serializer-service';
import type { CreateAttributesOf } from '@services/api.types';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { NotificationAction, NotificationOptionsService } from '@services/notifications/notification-options.service';
import { AlertService } from '@services/shared/alert.service';
import { AutoTitleService } from '@services/shared/autotitle.service';

import { Filter } from '@src/app/account/notifications/notifications.component';

/** The actions a notification can be created for, from the spec's create body */
type NotificationSettingAction = CreateAttributesOf<typeof SERV.NOTIFICATIONS.URL>['action'];

export interface NewNotificationForm {
  action: FormControl<NotificationSettingAction | null>;
  actionFilter: FormControl<string>;
  notification: FormControl<string>;
  receiver: FormControl<string>;
  isActive: FormControl<boolean>;
}

@Component({
  selector: 'app-new-notification',
  templateUrl: './new-notification.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class NewNotificationComponent implements OnInit {
  private readonly titleService = inject(AutoTitleService);
  private readonly alert = inject(AlertService);
  private readonly gs = inject(GlobalService);
  private readonly router = inject(Router);
  private readonly options = inject(NotificationOptionsService);
  private readonly destroyRef = inject(DestroyRef);

  static readonly SUBMITLABEL = 'Save Notification';
  static readonly SUBTITLE = 'Create Notification';

  /** On form create show a spinner loading */
  isCreatingLoading = false;

  form: FormGroup<NewNotificationForm>;
  filters: Filter[];
  active = false;
  actionFilterIsRequired = false;
  allowedActions: Array<{ id: string; name: string }> = [];

  notifications: Array<{ id: string; name: string }> = [];
  actions: NotificationAction[] = [];
  optionsLoading = true;
  optionsFailed = false;
  submitLabel = NewNotificationComponent.SUBMITLABEL;
  subTitle = NewNotificationComponent.SUBTITLE;
  private readonly objectServices = {
    Agent: SERV.AGENTS,
    Task: SERV.TASKS,
    Hashlist: SERV.HASHLISTS,
    User: SERV.USERS
  };

  constructor() {
    this.titleService.set(['New Notification']);
  }

  /**
   * Initializes the form for creating a new notification.
   */
  ngOnInit(): void {
    this.createForm();
    forkJoin({ actions: this.options.getActions(), channels: this.options.getChannels() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ actions, channels }) => {
          this.actions = actions;
          this.allowedActions = actions
            .filter((action) => action.allowed)
            .map(({ action }) => ({ id: action, name: action }));
          this.notifications = channels.map((name) => ({ id: name, name }));
          this.optionsLoading = false;
        },
        error: () => {
          this.optionsLoading = false;
          this.optionsFailed = true;
          this.alert.showErrorMessage('Could not load notification options');
        }
      });
  }

  /**
   * Creates the form for creating a new notification.
   * Initializes form controls with default values and validators.
   */
  createForm(): void {
    this.form = new FormGroup<NewNotificationForm>({
      action: new FormControl<NotificationSettingAction | null>(null, [Validators.required]),
      actionFilter: new FormControl<string>('', { nonNullable: true }),
      notification: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
      receiver: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
      isActive: new FormControl<boolean>(true, { nonNullable: true })
    });

    //subscribe to changes to handle select trigger actions
    this.form.controls.action.valueChanges.subscribe((newvalue) => {
      if (newvalue !== null) {
        this.changeAction(newvalue);
      }
    });
  }

  /**
   * Handles the change of action for creating a new notification.
   * Updates the available filters based on the selected action.
   *
   * @param {string} action - The selected action.
   */
  changeAction(action: string): void {
    this.resetActionFilter();
    this.filters = [];
    const objectType = this.actions.find((item) => item.action === action)?.objectType;
    const path = objectType && objectType !== 'NONE' ? this.objectServices[objectType] : null;
    if (path) {
      this.active = true;
      this.actionFilterIsRequired = true;
      this.form.controls.actionFilter.setValue('ALL');
      this.filters = [{ id: 'ALL', name: 'All' }];

      // set required validator now that control is visible
      const ctrl = this.form.controls.actionFilter;
      ctrl.setValidators([Validators.required]);
      ctrl.updateValueAndValidity();

      this.gs
        .getAll(path)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((response: ResponseWrapper) => {
          let _filters: Filter[] = [];

          if (path === SERV.AGENTS) {
            const agents = new JsonAPISerializer().deserialize(response, zAgentListResponse) as ThinJAgent[];
            _filters = agents.map((a) => ({ id: a.id, name: a.agentName }));
          } else if (path === SERV.TASKS) {
            const tasks: JTask[] = new JsonAPISerializer().deserialize(response, zTaskListResponse);
            _filters = tasks.map((t) => ({ id: t.id, name: t.taskName ?? '' }));
          } else if (path === SERV.USERS) {
            const users: JUser[] = new JsonAPISerializer().deserialize(response, zUserListResponse);
            _filters = users.map((u) => ({ id: u.id, name: u.name }));
          } else if (path === SERV.HASHLISTS) {
            const hashlists: JHashlist[] = new JsonAPISerializer().deserialize(response, zHashlistListResponse);
            _filters = hashlists.map((h) => ({ id: h.id, name: h.name }));
          }

          if (this.form.controls.action.value === action) {
            this.filters = [{ id: 'ALL', name: 'All' }, ..._filters];
          }
        });
    } else {
      this.active = false;
      this.actionFilterIsRequired = false;
      this.resetActionFilter();
    }
  }

  /**
   * Resets the action filter control by clearing validators, resetting the value, and updating validity.
   */
  resetActionFilter(): void {
    const ctrl = this.form.controls.actionFilter;
    ctrl.clearValidators();
    ctrl.setValue('');
    ctrl.updateValueAndValidity();
  }

  /**
   * Submits the form to create a new notification.
   * Sends a request to the server and navigates on success.
   */
  onSubmit(): void {
    this.form.patchValue({
      actionFilter: String(this.form.controls.actionFilter.value)
    });
    const { action, ...attributes } = this.form.getRawValue();

    if (this.form.valid && !this.optionsLoading && !this.optionsFailed && action !== null) {
      this.isCreatingLoading = true;
      this.gs
        .create(SERV.NOTIFICATIONS, { ...attributes, action })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.alert.showSuccessMessage('New Notification created');
            this.isCreatingLoading = false;
            void this.router.navigate(['/account/notifications']);
          },
          error: (err) => {
            console.error('Error creating new notification', err);
            this.isCreatingLoading = false;
          }
        });
    } else {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
    }
  }
}
