import { DateFormat, Setting, TimeFormat, dateFormats, layouts, themes, timeFormats } from '@constants/settings.config';

import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';

import { BuiltInTheme } from '@models/config-ui.model';

import { ReloadService } from '@services/reload.service';
import { AlertService } from '@services/shared/alert.service';
import { UIConfigService } from '@services/shared/storage.service';
import { RuntimeThemeOption, ThemeCatalogService } from '@services/shared/theme-catalog.service';
import { UiSettingsService } from '@services/shared/ui-settings.service';

import { UiSettingsFormGroup } from '@src/app/account/settings/ui-settings/ui-settings.form';
import { TimePrecision, dateTimeFormat, formatDate } from '@src/app/shared/utils/datetime';

@Component({
  selector: 'app-ui-settings',
  templateUrl: './ui-settings.component.html',
  styleUrls: ['./ui-settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class UiSettingsComponent implements OnInit {
  private alertService = inject(AlertService);
  private reloadService = inject(ReloadService);
  private themeCatalog = inject(ThemeCatalogService);
  private serverConfig = inject(UIConfigService);

  form = new UiSettingsFormGroup();
  util = inject(UiSettingsService);

  pageTitle = 'UI Settings';

  /** On form update show a spinner loading */
  isUpdatingLoading = false;

  dateFormats: Setting<DateFormat>[] = dateFormats;
  timeFormats: Setting<TimeFormat>[] = timeFormats;
  layouts: Setting[] = layouts;
  themes: RuntimeThemeOption[] = themes.map((theme) => ({
    ...theme,
    icon: 'palette',
    source: 'builtin',
    isDark: theme.value === BuiltInTheme.DARK
  }));

  private readonly previewDate = new Date();
  private initialFormValues = this.form.getRawValue();

  // Advisory only: actual reporting intervals can differ by task or agent. Leave room for
  // request latency and second-resolution server timestamps without changing valid input limits.
  get connectivityThresholdGuidance(): number {
    const statusTimer = this.serverConfig.getUISettings()?.statustimer ?? 0;
    const reportingAllowance = Number.isFinite(statusTimer) && statusTimer > 0 ? statusTimer : 5;
    return Math.ceil(this.form.controls.refreshInterval.value + reportingAllowance + 5);
  }

  get showConnectivityThresholdWarning(): boolean {
    const { agentOnlineThreshold, refreshInterval } = this.form.controls;
    return (
      agentOnlineThreshold.valid &&
      refreshInterval.valid &&
      agentOnlineThreshold.value <= this.connectivityThresholdGuidance
    );
  }

  get datePreview(): string {
    return formatDate(this.previewDate, this.form.controls.dateFmt.value);
  }

  get dateTimePreview(): string {
    return formatDate(
      this.previewDate,
      dateTimeFormat(this.form.controls.dateFmt.value, this.form.controls.timeFmt.value, TimePrecision.SECONDS)
    );
  }

  ngOnInit(): void {
    this.themeCatalog.getThemes().subscribe((themeOptions) => {
      this.themes = themeOptions;
    });
    this.loadSettings();
  }

  /**
   * Patch the form with the current UI settings.
   */
  loadSettings(): void {
    const config = this.util.config();
    this.form.patchValue({
      dateFmt: config.dateFmt,
      timeFmt: config.timeFmt,
      layout: config.layout,
      theme: config.theme,
      refreshPage: config.refreshPage,
      refreshInterval: config.refreshInterval,
      agentOnlineThreshold: config.agentOnlineThreshold
    });
    this.initialFormValues = this.form.getRawValue();
  }

  /**
   * Handles form submission to update UI settings.
   * Updates the settings and shows an alert message.
   */
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.isUpdatingLoading = true;

    // Save only edits made in this form, not stale values loaded before another tab saved.
    const values = this.form.getRawValue();
    const patch = Object.fromEntries(
      Object.entries(values).filter(([key, value]) => value !== this.initialFormValues[key as keyof typeof values])
    );
    const changedValues = this.util.updateSettings(patch);
    const message = changedValues > 0 ? 'Reloading settings ...' : 'No changes were saved';

    this.alertService.showInfoMessage(message);
    this.isUpdatingLoading = false;

    this.reloadService.reloadPage();
  }

  protected readonly UiSettingsFormGroup = UiSettingsFormGroup;
}
