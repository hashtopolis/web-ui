import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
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
export class HTTableTypeEditableComponent implements OnInit {
  editable: HTTableEditable<BaseModel>;
  original: string;

  @Input() element: BaseModel;
  @Input() tableColumn: HTTableColumn;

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

  onActivationKey(event: Event): void {
    if (!this.editMode) {
      event.preventDefault();
      this.onSelect(event);
    }
  }

  onSelect(event: Event): void {
    event.stopPropagation();

    this.editMode = true;

    setTimeout(() => {
      if (this.editableInput) {
        this.editableInput.nativeElement.focus();
      }
    }, 100);
  }

  onBlur(event: FocusEvent): void {
    const targetElement = event.relatedTarget as HTMLElement;
    if (!targetElement || targetElement.tagName.toLowerCase() !== 'button') {
      event.stopPropagation();
      this.editMode = false;
      this.editable.value = this.original;
    }
  }

  onFocus(event: FocusEvent): void {
    event.stopPropagation();
    this.editableInput.nativeElement.select();
  }

  onEditableInputSaved(event: MouseEvent): void {
    event.stopPropagation();
    this.editableInputSaved.emit(this.editable);
    this.editMode = false;
  }

  onEditableInputEnter(event: Event): void {
    event.stopPropagation();
    this.editableInputSaved.emit(this.editable);
    this.editMode = false;
  }

  onClose(event: MouseEvent): void {
    event.stopPropagation();
    this.editMode = false;
    this.editable.value = this.original;
  }
}
