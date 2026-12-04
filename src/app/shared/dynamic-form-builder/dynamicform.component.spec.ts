import { zAccessGroupListResponse } from '@generated/api/zod';
import { Subject } from 'rxjs';

import { CommonModule } from '@angular/common';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { ResponseWrapper } from '@models/response.model';

import { GlobalService } from '@services/main.service';
import { FieldType, MetadataFormField } from '@services/metadata.service';

import { DEFAULT_FIELD_MAPPING } from '@src/app/core/_constants/select.config';
import { DynamicFormComponent } from '@src/app/shared/dynamic-form-builder/dynamicform.component';
import { InputModule } from '@src/app/shared/input/input.module';
import { provideDisabledMaterialAnimations } from '@src/app/testing/material-animations';
import { mockValidResponse } from '@src/app/testing/mock-response';

describe('DynamicFormComponent validation state', () => {
  let fixture: ComponentFixture<DynamicFormComponent>;
  let component: DynamicFormComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DynamicFormComponent],
      imports: [CommonModule, ReactiveFormsModule, InputModule],
      providers: [provideDisabledMaterialAnimations(), { provide: GlobalService, useValue: {} }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(DynamicFormComponent);
    component = fixture.componentInstance;
    component.isCreateMode = true;
    component.showPageWrapper = false;
    component.buttonText = 'Create';
    component.formMetadata = [
      {
        name: 'first',
        label: 'First',
        type: FieldType.Text,
        validators: [Validators.required]
      },
      {
        name: 'second',
        label: 'Second',
        type: FieldType.Text,
        validators: [Validators.required]
      }
    ] as MetadataFormField[];
    fixture.detectChanges();
  });

  it('does not mark sibling controls as touched when one field is blurred', () => {
    const firstInput = fixture.debugElement.query(By.css('input#dynform-first')).nativeElement as HTMLInputElement;
    firstInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(component.form.controls['first'].touched).toBe(true);
    expect(component.form.controls['second'].touched).toBe(false);
    const fields = fixture.debugElement.queryAll(By.css('.field-stack'));
    expect(fields[0].nativeElement.classList).toContain('is-invalid');
    expect(fields[1].nativeElement.classList).not.toContain('is-invalid');
  });

  it('marks every control as touched when the invalid form is submitted', () => {
    component.onSubmit();
    fixture.detectChanges();

    expect(component.form.controls['first'].touched).toBe(true);
    expect(component.form.controls['second'].touched).toBe(true);
    const fields = fixture.debugElement.queryAll(By.css('.field-stack'));
    expect(fields[0].nativeElement.classList).toContain('is-invalid');
    expect(fields[1].nativeElement.classList).toContain('is-invalid');
  });

  it('emits valid values, changes and delete requests', () => {
    const submit = vi.fn().mockName('formSubmit');
    const change = vi.fn().mockName('selectTypeChange');
    const remove = vi.fn().mockName('deleteAction');
    component.formSubmit.subscribe(submit);
    component.selectTypeChange.subscribe(change);
    component.deleteAction.subscribe(remove);
    component.form.setValue({ first: 'Ada', second: 'Lovelace' });

    component.onSubmit();
    component.onChange(17);
    component.onDelete();

    expect(submit).toHaveBeenCalledExactlyOnceWith({ first: 'Ada', second: 'Lovelace' });
    expect(change).toHaveBeenCalledExactlyOnceWith(17);
    expect(remove).toHaveBeenCalledExactlyOnceWith(undefined);
    expect(component.isSubmitting).toBe(false);
  });

  it('loads async options and retains the stored selection in edit mode', () => {
    const edit = TestBed.createComponent(DynamicFormComponent);
    const options = new Subject<ResponseWrapper>();
    const metadata: MetadataFormField[] = [
      { name: '', label: 'General', type: FieldType.Text, isTitle: true },
      { name: 'enabled', label: 'Enabled', type: FieldType.Checkbox, disabled: true },
      { name: '', label: 'Selection', type: FieldType.Text, isTitle: true },
      {
        name: 'group',
        label: 'Group',
        type: FieldType.AsyncSelect,
        fieldMapping: { ...DEFAULT_FIELD_MAPPING, name: 'groupName' },
        selectSchema: zAccessGroupListResponse,
        selectEndpoint$: () => options
      }
    ];
    edit.componentRef.setInput('formMetadata', metadata);
    edit.componentRef.setInput('formValues', { group: 19, enabled: true });
    edit.componentRef.setInput('isCreateMode', false);
    edit.componentRef.setInput('showPageWrapper', false);
    edit.detectChanges();

    options.next(
      mockValidResponse(zAccessGroupListResponse, {
        data: [
          { id: 11, type: 'accessGroup', attributes: { groupName: 'First' } },
          { id: 19, type: 'accessGroup', attributes: { groupName: 'Second' } }
        ]
      })
    );
    options.complete();

    const edited = edit.componentInstance;
    expect(edited.toSelectItems(metadata[3])).toStrictEqual([
      { id: 11, name: 'First' },
      { id: 19, name: 'Second' }
    ]);
    expect(edited.form.get('group')?.value).toBe(19);
    expect(edited.form.get('enabled')?.disabled).toBe(true);
    expect(edited.sections.map((section) => section[0].label)).toStrictEqual(['General', 'Selection']);
  });
});
