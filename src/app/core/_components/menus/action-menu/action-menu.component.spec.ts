import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Subject } from 'rxjs';
import type { MockedObject } from 'vitest';

import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { NavigationEnd, Router } from '@angular/router';

import { UIConfig } from '@models/config-ui.model';

import { LocalStorageService } from '@services/storage/local-storage.service';

import { ActionMenuComponent } from '@components/menus/action-menu/action-menu.component';

import { provideDisabledMaterialAnimations } from '@src/app/testing/material-animations';

describe('ActionMenuComponent', () => {
  let component: ActionMenuComponent;
  let fixture: ComponentFixture<ActionMenuComponent>;
  let routerEvents$: Subject<NavigationEnd>;
  let routerSpy: MockedObject<Router>;
  let storageSpy: MockedObject<LocalStorageService<UIConfig>>;

  beforeEach(async () => {
    routerEvents$ = new Subject<NavigationEnd>();
    routerSpy = {
      navigate: vi.fn().mockName('Router.navigate'),
      events: routerEvents$.asObservable()
    } as MockedObject<Router>;
    storageSpy = {
      getItem: vi.fn().mockName('LocalStorageService.getItem'),
      setItem: vi.fn().mockName('LocalStorageService.setItem')
    } as MockedObject<LocalStorageService<UIConfig>>;
    storageSpy.getItem.mockReturnValue(null);

    await TestBed.configureTestingModule({
      declarations: [ActionMenuComponent],
      imports: [MatMenuModule, MatButtonModule, MatIconModule, MatDividerModule, FontAwesomeModule],
      providers: [
        provideDisabledMaterialAnimations(),
        { provide: Router, useValue: routerSpy },
        { provide: LocalStorageService, useValue: storageSpy }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ActionMenuComponent);
    component = fixture.componentInstance;
    component.actionMenuItems = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits an action with its row data', () => {
    const item = { label: 'Delete', action: 'delete' };
    const data = { id: 7, type: 'agent' };
    component.data = data;
    const emit = vi.spyOn(component.menuItemClicked, 'emit');

    component.onMenuItemClick(item);

    expect(emit).toHaveBeenCalledWith({ menuItem: item, data });
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('navigates to internal and add links', async () => {
    routerSpy.navigate.mockResolvedValue(true);
    const item = { label: 'Agents', routerLink: ['agents'], routerLinkAdd: ['agents', 'new'] };
    component.onMenuItemClick(item);
    component.onAddMenuItemClick(item);
    await Promise.resolve();
    expect(routerSpy.navigate).toHaveBeenNthCalledWith(1, ['agents']);
    expect(routerSpy.navigate).toHaveBeenNthCalledWith(2, ['agents', 'new']);
  });

  it('opens external links in a new tab', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    component.onMenuItemClick({ label: 'Docs', routerLink: ['https://example.com'], external: true });
    expect(open).toHaveBeenCalledWith('https://example.com', '_blank');
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('cancels a pending hover close when the pointer enters the menu', async () => {
    vi.useFakeTimers();
    try {
      vi.stubGlobal('matchMedia', () => ({ matches: true }));
      component.openOnMouseEnter = true;
      component.enableHoverClose = true;
      const close = vi.spyOn(component, 'closeMenuIfOpen');
      component.onMouseLeave();
      component.onMenuMouseEnter();
      await vi.advanceTimersByTimeAsync(ActionMenuComponent.hoverCloseDelayMs);
      expect(close).not.toHaveBeenCalled();
      component.onMenuMouseLeave();
      await vi.advanceTimersByTimeAsync(ActionMenuComponent.hoverCloseDelayMs);
      expect(close).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });

  it('updates active state and closes an open menu after navigation', () => {
    fixture.componentRef.setInput('actionMenuItems', [[{ label: 'Agents', routerLink: ['agents'] }]]);
    fixture.detectChanges();
    const close = vi.spyOn(component.trigger, 'closeMenu').mockImplementation(() => {});
    vi.spyOn(component.trigger, 'menuOpen', 'get').mockReturnValue(true);
    routerEvents$.next(new NavigationEnd(1, '/agents/4', '/agents/4'));
    expect(component.currentUrl).toStrictEqual(['agents', '4']);
    expect(component.isActive).toBe(true);
    expect(close).toHaveBeenCalledOnce();
  });

  it('prevents focus and blurs the trigger', () => {
    const button = document.createElement('button');
    const blur = vi.spyOn(button, 'blur').mockImplementation(() => {});
    const event = new FocusEvent('focus', { cancelable: true });
    Object.defineProperty(event, 'target', { value: button });
    component.preventFocus(event);
    expect(event.defaultPrevented).toBe(true);
    expect(blur).toHaveBeenCalledOnce();
  });

  it('navigates to the first item on desktop but leaves mobile clicks to the menu', async () => {
    try {
      routerSpy.navigate.mockResolvedValue(true);
      fixture.componentRef.setInput('actionMenuItems', [[{ label: 'Agents', routerLink: ['agents'] }]]);
      vi.stubGlobal('matchMedia', () => ({ matches: true }));
      const desktopEvent = new MouseEvent('click');
      const stop = vi.spyOn(desktopEvent, 'stopPropagation');
      component.navigateToFirst(desktopEvent);
      await Promise.resolve();
      expect(routerSpy.navigate).toHaveBeenCalledExactlyOnceWith(['agents']);
      expect(stop).toHaveBeenCalledOnce();
      vi.stubGlobal('matchMedia', () => ({ matches: false }));
      const mobileEvent = new MouseEvent('click');
      const mobileStop = vi.spyOn(mobileEvent, 'stopPropagation');
      component.navigateToFirst(mobileEvent);
      expect(routerSpy.navigate).toHaveBeenCalledOnce();
      expect(mobileStop).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('opens on desktop hover and closes only after the grace period', async () => {
    vi.useFakeTimers();
    try {
      vi.stubGlobal('matchMedia', () => ({ matches: true }));
      fixture.componentRef.setInput('openOnMouseEnter', true);
      fixture.componentRef.setInput('enableHoverClose', true);
      const open = vi.spyOn(component.trigger, 'openMenu').mockImplementation(() => {});
      const close = vi.spyOn(component, 'closeMenuIfOpen').mockImplementation(() => {});
      component.onMouseEnter();
      expect(open).toHaveBeenCalledOnce();
      component.onMouseLeave();
      await vi.advanceTimersByTimeAsync(ActionMenuComponent.hoverCloseDelayMs - 1);
      expect(close).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      expect(close).toHaveBeenCalledOnce();
    } finally {
      fixture.destroy();
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });

  it.each([
    ['iconContainsDiscord', 'faDiscord'],
    ['iconContainsGithub', 'faGithub'],
    ['iconContainsPaperplane', 'faPaperplane'],
    ['iconContainsGlobe', 'faGlobe'],
    ['iconContainsBook', 'faBook']
  ] as const)('recognizes icon %s without accepting other icons', (method, name) => {
    expect(component[method](name.toUpperCase())).toBe(true);
    expect(component[method]('other')).toBe(false);
    expect(component[method](undefined as never)).toBe(false);
  });

  it('opens the first external link on desktop and ignores add links for external items', () => {
    try {
      vi.stubGlobal('matchMedia', () => ({ matches: true }));
      const open = vi.spyOn(window, 'open').mockImplementation(() => null);
      fixture.componentRef.setInput('actionMenuItems', [
        [{ label: 'Docs', routerLink: ['https://example.com'], external: true }]
      ]);
      component.navigateToFirst(new MouseEvent('click'));
      expect(open).toHaveBeenCalledExactlyOnceWith('https://example.com', '_blank');
      component.onAddMenuItemClick({ label: 'Docs', routerLinkAdd: ['new'], external: true });
      expect(routerSpy.navigate).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  describe('checkIsActive', () => {
    it('should be inactive by default', () => {
      component.currentUrl = ['agents', 'show-agents'];
      component.actionMenuItems = [];
      component.checkIsActive();
      expect(component.isActive).toBe(false);
    });

    it('should be active when currentUrl matches routerLink exactly', () => {
      component.currentUrl = ['agents', 'show-agents'];
      component.actionMenuItems = [[{ label: 'Agents', routerLink: ['agents', 'show-agents'] }]];
      component.checkIsActive();
      expect(component.isActive).toBe(true);
    });

    it('should be active when currentUrl is deeper than routerLink (prefix match)', () => {
      component.currentUrl = ['files', 'wordlist', 'new-wordlist'];
      component.actionMenuItems = [[{ label: 'Wordlists', routerLink: ['files', 'wordlist'] }]];
      component.checkIsActive();
      expect(component.isActive).toBe(true);
    });

    it('should NOT be active when currentUrl does not match routerLink', () => {
      component.currentUrl = ['hashlists', 'hashlist'];
      component.actionMenuItems = [[{ label: 'Agents', routerLink: ['agents', 'show-agents'] }]];
      component.checkIsActive();
      expect(component.isActive).toBe(false);
    });

    it('should be active when currentUrl matches routerLinkAdd', () => {
      component.currentUrl = ['agents', 'new-agent'];
      component.actionMenuItems = [
        [
          {
            label: 'Agents',
            routerLink: ['agents', 'show-agents'],
            routerLinkAdd: ['agents', 'new-agent']
          }
        ]
      ];
      component.checkIsActive();
      expect(component.isActive).toBe(true);
    });

    it('should NOT be active when routerLink matches but routerLinkAdd does not', () => {
      component.currentUrl = ['agents', 'something-else'];
      component.actionMenuItems = [
        [
          {
            label: 'Agents',
            routerLink: ['agents', 'show-agents'],
            routerLinkAdd: ['agents', 'new-agent']
          }
        ]
      ];
      component.checkIsActive();
      expect(component.isActive).toBe(false);
    });

    it('should be active when currentUrl matches an activeRoute', () => {
      component.currentUrl = ['config', 'task-chunk'];
      component.actionMenuItems = [
        [
          {
            label: 'Settings',
            routerLink: ['config', 'agent'],
            activeRoutes: [
              ['config', 'task-chunk'],
              ['config', 'hch']
            ]
          }
        ]
      ];
      component.checkIsActive();
      expect(component.isActive).toBe(true);
    });

    it('should be active when currentUrl matches second activeRoute', () => {
      component.currentUrl = ['config', 'hch'];
      component.actionMenuItems = [
        [
          {
            label: 'Settings',
            routerLink: ['config', 'agent'],
            activeRoutes: [
              ['config', 'task-chunk'],
              ['config', 'hch']
            ]
          }
        ]
      ];
      component.checkIsActive();
      expect(component.isActive).toBe(true);
    });

    it('should NOT be active when currentUrl does not match any activeRoute', () => {
      component.currentUrl = ['config', 'something-else'];
      component.actionMenuItems = [
        [
          {
            label: 'Settings',
            routerLink: ['config', 'agent'],
            activeRoutes: [
              ['config', 'task-chunk'],
              ['config', 'hch']
            ]
          }
        ]
      ];
      component.checkIsActive();
      expect(component.isActive).toBe(false);
    });

    it('should be active when currentUrl matches a 3-segment activeRoute', () => {
      component.currentUrl = ['tasks', 'import-supertasks', 'wrbulk'];
      component.actionMenuItems = [
        [
          {
            label: 'Supertask Builder',
            routerLink: ['tasks', 'import-supertasks', 'masks'],
            activeRoutes: [['tasks', 'import-supertasks', 'wrbulk']]
          }
        ]
      ];
      component.checkIsActive();
      expect(component.isActive).toBe(true);
    });

    it('should be active when matching item is in a second section', () => {
      component.currentUrl = ['hashlists', 'hashlist'];
      component.actionMenuItems = [
        [{ label: 'Agents', routerLink: ['agents', 'show-agents'] }],
        [{ label: 'Hashlists', routerLink: ['hashlists', 'hashlist'] }]
      ];
      component.checkIsActive();
      expect(component.isActive).toBe(true);
    });

    it('should handle item with no routerLink, routerLinkAdd or activeRoutes', () => {
      component.currentUrl = ['agents', 'show-agents'];
      component.actionMenuItems = [[{ label: 'Logout', action: 'logout' }]];
      component.checkIsActive();
      expect(component.isActive).toBe(false);
    });
  });
});
