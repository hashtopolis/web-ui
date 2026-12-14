import { of } from 'rxjs';
import type { MockedObject } from 'vitest';

import { TestBed } from '@angular/core/testing';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { ServerActionsComponent } from '@src/app/config/server-actions/server-actions.component';

describe('ServerActionsComponent', () => {
  let component: ServerActionsComponent;
  let api: MockedObject<Pick<GlobalService, 'chelper'>>;
  let alert: MockedObject<Pick<AlertService, 'showSuccessMessage' | 'showErrorMessage'>>;

  beforeEach(() => {
    api = { chelper: vi.fn().mockName('GlobalService.chelper') };
    alert = {
      showSuccessMessage: vi.fn().mockName('AlertService.showSuccessMessage'),
      showErrorMessage: vi.fn().mockName('AlertService.showErrorMessage')
    };
    TestBed.configureTestingModule({
      imports: [ServerActionsComponent],
      providers: [
        { provide: GlobalService, useValue: api },
        { provide: AlertService, useValue: alert }
      ]
    });
    component = TestBed.createComponent(ServerActionsComponent).componentInstance;
  });

  it.each([
    [
      'rebuildChunkCache',
      { Rebuild: 'SUCCESS', correctedChunks: 3, correctedHashlists: 7 },
      'Updated all chunks and hashlists. Corrected 3 chunks and 7 hashlists.'
    ],
    ['rescanGlobalFiles', { Rescan: 'success' }, 'File scan was successful, no actions required!']
  ] as const)('reports details after %s succeeds', (action, meta, message) => {
    api.chelper.mockReturnValue(of({ meta }));

    component[action]();

    expect(api.chelper).toHaveBeenCalledExactlyOnceWith(SERV.HELPER, action);
    expect(alert.showSuccessMessage).toHaveBeenCalledExactlyOnceWith(message);
    expect(alert.showErrorMessage).not.toHaveBeenCalled();
  });

  it.each([
    ['rebuildChunkCache', { Rebuild: 'error' }, 'Error while executing rebuild chunk cache'],
    ['rescanGlobalFiles', { Rescan: 'error' }, 'Error while executing rescan global files']
  ] as const)('shows an error when %s fails', (action, meta, message) => {
    api.chelper.mockReturnValue(of({ meta }));

    component[action]();

    expect(alert.showErrorMessage).toHaveBeenCalledExactlyOnceWith(message);
    expect(alert.showSuccessMessage).not.toHaveBeenCalled();
  });
});
