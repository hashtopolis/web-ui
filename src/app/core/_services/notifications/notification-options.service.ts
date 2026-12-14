import { GetNotificationActionsHelperApiResponse } from '@generated/api/types';
import {
  zGetNotificationActionsHelperApiResponse,
  zGetNotificationChannelsHelperApiResponse
} from '@generated/api/zod';
import { Observable, map, shareReplay } from 'rxjs';

import { Injectable, inject } from '@angular/core';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';

export type NotificationAction = GetNotificationActionsHelperApiResponse['meta']['actions'][number];

@Injectable({ providedIn: 'root' })
export class NotificationOptionsService {
  private readonly gs = inject(GlobalService);

  /** Each call creates a fresh request shared by subscribers to that observable. */
  getActions(): Observable<NotificationAction[]> {
    return this.gs.ghelper(SERV.HELPER, 'getNotificationActions').pipe(
      map((response) => zGetNotificationActionsHelperApiResponse.parse(response).meta.actions),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }

  getChannels(): Observable<string[]> {
    return this.gs.ghelper(SERV.HELPER, 'getNotificationChannels').pipe(
      map((response) =>
        zGetNotificationChannelsHelperApiResponse.parse(response).meta.channels.map((channel) => channel.name)
      ),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }
}
