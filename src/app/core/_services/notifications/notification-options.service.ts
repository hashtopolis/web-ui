import {
  GetNotificationActionsHelperApiResponse,
  GetNotificationChannelsHelperApiResponse
} from '@generated/api/types';
import { Observable, map, shareReplay } from 'rxjs';

import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { ConfigService } from '@services/shared/config.service';

export type NotificationAction = GetNotificationActionsHelperApiResponse['meta']['actions'][number];

@Injectable({ providedIn: 'root' })
export class NotificationOptionsService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ConfigService);

  get actions$(): Observable<NotificationAction[]> {
    return this.http
      .get<GetNotificationActionsHelperApiResponse>(this.config.getEndpoint() + '/helper/getNotificationActions')
      .pipe(
        map((response) => response.meta.actions),
        shareReplay({ bufferSize: 1, refCount: true })
      );
  }

  get channels$(): Observable<string[]> {
    return this.http
      .get<GetNotificationChannelsHelperApiResponse>(this.config.getEndpoint() + '/helper/getNotificationChannels')
      .pipe(
        map((response) => response.meta.channels.map((channel) => channel.name)),
        shareReplay({ bufferSize: 1, refCount: true })
      );
  }
}
