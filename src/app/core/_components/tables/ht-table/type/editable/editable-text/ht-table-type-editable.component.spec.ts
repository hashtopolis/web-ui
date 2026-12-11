import type { Mock } from 'vitest';

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';

import { BaseModel } from '@models/base.model';

import { HTTableColumn, HTTableEditable } from '@components/tables/ht-table/ht-table.models';
import { HTTableTypeEditableComponent } from '@components/tables/ht-table/type/editable/editable-text/ht-table-type-editable.component';

describe('HTTableTypeEditableComponent', () => {
  let fixture: ComponentFixture<HTTableTypeEditableComponent>;
  let component: HTTableTypeEditableComponent;
  let savedSpy: Mock;
  let endEdit: Mock<() => void>;
  let beginEdit: Mock<(row: BaseModel) => (() => void) | undefined>;

  const element: BaseModel = { id: 1, type: 'task' };

  function editable(overrides: Partial<HTTableEditable<BaseModel>> = {}): HTTableEditable<BaseModel> {
    return { data: element, value: 'original', action: 'rename', ...overrides };
  }

  function column(editableFn?: HTTableColumn['editable']): HTTableColumn {
    return editableFn ? { id: 1, dataKey: 'name', editable: editableFn } : { id: 1, dataKey: 'name' };
  }

  function render(tableColumn: HTTableColumn) {
    fixture.componentRef.setInput('element', element);
    fixture.componentRef.setInput('tableColumn', tableColumn);
    fixture.detectChanges();
  }

  // ngModel writes its value to the input asynchronously, so the DOM needs a second render.
  async function enterEditMode() {
    container().click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function container(): HTMLElement {
    return fixture.nativeElement.querySelector('.editable-container');
  }

  function input(): HTMLInputElement | null {
    return fixture.nativeElement.querySelector('input.editable-input');
  }

  function button(label: 'Update Value' | 'Cancel'): HTMLButtonElement {
    return fixture.nativeElement.querySelector(`button[aria-label="${label}"]`);
  }

  function displayedText(): string | undefined {
    return fixture.nativeElement.querySelector('.editable-text span')?.textContent;
  }

  function typeIntoInput(value: string) {
    const inputElement = input()!;
    inputElement.value = value;
    inputElement.dispatchEvent(new Event('input'));
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HTTableTypeEditableComponent],
      imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatTooltipModule]
    }).compileComponents();

    fixture = TestBed.createComponent(HTTableTypeEditableComponent);
    component = fixture.componentInstance;
    savedSpy = vi.fn().mockName('editableInputSaved');
    const savedSubscription = component.editableInputSaved.subscribe(savedSpy);
    onTestFinished(() => savedSubscription.unsubscribe());
    endEdit = vi.fn<() => void>().mockName('endEdit');
    beginEdit = vi
      .fn<NonNullable<HTTableTypeEditableComponent['beginEdit']>>()
      .mockName('beginEdit')
      .mockReturnValue(endEdit);
  });

  describe('ngOnInit', () => {
    it('should build the editable from the column, remember the original value and show it', () => {
      const editableFn = vi.fn().mockName('HTTableColumn.editable').mockReturnValue(editable());

      render(column(editableFn));

      expect(editableFn).toHaveBeenCalledExactlyOnceWith(element);
      expect(component.editable).toStrictEqual(editable());
      expect(component.original).toBe('original');
      expect(component.editMode).toBe(false);
      expect(displayedText()).toBe('original');
      expect(input()).toBeNull();
    });

    it('should show the display text instead of the value when one is given', () => {
      const tableColumn = column(() => editable({ value: '10', display: '10 s' }));

      render(tableColumn);

      expect(displayedText()).toBe('10 s');
      expect(component.original).toBe('10');
    });

    it('should hide the value outside edit mode when the editable is hidden', () => {
      const tableColumn = column(() => editable({ hidden: true }));

      render(tableColumn);

      expect(displayedText()).toBeUndefined();
      expect(container()).not.toBeNull();
    });
  });

  describe('onSelect', () => {
    it.each([
      { key: 'Enter', type: 'keyup' },
      { key: ' ', type: 'keydown' }
    ])('opens with $key and permits spaces while editing', ({ key, type }) => {
      render(column(() => editable()));
      const activation = new KeyboardEvent(type, { key, bubbles: true, cancelable: true });

      container().dispatchEvent(activation);
      fixture.detectChanges();

      expect(component.editMode).toBe(true);
      expect(activation.defaultPrevented).toBe(true);
      const typing = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
      input()!.dispatchEvent(typing);
      expect(typing.defaultPrevented).toBe(false);
    });

    it('opens on Enter release without saving and saves on a later Enter', async () => {
      render(column(() => editable()));
      vi.useFakeTimers();
      try {
        container().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        await vi.advanceTimersByTimeAsync(150);
        expect(component.editMode).toBe(false);
        expect(savedSpy).not.toHaveBeenCalled();

        container().dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true, cancelable: true }));
        fixture.detectChanges();
        await vi.advanceTimersByTimeAsync(100);
        expect(component.editMode).toBe(true);
        expect(document.activeElement).toBe(input());
        expect(savedSpy).not.toHaveBeenCalled();

        input()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        input()!.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
        expect(savedSpy).toHaveBeenCalledOnce();
        expect(component.editMode).toBe(false);
      } finally {
        vi.useRealTimers();
      }
    });

    it('should enter edit mode and show the input with the current value', async () => {
      render(column(() => editable()));

      await enterEditMode();

      expect(component.editMode).toBe(true);
      expect(input()?.value).toBe('original');
      expect(displayedText()).toBeUndefined();
    });

    it('should not let the click reach the table row', () => {
      render(column(() => editable()));
      const rowClickSpy = vi.fn().mockName('rowClick');
      fixture.nativeElement.addEventListener('click', rowClickSpy);

      container().click();

      expect(rowClickSpy).not.toHaveBeenCalled();
    });

    it('should focus and select the input once the delay has passed', async () => {
      render(column(() => editable()));
      vi.useFakeTimers();
      try {
        container().click();
        fixture.detectChanges();
        const selectSpy = vi.spyOn(input()!, 'select');

        await vi.advanceTimersByTimeAsync(99);
        const focusedBeforeDelay = document.activeElement === input();
        await vi.advanceTimersByTimeAsync(1);

        expect(focusedBeforeDelay).toBe(false);
        expect(document.activeElement).toBe(input());
        expect(selectSpy).toHaveBeenCalledExactlyOnceWith();
      } finally {
        vi.useRealTimers();
      }
    });

    it('should not fail when the input is gone before the delay has passed', async () => {
      render(column(() => editable()));
      vi.useFakeTimers();
      try {
        // Without a render the input never exists, like when edit mode is left within the delay.
        component.onSelect(new MouseEvent('click'));

        // An error thrown in the timer callback would be rethrown here and fail the test.
        await vi.advanceTimersByTimeAsync(100);

        expect(vi.getTimerCount()).toBe(0);
        expect(component.editMode).toBe(true);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  describe('focus leaving the editor', () => {
    it('should leave edit mode and discard changes when focus leaves to nowhere', async () => {
      render(column(() => editable()));
      await enterEditMode();
      typeIntoInput('changed');

      input()!.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      fixture.detectChanges();

      expect(component.editMode).toBe(false);
      expect(component.editable.value).toBe('original');
      expect(displayedText()).toBe('original');
      expect(savedSpy).not.toHaveBeenCalled();
    });

    it('should discard changes and release the edit when focus leaves for an unrelated button', async () => {
      fixture.componentRef.setInput('beginEdit', beginEdit);
      render(column(() => editable()));
      await enterEditMode();
      typeIntoInput('changed');

      button('Cancel').dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, relatedTarget: document.createElement('button') })
      );

      expect(component.editMode).toBe(false);
      expect(component.editable.value).toBe('original');
      expect(endEdit).toHaveBeenCalledExactlyOnceWith();
    });

    it('should keep edit mode and changes when focus moves to a button, so save and cancel still work', async () => {
      render(column(() => editable()));
      await enterEditMode();
      typeIntoInput('changed');

      input()!.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: button('Update Value') }));

      expect(component.editMode).toBe(true);
      expect(component.editable.value).toBe('changed');
    });
  });

  it('keeps the editor closed if the table cannot start an edit', () => {
    beginEdit.mockReturnValue(undefined);
    fixture.componentRef.setInput('beginEdit', beginEdit);
    render(column(() => editable()));

    container().click();
    fixture.detectChanges();

    expect(input()).toBeNull();
    expect(beginEdit).toHaveBeenCalledExactlyOnceWith(element);
  });

  it('ignores pointer and keyboard activation while the editor is disabled', () => {
    fixture.componentRef.setInput('beginEdit', beginEdit);
    fixture.componentRef.setInput('isEditDisabled', true);
    render(column(() => editable()));

    container().click();
    container().dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
    container().dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();

    expect(beginEdit).not.toHaveBeenCalled();
    expect(input()).toBeNull();
    expect(displayedText()).toBe('original');
    expect(container().getAttribute('aria-disabled')).toBe('true');
    expect(container().querySelector('.editable-pencil')).toBeNull();
  });

  it('releases the edit when its cell is removed', () => {
    fixture.componentRef.setInput('beginEdit', beginEdit);
    render(column(() => editable()));
    container().click();

    fixture.destroy();

    expect(endEdit).toHaveBeenCalledExactlyOnceWith();
  });

  describe('onEditableInputSaved', () => {
    it('should emit the edited value and leave edit mode when the save button is clicked', async () => {
      fixture.componentRef.setInput('beginEdit', beginEdit);
      render(column(() => editable()));
      await enterEditMode();
      typeIntoInput('changed');

      button('Update Value').click();
      fixture.detectChanges();

      expect(savedSpy).toHaveBeenCalledExactlyOnceWith(editable({ value: 'changed' }));
      expect(component.editMode).toBe(false);
      expect(displayedText()).toBe('changed');
      expect(endEdit).toHaveBeenCalledExactlyOnceWith();
    });

    it('should emit an empty value when the input was cleared', async () => {
      render(column(() => editable()));
      await enterEditMode();
      typeIntoInput('');

      button('Update Value').click();

      expect(savedSpy).toHaveBeenCalledExactlyOnceWith(editable({ value: '' }));
    });
  });

  describe('onEditableInputEnter', () => {
    it('should emit the edited value and leave edit mode when enter is pressed', async () => {
      render(column(() => editable()));
      await enterEditMode();
      typeIntoInput('changed');

      input()!.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter' }));
      fixture.detectChanges();

      expect(savedSpy).toHaveBeenCalledExactlyOnceWith(editable({ value: 'changed' }));
      expect(component.editMode).toBe(false);
      expect(input()).toBeNull();
    });

    it('should not emit for keys other than enter', async () => {
      render(column(() => editable()));
      await enterEditMode();

      input()!.dispatchEvent(new KeyboardEvent('keyup', { key: 'a' }));

      expect(savedSpy).not.toHaveBeenCalled();
      expect(component.editMode).toBe(true);
    });
  });

  describe('onClose', () => {
    it('should leave edit mode and restore the original value without emitting', async () => {
      fixture.componentRef.setInput('beginEdit', beginEdit);
      render(column(() => editable()));
      await enterEditMode();
      typeIntoInput('changed');

      button('Cancel').click();
      fixture.detectChanges();

      expect(component.editMode).toBe(false);
      expect(component.editable.value).toBe('original');
      expect(displayedText()).toBe('original');
      expect(savedSpy).not.toHaveBeenCalled();
      expect(endEdit).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
