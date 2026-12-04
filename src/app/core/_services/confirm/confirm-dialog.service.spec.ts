import { firstValueFrom, of } from 'rxjs';
import type { MockedObject } from 'vitest';

import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { ConfirmDialogService } from '@services/confirm/confirm-dialog.service';

import { ConfirmDialogComponent } from '@components/confirm-dialog/confirm-dialog.component';

describe('ConfirmDialogService', () => {
  let service: ConfirmDialogService;
  let dialog: MockedObject<Pick<MatDialog, 'open'>>;

  beforeEach(() => {
    dialog = { open: vi.fn().mockName('MatDialog.open') };
    TestBed.configureTestingModule({ providers: [{ provide: MatDialog, useValue: dialog }] });
    service = TestBed.inject(ConfirmDialogService);
  });

  it('opens a delete confirmation and forwards acceptance', async () => {
    dialog.open.mockReturnValue({ afterClosed: () => of(true) } as ReturnType<MatDialog['open']>);

    await expect(firstValueFrom(service.confirmDeletion('agent', 'Worker 17'))).resolves.toBe(true);
    expect(dialog.open).toHaveBeenCalledExactlyOnceWith(ConfirmDialogComponent, {
      width: '450px',
      data: {
        title: 'Delete agent',
        message: 'Are you sure you want to delete this agent: Worker 17?',
        confirmText: 'Delete',
        cancelText: 'Cancel',
        icon: 'warning'
      }
    });
  });

  it('opens a yes/no confirmation and forwards cancellation', async () => {
    dialog.open.mockReturnValue({ afterClosed: () => of(false) } as ReturnType<MatDialog['open']>);

    await expect(firstValueFrom(service.confirmYesNo('Proceed?', 'Continue with this change?'))).resolves.toBe(false);
    expect(dialog.open).toHaveBeenCalledExactlyOnceWith(ConfirmDialogComponent, {
      width: '450px',
      data: {
        title: 'Proceed?',
        message: 'Continue with this change?',
        confirmText: 'Yes',
        cancelText: 'No',
        icon: 'info'
      }
    });
  });
});
