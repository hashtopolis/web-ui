import { ChangeDetectionStrategy, Component, Input, forwardRef } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';

import { AbstractInputComponent } from '@src/app/shared/input/abstract-input';

/**
 * Custom Input Number Component.
 *
 * Usage Example (Reactive Form):
 * ```html
 * <form [formGroup]="form">
 *   <input-number
 *     title="Age"
 *     formControlName="age"
 *     [min]="0"
 *     [max]="120"
 *     [step]="1"
 *     [error]="form.controls.age.errors"
 *   ></input-number>
 * </form>
 * ```
 *
 * In the component:
 * ```ts
 * this.form = this.fb.group({
 *   age: [null] // numeric form control
 * });
 * ```
 */

@Component({
  selector: 'input-number',
  templateUrl: './number.component.html',
  styleUrls: ['./number.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputNumberComponent),
      multi: true
    }
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class InputNumberComponent extends AbstractInputComponent<number> {
  @Input() min?: number;
  @Input() max?: number;
  @Input() placeholder = '';
  @Input() integerOnly = false;

  get displayValue(): number | string | null {
    return this.integerOnly ? this.rawValue : this.value;
  }

  private rawValue: number | string | null = null;

  override writeValue(value: number | null): void {
    super.writeValue(value);
    this.rawValue = value;
  }

  onValueChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const numValue = target.value ? Number.parseFloat(target.value) : null;
    if (this.integerOnly) {
      this.rawValue = target.value;
      // Do not turn malformed decimal input such as "1e3" into a different number.
      this.value = target.value === '' ? null : /^\d+$/.test(target.value) ? Number(target.value) : NaN;
      this.onChange(this.value as number);
      return;
    }
    this.value = numValue as number;
    this.onChange(this.value);
  }
}
