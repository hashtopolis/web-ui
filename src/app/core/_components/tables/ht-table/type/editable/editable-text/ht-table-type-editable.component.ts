import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';

import { BaseModel } from '@models/base.model';

import { HTTableColumn, HTTableEditable } from '@components/tables/ht-table/ht-table.models';

@Component({
  selector: 'ht-table-editable',
  templateUrl: './ht-table-type-editable.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class HTTableTypeEditableComponent implements OnInit, OnDestroy {
  editable: HTTableEditable<BaseModel>;
  original: string;
  private endEdit: (() => void) | undefined;
  private focusTimer?: ReturnType<typeof setTimeout>;

  @Input() element: BaseModel;
  @Input() tableColumn: HTTableColumn;
  @Input() beginEdit?: (row: BaseModel) => (() => void) | undefined;
  @Input() isEditDisabled = false;

  @Output() editableInputSaved: EventEmitter<HTTableEditable<BaseModel>> = new EventEmitter<
    HTTableEditable<BaseModel>
  >();
  @ViewChild('editableInput') editableInput: ElementRef;

  editMode = false;

  ngOnInit(): void {
    if (this.tableColumn.editable) {
      this.editable = this.tableColumn.editable(this.element);
      this.original = this.editable.value;
    }
  }

  ngOnDestroy(): void {
    this.leaveEditMode();
  }

  onActivationKey(event: Event): void {
    if (!this.editMode) {
      event.preventDefault();
      this.onSelect(event);
    }
  }

  onSelect(event: Event): void {
    event.stopPropagation();
    if (this.isEditDisabled) {
      return;
    }
    if (this.beginEdit) {
      this.endEdit = this.beginEdit(this.element);
      if (!this.endEdit) {
        return;
      }
    }

    this.editMode = true;

    this.focusTimer = setTimeout(() => {
      if (this.editableInput) {
        this.editableInput.nativeElement.focus();
      }
    }, 100);
  }

  onEditorFocusOut(event: FocusEvent): void {
    const editor = event.currentTarget as HTMLElement;
    if (this.editMode && !editor.contains(event.relatedTarget as Node | null)) {
      this.onClose(event);
    }
  }

  onFocus(event: FocusEvent): void {
    event.stopPropagation();
    this.editableInput.nativeElement.select();
  }

  onEditableInputSaved(event: MouseEvent): void {
    this.save(event);
  }

  onEditableInputEnter(event: Event): void {
    this.save(event);
  }

  private save(event: Event): void {
    event.stopPropagation();
    this.editableInputSaved.emit(this.editable);
    this.leaveEditMode();
  }

  onClose(event: Event): void {
    event.stopPropagation();
    this.editable.value = this.original;
    this.leaveEditMode();
  }

  private leaveEditMode(): void {
    this.editMode = false;
    clearTimeout(this.focusTimer);
    this.endEdit?.();
    this.endEdit = undefined;
  }
}
