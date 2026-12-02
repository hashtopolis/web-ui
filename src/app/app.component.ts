import { filter } from 'rxjs';

import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  PLATFORM_ID,
  inject
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

import { Layout } from '@models/config-ui.model';

import { AuthService } from '@services/access/auth.service';
import { CheckTokenService } from '@services/access/checktoken.service';
import { BreakpointService } from '@services/shared/breakpoint.service';
import { CookieService } from '@services/shared/cookies.service';
import { UIConfigService } from '@services/shared/storage.service';
import { ThemeCatalogService } from '@services/shared/theme-catalog.service';
import { ThemeService } from '@services/shared/theme.service';
import { UiSettingsService } from '@services/shared/ui-settings.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AppComponent implements OnInit, AfterViewInit {
  private cookieService = inject(CookieService);
  private uicService = inject(UIConfigService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private themeService = inject(ThemeService);
  private themeCatalog = inject(ThemeCatalogService);
  screen = inject(BreakpointService);
  private elementRef = inject(ElementRef);
  private platformId = inject(PLATFORM_ID);
  uiSettings = inject(UiSettingsService);

  constructor() {
    inject(CheckTokenService);
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd)).subscribe(() => {
      if (isPlatformBrowser(this.platformId)) {
        window.scrollTo(0, 0);
      }
    });
  }

  ngOnInit(): void {
    this.themeCatalog.getThemes().subscribe((themes) => {
      this.themeService.setCustomThemes(themes);
    });

    this.authService.isLogged.subscribe((status) => {
      if (status) {
        this.storageInit();
      }
    });
    this.authService.checkStatus();
  }

  ngAfterViewInit() {
    this.setLayoutClasses();
  }

  /**
   * Sets the layout class (`fixed-width-layout` or `full-width-layout`) on the `<body>` element from
   * the user's layout setting.
   *
   * @remarks
   * Only the layout classes are touched: the theme classes are owned by {@link ThemeService}, which
   * keeps them in sync with the theme preference and the operating system's color scheme.
   */
  private setLayoutClasses(): void {
    const body: HTMLElement = this.elementRef.nativeElement.ownerDocument.body;
    const layout = this.uiSettings.getSetting('layout');
    body.classList.toggle('fixed-width-layout', layout === Layout.FIXED);
    body.classList.toggle('full-width-layout', layout === Layout.FULL);
  }

  storageInit() {
    this.cookieService.checkDefaultCookies();
    this.uicService.checkStorage();
  }
}
