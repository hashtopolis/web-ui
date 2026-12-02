import { of } from 'rxjs';
import type { MockedObject } from 'vitest';

import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';

import { UIConfig, uiConfigDefault } from '@models/config-ui.model';
import { UiSettings } from '@models/config-ui.schema';

import { ReloadService } from '@services/reload.service';
import { AlertService } from '@services/shared/alert.service';
import { UIConfigService } from '@services/shared/storage.service';
import { RuntimeThemeOption, ThemeCatalogService } from '@services/shared/theme-catalog.service';
import { LocalStorageService } from '@services/storage/local-storage.service';

import { UiSettingsComponent } from '@src/app/account/settings/ui-settings/ui-settings.component';
import { ButtonsModule } from '@src/app/shared/buttons/buttons.module';
import { InputModule } from '@src/app/shared/input/input.module';
import { PageTitleModule } from '@src/app/shared/page-headers/page-title.module';
import { TableModule } from '@src/app/shared/table/table-actions.module';

describe('UiSettingsComponent', () => {
  let component: UiSettingsComponent;
  let fixture: ComponentFixture<UiSettingsComponent>;
  let alertService: AlertService;
  let mockReloadService: MockedObject<ReloadService>;
  let mockLocalStorageService: MockedObject<LocalStorageService<UIConfig>>;
  let mockThemeCatalogService: MockedObject<ThemeCatalogService>;

  const mockThemes: RuntimeThemeOption[] = [
    { value: 'system', description: 'System', icon: 'brightness_6', source: 'builtin', isDark: false },
    { value: 'light', description: 'Light Mode', icon: 'light_mode', source: 'builtin', isDark: false },
    { value: 'dark', description: 'Dark Mode', icon: 'dark_mode', source: 'builtin', isDark: true }
  ];

  const mockModifiedUIConfig = {
    layout: 'full',
    theme: 'dark',
    dateFmt: 'yyyy-MM-dd',
    timeFmt: '12h',
    refreshPage: true,
    refreshInterval: 10
  } as UIConfig;

  beforeEach(async () => {
    mockReloadService = {
      reloadPage: vi.fn().mockName('ReloadService.reloadPage')
    };
    mockLocalStorageService = {
      getItem: vi.fn().mockName('LocalStorageService.getItem'),
      setItem: vi.fn().mockName('LocalStorageService.setItem')
    } as MockedObject<LocalStorageService<UIConfig>>;
    // Clone like the real service does: onSubmit() mutates this object in place.
    mockLocalStorageService.getItem.mockReturnValue(structuredClone(uiConfigDefault));
    mockThemeCatalogService = {
      getThemes: vi.fn().mockName('ThemeCatalogService.getThemes')
    } as MockedObject<ThemeCatalogService>;
    mockThemeCatalogService.getThemes.mockReturnValue(of(mockThemes));

    await TestBed.configureTestingModule({
      declarations: [UiSettingsComponent],
      imports: [
        MatSelectModule,
        ReactiveFormsModule,
        PageTitleModule,
        TableModule,
        MatSelectModule,
        MatIconModule,
        MatTooltipModule,
        ButtonsModule,
        InputModule
      ],
      providers: [
        { provide: ReloadService, useValue: mockReloadService },
        { provide: LocalStorageService, useValue: mockLocalStorageService },
        { provide: UIConfigService, useValue: { getUISettings: vi.fn().mockReturnValue({ statustimer: 5 }) } },
        { provide: ThemeCatalogService, useValue: mockThemeCatalogService }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
    fixture = TestBed.createComponent(UiSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    alertService = TestBed.inject(AlertService);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('warns for thresholds that do not allow for reporting and request latency, not just refreshes', () => {
    const warning = () => fixture.nativeElement.querySelector('[data-testid="connectivity-threshold-warning"]');
    const { refreshInterval, agentOnlineThreshold } = component.form.controls;
    refreshInterval.setValue(10);
    agentOnlineThreshold.setValue(11);
    fixture.detectChanges();
    expect(warning().textContent).toContain('above 20 seconds');
    agentOnlineThreshold.setValue(21);
    fixture.detectChanges();
    expect(warning()).toBeNull();
    vi.mocked(TestBed.inject(UIConfigService).getUISettings).mockReturnValue({ statustimer: 30 } as UiSettings);
    fixture.detectChanges();
    expect(warning().textContent).toContain('above 45 seconds');
    for (const invalid of [0, -1, 1.5, 86401, NaN]) {
      agentOnlineThreshold.setValue(invalid);
      fixture.detectChanges();
      expect(warning()).toBeNull();
    }
    vi.mocked(TestBed.inject(UIConfigService).getUISettings).mockReturnValue(null);
    agentOnlineThreshold.setValue(11);
    fixture.detectChanges();
    expect(warning().textContent).toContain('above 20 seconds');
  });

  it('does not overwrite a threshold changed in another tab when saving an unrelated setting', () => {
    component.util.updateSettings({ agentOnlineThreshold: 60 });
    component.form.controls.layout.setValue('full');
    component.onSubmit();
    expect(component.util.getSetting('agentOnlineThreshold')).toBe(60);
    expect(component.util.getSetting('layout')).toBe('full');
  });

  it('should initialize form with default values', () => {
    expect(component.form).toBeDefined();
    expect(component.form.controls.dateFmt).toBeDefined();
    expect(component.form.controls.timeFmt).toBeDefined();
    expect(component.form.controls.layout).toBeDefined();
    expect(component.form.controls.theme).toBeDefined();
    expect(component.form.controls.refreshPage).toBeDefined();
    expect(component.form.controls.refreshInterval).toBeDefined();
    expect(component.form.controls.agentOnlineThreshold.value).toBe(120);
  });

  it('rejects invalid connectivity thresholds without saving or reloading', () => {
    const control = component.form.controls.agentOnlineThreshold;
    for (const invalid of [0, -1, 1.5, 86401]) {
      control.setValue(invalid);
      expect(component.form.valid).toBe(false);
    }
    component.onSubmit();
    expect(mockLocalStorageService.setItem).not.toHaveBeenCalled();
    expect(mockReloadService.reloadPage).not.toHaveBeenCalled();
    control.setValue(120);
    expect(component.form.valid).toBe(true);
  });

  it('should call updateForm and patch form values', () => {
    vi.spyOn(component.util, 'config').mockReturnValue({
      ...uiConfigDefault,
      dateFmt: 'dd/MM/yyyy',
      timeFmt: '24h',
      layout: 'fixed',
      theme: 'dark'
    } as UIConfig);

    component.loadSettings();

    expect(component.form.controls.dateFmt.value).toBe('dd/MM/yyyy');
    expect(component.form.controls.timeFmt.value).toBe('24h');
    expect(component.form.controls.layout.value).toBe('fixed');
    expect(component.form.controls.theme.value).toBe('dark');
  });

  it('should show info message on submit, if values have changed', () => {
    component.form.controls.dateFmt.patchValue(mockModifiedUIConfig.dateFmt);
    component.form.controls.timeFmt.patchValue(mockModifiedUIConfig.timeFmt);
    component.form.controls.layout.patchValue(mockModifiedUIConfig.layout);
    component.form.controls.theme.patchValue(mockModifiedUIConfig.theme);
    component.form.controls.refreshPage.patchValue(mockModifiedUIConfig.refreshPage);
    component.form.controls.refreshInterval.patchValue(mockModifiedUIConfig.refreshInterval);

    vi.spyOn(alertService, 'showInfoMessage').mockReturnValue(undefined);

    const button = fixture.nativeElement.querySelector('[data-testid="button-submit"]').querySelector('button');
    button.click();

    expect(mockLocalStorageService.setItem).toHaveBeenCalledWith(
      'ui-config',
      expect.objectContaining(mockModifiedUIConfig),
      0,
      expect.anything()
    );
    expect(alertService.showInfoMessage).toHaveBeenCalledWith('Reloading settings ...');
    expect(mockReloadService.reloadPage).toHaveBeenCalled();
  });

  it('should show "No changes were saved", if nothing changed', () => {
    vi.spyOn(component.util, 'updateSettings').mockReturnValue(0);
    vi.spyOn(alertService, 'showInfoMessage').mockReturnValue(undefined);

    const button = fixture.nativeElement.querySelector('[data-testid="button-submit"]').querySelector('button');
    button.click();

    expect(component.util.updateSettings).toHaveBeenCalledWith({});
    expect(mockLocalStorageService.setItem).not.toHaveBeenCalled();
    expect(alertService.showInfoMessage).toHaveBeenCalledWith('No changes were saved');
    expect(mockReloadService.reloadPage).toHaveBeenCalled();
  });
});
