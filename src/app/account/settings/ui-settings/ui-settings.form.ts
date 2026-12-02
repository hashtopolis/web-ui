import { DateFormat, TimeFormat, browserDateFormat, browserTimeFormat } from '@constants/settings.config';

import { FormControl, FormGroup, Validators } from '@angular/forms';

import { BuiltInTheme, Layout, Theme } from '@models/config-ui.model';

/**
 * Type definition for the UI Settings Form.
 */
export type UiSettingsForm = {
  dateFmt: FormControl<DateFormat>;
  timeFmt: FormControl<TimeFormat>;
  layout: FormControl<Layout>;
  theme: FormControl<Theme>;
  refreshPage: FormControl<boolean>;
  refreshInterval: FormControl<number>;
  agentOnlineThreshold: FormControl<number>;
};

/**
 * FormGroup for UI Settings.
 */
export class UiSettingsFormGroup extends FormGroup<UiSettingsForm> {
  static readonly REFRESH_INTERVAL_MIN = 5; // 5 seconds
  static readonly REFRESH_INTERVAL_MAX = 300; // 5 minutes
  static readonly AGENT_ONLINE_THRESHOLD_MIN = 1;
  static readonly AGENT_ONLINE_THRESHOLD_MAX = 86400;

  constructor() {
    super({
      dateFmt: new FormControl<DateFormat>(browserDateFormat(), { nonNullable: true }),
      timeFmt: new FormControl<TimeFormat>(browserTimeFormat(), { nonNullable: true }),
      layout: new FormControl<Layout>('fixed', { nonNullable: true }),
      theme: new FormControl<Theme>(BuiltInTheme.SYSTEM, { nonNullable: true }),
      refreshPage: new FormControl<boolean>(false, { nonNullable: true }),
      agentOnlineThreshold: new FormControl<number>(120, {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.min(UiSettingsFormGroup.AGENT_ONLINE_THRESHOLD_MIN),
          Validators.max(UiSettingsFormGroup.AGENT_ONLINE_THRESHOLD_MAX),
          Validators.pattern(/^[0-9]+$/)
        ]
      }),
      refreshInterval: new FormControl<number>(UiSettingsFormGroup.REFRESH_INTERVAL_MIN, {
        nonNullable: true,
        validators: [
          Validators.min(UiSettingsFormGroup.REFRESH_INTERVAL_MIN),
          Validators.max(UiSettingsFormGroup.REFRESH_INTERVAL_MAX)
        ]
      })
    });
  }
}
