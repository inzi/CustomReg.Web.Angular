import { Component, forwardRef, Input } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor, FormControl } from '@angular/forms';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-pdf-editor',
  templateUrl: './pdf-editor.component.html',
  styleUrls: ['./pdf-editor.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PdfEditorComponent),
      multi: true,
    }
  ],
})
export class PdfEditorComponent implements ControlValueAccessor {

  @Input() rows = 20;

  definition = new FormControl();

  viewerDefinition = '';

  onChange;
  onTouched;

  writeValue(val: string): void {
    if (val) {
      this.definition.setValue(this.prettyJson(val), { emitEvent: false });
      this.viewerDefinition = val;
    } else {
      this.definition.setValue(null, { emitEvent: false });
      this.viewerDefinition = '';
    }
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    isDisabled ? this.definition.disable() : this.definition.enable();
  }

  touch() {
    this.onTouched();
  }

  private prettyJson(val: string) {
    try {
      let pretty = JSON.stringify(JSON.parse(val), undefined, 2); //pretty json
      return pretty;
    } catch {
      return val;
    }
  }

  constructor() {
    this.definition.valueChanges
      .pipe(debounceTime(1000))
      .subscribe(val => {
        this.viewerDefinition = val;
        this.onChange(val);
      });
  }

}
