import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, NgControl } from '@angular/forms';
import { MatAutocomplete, MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatChipsModule } from '@angular/material/chips';
import { MatOption } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';

import { InputMultiSelectComponent } from '@src/app/shared/input/multiselect/multiselect.component';
import { SelectOption } from '@src/app/shared/utils/forms';
import { provideDisabledMaterialAnimations } from '@src/app/testing/material-animations';

const ITEMS: SelectOption<number>[] = [
  { id: 1, name: 'Alpha' },
  { id: 2, name: 'Beta' },
  { id: 3, name: 'Gamma' },
  { id: 4, name: 'Delta' },
  { id: 5, name: 'Epsilon' },
  { id: 6, name: 'Zeta' }
];

describe('InputMultiSelectComponent', () => {
  let component: InputMultiSelectComponent;
  let fixture: ComponentFixture<InputMultiSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InputMultiSelectComponent],
      imports: [MatAutocompleteModule],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(InputMultiSelectComponent);
    component = fixture.componentInstance;
    component.items = [...ITEMS];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('items input', () => {
    it('should populate filteredItems with all items on initial set', () => {
      expect(component.filteredItems.length).toBe(ITEMS.length);
    });

    it('should replace filteredItems when items are replaced', () => {
      component.items = [{ id: 10, name: 'New' }];
      expect(component.filteredItems.length).toBe(1);
      expect(component.filteredItems[0].name).toBe('New');
    });
  });

  describe('filtering', () => {
    it('should filter items by name (case-insensitive)', () => {
      component.onSearchInputChange({ target: { value: 'alpha' } } as unknown as Event);
      expect(component.filteredItems.length).toBe(1);
      expect(component.filteredItems[0].id).toBe(1);
    });

    it('should return all items when search is cleared', () => {
      component.onSearchInputChange({ target: { value: 'beta' } } as unknown as Event);
      component.onSearchInputChange({ target: { value: '' } } as unknown as Event);
      expect(component.filteredItems.length).toBe(ITEMS.length);
    });

    it('should return empty array when no items match', () => {
      component.onSearchInputChange({ target: { value: 'zzz' } } as unknown as Event);
      expect(component.filteredItems.length).toBe(0);
    });

    it('should filter by id when mergeIdAndName is true', () => {
      component.mergeIdAndName = true;
      component.onSearchInputChange({ target: { value: '2' } } as unknown as Event);
      expect(component.filteredItems.some((i) => i.id === 2)).toBe(true);
    });
  });

  describe('addChip', () => {
    it('should add item to selectedItems', () => {
      component.addChip(ITEMS[0]);
      expect(component.selectedItems).toContain(ITEMS[0]);
    });

    it('should remove item from filteredItems after selection', () => {
      component.addChip(ITEMS[0]);
      expect(component.filteredItems.find((i) => i.id === ITEMS[0].id)).toBeUndefined();
    });

    it('should not add the same item twice', () => {
      component.addChip(ITEMS[0]);
      component.addChip(ITEMS[0]);
      expect(component.selectedItems.filter((i) => i.id === ITEMS[0].id).length).toBe(1);
    });

    it('should prefer the first filtered item when submitting typed input', () => {
      component.onSearchInputChange({ target: { value: 'ga' } } as unknown as Event);

      const chipInput = {
        clear: vi.fn().mockName('chipInput.clear')
      };
      component.onInputChipAdd({
        value: 'ga',
        chipInput
      } as unknown as import('@angular/material/chips').MatChipInputEvent);

      expect(component.selectedItems).toStrictEqual([ITEMS[2]]);
      expect(chipInput.clear).toHaveBeenCalled();
    });

    it('should set an invalidSelection error instead of creating a NaN chip when no match exists', () => {
      const control = new FormControl<number[] | null>(null);
      vi.spyOn(component, 'ngControl', 'get').mockReturnValue({ control } as unknown as NgControl);

      component.onSearchInputChange({ target: { value: 'zzz' } } as unknown as Event);

      const chipInput = {
        clear: vi.fn().mockName('chipInput.clear')
      };
      component.onInputChipAdd({
        value: 'zzz',
        chipInput
      } as unknown as import('@angular/material/chips').MatChipInputEvent);

      expect(component.selectedItems).toStrictEqual([]);
      expect(control.hasError('invalidSelection')).toBe(true);
      expect(chipInput.clear).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    beforeEach(() => {
      component.addChip(ITEMS[0]);
    });

    it('should remove item from selectedItems', () => {
      component.remove(ITEMS[0]);
      expect(component.selectedItems.find((i) => i.id === ITEMS[0].id)).toBeUndefined();
    });

    it('should restore item to filteredItems', () => {
      component.remove(ITEMS[0]);
      expect(component.filteredItems.find((i) => i.id === ITEMS[0].id)).toBeTruthy();
    });

    it('should restore item at its original position, not at the end', () => {
      // beforeEach selected ITEMS[0] — removing it should restore it at the front
      component.remove(ITEMS[0]);
      expect(component.filteredItems.map((i) => i.id)).toStrictEqual(ITEMS.map((i) => i.id));
    });
  });

  describe('single-select mode', () => {
    beforeEach(() => {
      component.multiselectEnabled = false;
    });

    it('should replace previous selection when a new item is chosen', () => {
      component.addChip(ITEMS[0]);
      component.addChip(ITEMS[1]);
      expect(component.selectedItems.length).toBe(1);
      expect(component.selectedItems[0].id).toBe(ITEMS[1].id);
    });

    it('should put the previous item back into filteredItems on replacement', () => {
      component.addChip(ITEMS[0]);
      component.addChip(ITEMS[1]);
      expect(component.filteredItems.find((i) => i.id === ITEMS[0].id)).toBeTruthy();
    });

    it('should preserve original ordering when swapping selection', () => {
      component.addChip(ITEMS[0]);
      component.addChip(ITEMS[3]);
      const expected = ITEMS.filter((i) => i.id !== ITEMS[3].id).map((i) => i.id);
      expect(component.filteredItems.map((i) => i.id)).toStrictEqual(expected);
    });
  });

  describe('writeValue', () => {
    it('should pre-select item by numeric id', () => {
      component.writeValue(1);
      expect(component.selectedItems.length).toBe(1);
      expect(component.selectedItems[0].id).toBe(1);
    });

    it('should pre-select multiple items by id array', () => {
      component.multiselectEnabled = true;
      component.writeValue([1, 2]);
      expect(component.selectedItems.length).toBe(2);
    });

    it('should reset selection when null is passed', () => {
      component.addChip(ITEMS[0]);
      component.writeValue(null);
      expect(component.selectedItems).toStrictEqual([]);
    });

    it('should reset selection when empty array is passed', () => {
      component.addChip(ITEMS[0]);
      component.writeValue([]);
      expect(component.selectedItems).toStrictEqual([]);
    });

    it('should restore all items to filteredItems on reset', () => {
      component.addChip(ITEMS[0]);
      component.addChip(ITEMS[1]);
      component.writeValue(null);
      expect(component.filteredItems.length).toBe(ITEMS.length);
    });
  });

  describe('viewportHeight', () => {
    it('should be itemSize × count when fewer than 5 items are available', () => {
      component.items = ITEMS.slice(0, 3);
      expect(component.viewportHeight).toBe(3 * component.itemSize);
    });

    it('should be capped at 5 rows regardless of item count', () => {
      expect(component.filteredItems.length).toBeGreaterThan(5);
      expect(component.viewportHeight).toBe(5 * component.itemSize);
    });
  });
});

// Read-only display path: the suite above stubs Material via NO_ERRORS_SCHEMA, so the real
// mat-form-field/mat-chip-grid never instantiate. These mount the actual modules so
// MatFormField.ngAfterViewInit runs and reads chipGrid.focused -> _chipInput.focused.
describe('InputMultiSelectComponent (readonly)', () => {
  let component: InputMultiSelectComponent;
  let fixture: ComponentFixture<InputMultiSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InputMultiSelectComponent],
      imports: [MatFormFieldModule, MatChipsModule, MatInputModule, MatTooltipModule, MatAutocompleteModule],
      providers: [provideDisabledMaterialAnimations()]
    }).compileComponents();

    fixture = TestBed.createComponent(InputMultiSelectComponent);
    component = fixture.componentInstance;
    component.items = [...ITEMS];
    component.readonly = true;
  });

  // Regression: a read-only mat-chip-grid still needs a registered matChipInput, otherwise
  // MatFormField focus-state read dereferences an undefined _chipInput and throws.
  it('should render without throwing when readonly', () => {
    expect(() => fixture.detectChanges()).not.toThrow();
  });

  it('should display the provided items as chips when readonly', () => {
    fixture.detectChanges();
    const chips = fixture.nativeElement.querySelectorAll('mat-chip-row');
    expect(chips.length).toBe(ITEMS.length);
  });
});

describe('InputMultiSelectComponent chip removal interaction', () => {
  let component: InputMultiSelectComponent;
  let fixture: ComponentFixture<InputMultiSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InputMultiSelectComponent],
      imports: [MatFormFieldModule, MatChipsModule, MatInputModule, MatTooltipModule, MatAutocompleteModule],
      providers: [provideDisabledMaterialAnimations()],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(InputMultiSelectComponent);
    component = fixture.componentInstance;
    component.items = [...ITEMS];
    component.addChip(ITEMS[0]);
    fixture.detectChanges();
  });

  it('should render chip remove buttons as non-submit buttons', () => {
    const removeButton: HTMLButtonElement | null = fixture.nativeElement.querySelector('button[matChipRemove]');
    expect(removeButton?.type).toBe('button');
  });

  it('should remove the chip when the remove button is clicked', () => {
    const removeButton: HTMLButtonElement | null = fixture.nativeElement.querySelector('button[matChipRemove]');

    removeButton?.click();
    fixture.detectChanges();

    expect(component.selectedItems).toStrictEqual([]);
    expect(fixture.nativeElement.querySelectorAll('mat-chip-row').length).toBe(0);
  });

  it('emits the selected ID when an autocomplete option is chosen', () => {
    const change = vi.fn().mockName('onChange');
    const touch = vi.fn().mockName('onTouched');
    component.writeValue([]);
    component.registerOnChange(change);
    component.registerOnTouched(touch);
    const option = { value: ITEMS[1] } as MatOption<SelectOption<number>>;

    component.selected(new MatAutocompleteSelectedEvent({} as MatAutocomplete, option));

    expect(component.selectedItems).toStrictEqual([ITEMS[1]]);
    expect(component.filteredItems).not.toContainEqual(ITEMS[1]);
    expect(change).toHaveBeenCalledExactlyOnceWith([2]);
    expect(touch).toHaveBeenCalledExactlyOnceWith();
  });
});
