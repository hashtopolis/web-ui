import { BehaviorSubject, Observable, Subject, fromEvent, of } from 'rxjs';
import { filter, map, startWith } from 'rxjs/operators';
import { z } from 'zod';

import { DOCUMENT, Inject, Injectable, InjectionToken, Renderer2, RendererFactory2 } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { BuiltInTheme } from '@models/config-ui.model';

const themeSchema = z.string().min(1);

/** Local-storage key the selected theme is persisted under. */
export const THEME_STORAGE_KEY = 'theme';

export type ThemeLoader = () => Observable<string | null>;
export type ThemeSaver = (theme: string | null) => void;

export const THEME_LOADER: InjectionToken<ThemeLoader> = new InjectionToken<ThemeLoader>('', {
  factory(): ThemeLoader {
    return () => {
      if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
        return of(null);
      }
      return fromEvent<StorageEvent>(window, 'storage').pipe(
        filter((event: StorageEvent) => event.key === THEME_STORAGE_KEY),
        map((event: StorageEvent): string | null => event.newValue),
        startWith<string | null>(localStorage.getItem(THEME_STORAGE_KEY, themeSchema) ?? null)
      );
    };
  }
});

/**
 * A function that saves the theme.
 * Defaults to saving to local storage with the key `theme`.
 */
export const THEME_SAVER: InjectionToken<ThemeSaver> = new InjectionToken<ThemeSaver>('', {
  factory(): ThemeSaver {
    return (theme) => {
      if (typeof localStorage === 'undefined') {
        return;
      }
      if (theme) {
        localStorage.setItem(THEME_STORAGE_KEY, theme, themeSchema);
      } else {
        localStorage.removeItem(THEME_STORAGE_KEY);
      }
    };
  }
});

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private _theme = new BehaviorSubject<string | null>(null);
  private readonly supportedThemeClasses = ['light-theme', 'dark-theme'];
  private readonly customThemeHrefs = new Map<string, string>();
  private readonly darkThemes = new Set<string>([BuiltInTheme.DARK]);
  private readonly systemThemeMediaQuery: MediaQueryList | null;
  private activeThemeClass: string | null = null;
  private themePreference: string | null = null;

  public get current(): string {
    return this.resolveTheme(this.storedPreference()) ?? BuiltInTheme.LIGHT;
  }

  public set current(value: string) {
    localStorage.setItem(THEME_STORAGE_KEY, value, themeSchema);
    this.themePreference = value;
    this._theme.next(this.resolveTheme(value));
  }

  private readonly style: HTMLLinkElement;

  private renderer: Renderer2;

  constructor(
    rendererFactory: RendererFactory2,
    @Inject(DOCUMENT) private document: Document,
    @Inject(THEME_LOADER) private loadHandler: ThemeLoader,
    @Inject(THEME_SAVER) private saveHandler: ThemeSaver
  ) {
    this.systemThemeMediaQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    if (this.systemThemeMediaQuery) {
      fromEvent<MediaQueryListEvent>(this.systemThemeMediaQuery, 'change')
        .pipe(takeUntilDestroyed())
        .subscribe((event) => {
          if ((this.themePreference ?? this.storedPreference()) === BuiltInTheme.SYSTEM) {
            this._theme.next(event.matches ? BuiltInTheme.DARK : BuiltInTheme.LIGHT);
          }
        });
    }

    // Loaded themes are only applied, not saved again: they already come from storage, and writing
    // them back from every tab that receives a `storage` event would race the tab that changed them.
    loadHandler().subscribe((theme) => this.applyPreference(theme));

    this.renderer = rendererFactory.createRenderer(null, null);

    this.style = document.createElement('link');
    this.style.rel = 'stylesheet';
    document.head.appendChild(this.style);

    this._theme.subscribe((theme) => {
      this.renderer.addClass(document.body, 'theme-no-transition');

      this.supportedThemeClasses.forEach((className) => {
        this.renderer.removeClass(document.body, className);
      });

      if (this.activeThemeClass) {
        this.renderer.removeClass(document.body, this.activeThemeClass);
      }

      if (theme) {
        document.body.setAttribute('data-theme', theme);
        this.activeThemeClass = `${theme}-theme`;
        this.renderer.addClass(document.body, this.activeThemeClass);
      } else {
        document.body.removeAttribute('data-theme');
        this.activeThemeClass = null;
      }

      const customThemeHref = theme ? this.customThemeHrefs.get(theme) : undefined;
      if (customThemeHref) {
        this.style.href = customThemeHref;
      } else {
        this.style.removeAttribute('href');
      }

      this.reEnableTransitions();
    });
  }

  setCustomThemes(themes: Array<{ value: string; href?: string; isDark?: boolean }>): void {
    this.customThemeHrefs.clear();
    this.darkThemes.clear();
    this.darkThemes.add(BuiltInTheme.DARK);

    for (const theme of themes) {
      if (theme.href) {
        this.customThemeHrefs.set(theme.value, theme.href);
      }
      if (theme.isDark) {
        this.darkThemes.add(theme.value);
      }
    }

    this._theme.next(this._theme.getValue());
  }

  /**
   * @param theme the theme to test, defaulting to the active theme
   * @return whether the theme uses a dark color scheme (built-in `dark` or a custom theme flagged dark)
   */
  isDark(theme: string | null = this.theme ?? this.current): boolean {
    const effectiveTheme = theme === BuiltInTheme.SYSTEM ? this.resolveTheme(theme) : theme;
    return !!effectiveTheme && this.darkThemes.has(effectiveTheme);
  }

  /**
   * @return an observable emitting whether the active theme is dark, updating on theme changes
   */
  get isDarkMode$(): Observable<boolean> {
    return this._theme.pipe(map((theme) => this.isDark(theme ?? this.current)));
  }

  /**
   * Re-enable CSS transitions after the new theme has painted, so a theme switch lands in a single
   * repaint instead of animating every transitioned element (e.g. table rows) over its transition
   * duration.
   */
  private reEnableTransitions(): void {
    if (typeof requestAnimationFrame === 'undefined') {
      this.renderer.removeClass(this.document.body, 'theme-no-transition');
      return;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.renderer.removeClass(this.document.body, 'theme-no-transition');
      });
    });
  }

  /**
   * @return a subject representing the currently active theme
   */
  get theme$(): Subject<string | null> {
    return this._theme;
  }

  /**
   * The active theme as applied to the document. A `system` preference is resolved to `light` or
   * `dark`, so this is not always the value that was set: read {@link preference} for that, and never
   * assign this value back to {@link theme}, as that would replace a `system` preference with a
   * fixed theme.
   *
   * @return the resolved active theme
   */
  get theme(): string | null {
    return this._theme.getValue();
  }

  /**
   * Sets and saves the theme preference.
   *
   * @param value
   *  the new theme preference; `system` follows the operating system's color scheme
   */
  set theme(value: string | null) {
    // Save first: subscribers that fall back to `current` (e.g. `isDarkMode$` for a `null` theme) read
    // the stored preference while handling the emission, so it must already be up to date.
    this.saveHandler(value);
    this.applyPreference(value);
  }

  /**
   * The theme preference this service currently applies, which may be `system`, unlike the resolved
   * {@link theme}. It is only the last value applied here and can lag behind the saved setting (for
   * example it is `null` after another tab removes the `theme` key); code that needs the user's saved
   * choice should read `UiSettingsService.getSetting('theme')` instead.
   *
   * @return the theme preference currently applied, or `null` if none is
   */
  get preference(): string | null {
    return this.themePreference;
  }

  /**
   * Activates a theme preference without persisting it.
   *
   * @param value the theme preference, `system` following the operating system
   */
  private applyPreference(value: string | null): void {
    this.themePreference = value;
    this._theme.next(this.resolveTheme(value));
  }

  /**
   * @return the persisted theme preference, falling back to the system theme when none is stored
   */
  private storedPreference(): string {
    const storedPreference = localStorage.getItem(THEME_STORAGE_KEY, themeSchema);
    return typeof storedPreference === 'string' ? storedPreference : BuiltInTheme.SYSTEM;
  }

  private resolveTheme(theme: string | null): string | null {
    if (theme !== BuiltInTheme.SYSTEM) {
      return theme;
    }
    return this.systemThemeMediaQuery?.matches ? BuiltInTheme.DARK : BuiltInTheme.LIGHT;
  }
}
