import { firstValueFrom } from 'rxjs';
import type { MockedObject } from 'vitest';

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { NotificationOptionsService } from '@services/notifications/notification-options.service';
import { ConfigService } from '@services/shared/config.service';

describe('NotificationOptionsService', () => {
  let service: NotificationOptionsService;
  let http: HttpTestingController;
  let config: MockedObject<ConfigService>;

  beforeEach(() => {
    config = {
      getEndpoint: vi.fn().mockName('ConfigService.getEndpoint').mockReturnValue('/api/v2')
    } as MockedObject<ConfigService>;
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: ConfigService, useValue: config }]
    });
    service = TestBed.inject(NotificationOptionsService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('returns action metadata and shares one request per observable', async () => {
    const action = { action: 'futureAction', objectType: 'Agent', requiredPermission: ['agent'], allowed: true };
    const actions = service.actions$;
    const first = firstValueFrom(actions);
    const second = firstValueFrom(actions);
    http.expectOne('/api/v2/helper/getNotificationActions').flush({ meta: { actions: [action] } });
    await expect(first).resolves.toStrictEqual([action]);
    await expect(second).resolves.toStrictEqual([action]);
  });

  it('makes a fresh action request for each new observable', async () => {
    const first = firstValueFrom(service.actions$);
    http.expectOne('/api/v2/helper/getNotificationActions').flush({ meta: { actions: [] } });
    await expect(first).resolves.toStrictEqual([]);
    const second = firstValueFrom(service.actions$);
    http
      .expectOne('/api/v2/helper/getNotificationActions')
      .flush({ meta: { actions: [{ action: 'other', objectType: 'NONE', requiredPermission: [], allowed: false }] } });
    await expect(second).resolves.toStrictEqual([
      { action: 'other', objectType: 'NONE', requiredPermission: [], allowed: false }
    ]);
  });

  it('returns channel names in server order', async () => {
    const channels = firstValueFrom(service.channels$);
    http
      .expectOne('/api/v2/helper/getNotificationChannels')
      .flush({ meta: { channels: [{ name: 'Custom' }, { name: 'Email' }] } });
    await expect(channels).resolves.toStrictEqual(['Custom', 'Email']);
  });

  it.each(['actions', 'channels'] as const)('propagates %s request errors', async (kind) => {
    const result = kind === 'actions' ? firstValueFrom(service.actions$) : firstValueFrom(service.channels$);
    http
      .expectOne(`/api/v2/helper/getNotification${kind === 'actions' ? 'Actions' : 'Channels'}`)
      .flush('unavailable', { status: 503, statusText: 'Unavailable' });
    await expect(result).rejects.toMatchObject({ status: 503 });
  });
});
