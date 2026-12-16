import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputNumberComponent } from '@src/app/shared/input/number/number.component';

describe('InputNumberComponent', () => {
  let component: InputNumberComponent;
  let fixture: ComponentFixture<InputNumberComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InputNumberComponent],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
    fixture = TestBed.createComponent(InputNumberComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it.each([
    ['12.5', 12.5],
    ['0', 0],
    ['', null]
  ])('propagates %s as %s', (input: string, expected: number | null) => {
    const change = vi.fn().mockName('change');
    component.registerOnChange(change);
    const field = document.createElement('input');
    field.value = input;
    field.addEventListener('input', (event) => component.onValueChange(event));
    field.dispatchEvent(new Event('input'));
    expect(component.value).toBe(expected);
    expect(change).toHaveBeenCalledExactlyOnceWith(expected);
  });

  it('preserves invalid integer text and rejects it without silently changing the value', () => {
    component.integerOnly = true;
    fixture.detectChanges();
    const change = vi.fn();
    component.registerOnChange(change);
    const field = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(field.type).toBe('text');
    for (const input of ['1e3', '1.5', '-5', 'abc']) {
      field.value = input;
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(field.value).toBe(input);
      expect(change).toHaveBeenLastCalledWith(NaN);
    }
    field.value = '120';
    field.dispatchEvent(new Event('input'));
    expect(change).toHaveBeenLastCalledWith(120);
  });
});
