/**
 * This module contains the component to create a new user
 */
import { SESSION_LIFETIME_MIN_SECONDS } from '@constants/session.config';
import { zGlobalPermissionGroupListResponse } from '@generated/api/zod';
import { firstValueFrom, lastValueFrom } from 'rxjs';

import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';

import { JGlobalPermissionGroup } from '@models/global-permission-group.model';
import { GlobalPermissionGroupId } from '@models/id.types';
import { ResponseWrapper } from '@models/response.model';

import { JsonAPISerializer } from '@services/api/serializer-service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { DEFAULT_FIELD_MAPPING } from '@src/app/core/_constants/select.config';
import { SelectOption, transformSelectOptions } from '@src/app/shared/utils/forms';
import { NewUserForm, getNewUserForm } from '@src/app/users/new-user/new-user.form';

@Component({
  selector: 'app-new-user',
  templateUrl: './new-user.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class NewUserComponent implements OnInit {
  private gs = inject(GlobalService);
  private router = inject(Router);
  private alert = inject(AlertService);

  newUserForm: FormGroup<NewUserForm> = getNewUserForm();
  selectGlobalPermissionGroups: SelectOption<GlobalPermissionGroupId>[];
  loading = false;
  loadingPermissionGroups: boolean = false;

  ngOnInit(): void {
    void this.loadPermissionGroups();
  }

  /**
   * Loads global permissions groups for select box from the server
   */
  async loadPermissionGroups() {
    this.loadingPermissionGroups = true;
    try {
      const response = await lastValueFrom<ResponseWrapper>(this.gs.getAll(SERV.ACCESS_PERMISSIONS_GROUPS));

      const permissionGroups: JGlobalPermissionGroup[] = new JsonAPISerializer().deserialize(
        response,
        zGlobalPermissionGroupListResponse
      );
      this.selectGlobalPermissionGroups = transformSelectOptions(permissionGroups, DEFAULT_FIELD_MAPPING);
    } catch {
      this.alert.showErrorMessage('Error fetching permission groups');
    } finally {
      this.loadingPermissionGroups = false;
    }
  }

  /**
   * Create new user upon form submission and redirect to user table page on success
   */
  async onSubmit() {
    const { username, email, globalPermissionGroupId, isValid } = this.newUserForm.getRawValue();

    if (this.newUserForm.invalid || globalPermissionGroupId === null) {
      this.newUserForm.markAllAsTouched();
      this.newUserForm.updateValueAndValidity();
      return;
    }
    this.loading = true;

    try {
      const payload = {
        name: username,
        email,
        globalPermissionGroupId,
        isValid,
        sessionLifetime: SESSION_LIFETIME_MIN_SECONDS
      };

      await firstValueFrom(this.gs.create(SERV.USERS, payload));
      this.alert.showSuccessMessage('User created');
      void this.router.navigate(['users/all-users']);
    } catch {
      const msg = 'Error creating user';
      this.alert.showErrorMessage(msg);
    } finally {
      this.loading = false;
    }
  }
}
