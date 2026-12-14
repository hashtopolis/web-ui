import { BehaviorSubject, Subject, of } from 'rxjs';
import type { MockedObject } from 'vitest';

import { TestBed } from '@angular/core/testing';
import { Event, NavigationEnd, NavigationStart, Router } from '@angular/router';

import { Layout } from '@models/config-ui.model';

import { AuthService } from '@services/access/auth.service';
import { CheckTokenService } from '@services/access/checktoken.service';
import { BreakpointService } from '@services/shared/breakpoint.service';
import { CookieService } from '@services/shared/cookies.service';
import { UIConfigService } from '@services/shared/storage.service';
import { ThemeCatalogService } from '@services/shared/theme-catalog.service';
import { ThemeService } from '@services/shared/theme.service';
import { UiSettingsService } from '@services/shared/ui-settings.service';

import { AppComponent } from '@src/app/app.component';

describe('AppComponent startup', () => {
  let logged: BehaviorSubject<boolean>;
  let routerEvents: Subject<Event>;
  let auth: MockedObject<Pick<AuthService, 'checkStatus'>>;
  let cookies: MockedObject<Pick<CookieService, 'checkDefaultCookies'>>;
  let storage: MockedObject<Pick<UIConfigService, 'checkStorage'>>;
  let themes: MockedObject<Pick<ThemeService, 'setCustomThemes'>>;
  let bodyClass: string;

  beforeEach(() => {
    bodyClass = document.body.className;
    logged = new BehaviorSubject(false);
    routerEvents = new Subject<Event>();
    auth = { checkStatus: vi.fn().mockName('AuthService.checkStatus') };
    cookies = { checkDefaultCookies: vi.fn().mockName('CookieService.checkDefaultCookies') };
    storage = { checkStorage: vi.fn().mockName('UIConfigService.checkStorage') };
    themes = { setCustomThemes: vi.fn().mockName('ThemeService.setCustomThemes') };
    TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: AuthService, useValue: { ...auth, isLogged: logged.asObservable() } },
        { provide: CheckTokenService, useValue: {} },
        { provide: CookieService, useValue: cookies },
        { provide: UIConfigService, useValue: storage },
        { provide: BreakpointService, useValue: {} },
        { provide: ThemeService, useValue: themes },
        { provide: ThemeCatalogService, useValue: { getThemes: () => of([]) } },
        { provide: Router, useValue: { events: routerEvents.asObservable() } },
        {
          provide: UiSettingsService,
          useValue: { getSetting: () => Layout.FIXED }
        }
      ]
    }).overrideTemplate(AppComponent, '');
  });

  afterEach(() => {
    logged.complete();
    routerEvents.complete();
    document.body.className = bodyClass;
  });

  it('registers themes, updates the body layout and initializes storage when logged in', () => {
    document.body.className = 'full-width-layout dark-theme';

    TestBed.createComponent(AppComponent).detectChanges();

    expect(auth.checkStatus).toHaveBeenCalledExactlyOnceWith();
    expect(themes.setCustomThemes).toHaveBeenCalledExactlyOnceWith([]);
    expect(document.body.classList.contains('fixed-width-layout')).toBe(true);
    expect(document.body.classList.contains('full-width-layout')).toBe(false);
    expect(document.body.classList.contains('dark-theme')).toBe(true);
    expect(cookies.checkDefaultCookies).not.toHaveBeenCalled();
    expect(storage.checkStorage).not.toHaveBeenCalled();

    logged.next(true);

    expect(cookies.checkDefaultCookies).toHaveBeenCalledExactlyOnceWith();
    expect(storage.checkStorage).toHaveBeenCalledExactlyOnceWith();
  });

  it('scrolls to the top once navigation finishes', () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    TestBed.createComponent(AppComponent);

    routerEvents.next(new NavigationStart(1, '/home'));
    expect(scroll).not.toHaveBeenCalled();

    routerEvents.next(new NavigationEnd(1, '/home', '/home'));
    expect(scroll).toHaveBeenCalledExactlyOnceWith(0, 0);
  });
});
