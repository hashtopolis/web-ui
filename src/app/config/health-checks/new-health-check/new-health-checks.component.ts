import { zCrackerBinaryListResponse, zCrackerBinaryTypeListResponse } from '@generated/api/zod';

import { ChangeDetectionStrategy, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { JCrackerBinary, JCrackerBinaryType, zCrackerBinaryTypeList } from '@models/cracker-binary.model';
import { CrackerBinaryId, CrackerBinaryTypeId } from '@models/id.types';
import { Filter, FilterType } from '@models/request-params.model';
import { ResponseWrapper } from '@models/response.model';

import { JsonAPISerializer } from '@services/api/serializer-service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';
import { AutoTitleService } from '@services/shared/autotitle.service';

import {
  HealthCheckHashType,
  HealthCheckHashTypeOptions,
  HealthCheckType,
  HealthCheckTypeOptions
} from '@src/app/core/_constants/healthchecks.config';
import { CRACKER_TYPE_FIELD_MAPPING, CRACKER_VERSION_FIELD_MAPPING } from '@src/app/core/_constants/select.config';
import { SelectOption, transformSelectOptions } from '@src/app/shared/utils/forms';

export interface NewHealthCheckForm {
  checkType: FormControl<HealthCheckType>;
  hashtypeId: FormControl<HealthCheckHashType>;
  crackerBinaryId: FormControl<CrackerBinaryId | null>;
  crackerBinaryType: FormControl<string | null>;
}

@Component({
  selector: 'app-new-health-checks',
  templateUrl: './new-health-checks.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class NewHealthChecksComponent implements OnInit {
  /** Form group for Health Checks */
  form: FormGroup<NewHealthCheckForm>;

  /** On form update show a spinner loading */
  isCreatingLoading = false;

  // Lists of Selected inputs
  selectAttack = HealthCheckTypeOptions;
  selectHashtypes = HealthCheckHashTypeOptions;
  selectCrackertype: SelectOption<CrackerBinaryTypeId>[];
  selectCrackerversions: SelectOption<CrackerBinaryId>[] = [];

  private destroyRef = inject(DestroyRef);
  private titleService = inject(AutoTitleService);
  private alert = inject(AlertService);
  private gs = inject(GlobalService);
  private router = inject(Router);

  constructor() {
    this.buildForm();
    this.titleService.set(['New Health Check']);
  }

  /**
   * Lifecycle hook called after component initialization.
   */
  ngOnInit(): void {
    this.loadData();
  }

  /**
   * Builds the form for creating a new Superhashlist.
   */
  buildForm(): void {
    this.form = new FormGroup<NewHealthCheckForm>({
      checkType: new FormControl<HealthCheckType>(HealthCheckType.BRUTE_FORCE, { nonNullable: true }),
      hashtypeId: new FormControl<HealthCheckHashType>(HealthCheckHashType.MD5, {
        nonNullable: true,
        validators: [Validators.required]
      }),
      crackerBinaryId: new FormControl<CrackerBinaryId | null>(null, [Validators.required]),
      crackerBinaryType: new FormControl<string | null>('')
    });

    this.form.controls.crackerBinaryType.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((newvalue) => {
        if (newvalue !== null) {
          this.handleChangeBinary(newvalue);
        }
      });
  }

  /**
   * Loads data, specifically hashlists, for the component.
   */
  loadData(): void {
    this.gs
      .getAll(SERV.CRACKERS_TYPES, { include: ['crackerVersions'] })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response: ResponseWrapper) => {
        const crackerTypes: JCrackerBinaryType[] = zCrackerBinaryTypeList.parse(
          new JsonAPISerializer().deserialize(response, zCrackerBinaryTypeListResponse)
        );
        this.selectCrackertype = transformSelectOptions(crackerTypes, CRACKER_TYPE_FIELD_MAPPING);
      });
  }

  /**
   * Handles the change event when the cracker binary type is selected.
   * Fetches cracker versions based on the selected cracker binary type.
   *
   * @param {string} id - The ID of the selected cracker binary type.
   * @returns {void}
   */
  handleChangeBinary(id: string): void {
    const filter = new Array<Filter>({ field: 'crackerBinaryTypeId', operator: FilterType.EQUAL, value: id });
    const params = { filter: filter };
    this.gs
      .getAll(SERV.CRACKERS, params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((response: ResponseWrapper) => {
        const crackers: JCrackerBinary[] = new JsonAPISerializer().deserialize(response, zCrackerBinaryListResponse);
        this.selectCrackerversions = transformSelectOptions(crackers, CRACKER_VERSION_FIELD_MAPPING);
        const lastItem = this.selectCrackerversions.slice(-1)[0]['id'];
        this.form.controls.crackerBinaryId.patchValue(lastItem);
      });
  }

  /**
   * Handles the form submission for creating a new health check.
   *
   * @returns {void}
   */
  onSubmit(): void {
    const { checkType, hashtypeId, crackerBinaryId } = this.form.getRawValue();

    if (this.form.valid && crackerBinaryId !== null) {
      this.isCreatingLoading = true;

      const payload = {
        checkType,
        hashtypeId,
        crackerBinaryId
      };

      this.gs
        .create(SERV.HEALTH_CHECKS, payload)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
          this.alert.showSuccessMessage('New Health Check created');
          void this.router.navigate(['/config/health-checks']);
          this.isCreatingLoading = false;
        });
    } else {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
    }
  }
}
