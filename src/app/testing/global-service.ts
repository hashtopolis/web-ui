import type { MockedObject } from 'vitest';

import { HttpClient } from '@angular/common/http';
import { Provider, inject } from '@angular/core';

import { AuthService } from '@services/access/auth.service';
import { GlobalService } from '@services/main.service';
import { ConfigService } from '@services/shared/config.service';

/**
 * Provides a GlobalService that sends its requests through HttpClient, for HttpTestingController to answer, except
 * for the methods given as mocks, which replace the real ones.
 */
export function provideGlobalServiceWith(mocks: Partial<MockedObject<GlobalService>>): Provider {
  return {
    provide: GlobalService,
    useFactory: () =>
      Object.assign(new GlobalService(inject(HttpClient), {} as AuthService, inject(ConfigService)), mocks)
  };
}
