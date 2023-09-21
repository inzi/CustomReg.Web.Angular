import { Component, forwardRef, ChangeDetectionStrategy } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormFieldComponent } from '@app/shared/formrenderer/form-field/form-field.component';
import { UploadFileOutput } from '@shared/service-proxies/service-proxies';
import { AppConsts } from '@shared/AppConsts';

@Component({
  selector: 'form-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    }
  ],
})
export class FileUploadComponent extends FormFieldComponent implements ControlValueAccessor {

  uploadUrl = AppConsts.remoteServiceBaseUrl + '/RegistrantFileUpload/UploadFiles';
  progress = 0;

  done = false;

  imageUrl = '';

  disabled = false;

  onChange;
  onTouched;

  writeValue(value: UploadFileOutput): void {
    if (value) {
      this.done = true;
    }
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }


  // upload completed event
  onUpload(event): void {
    let dto = UploadFileOutput.fromJS(event.originalEvent.body.result[0]);
    this.done = true;
    this.imageUrl = dto.publicFileUri;
    this.onChange(dto);
  }

  onProgress(event) {
    this.progress = event.progress;
  }

  onBeforeSend(event): void {
    event.xhr.setRequestHeader('Authorization', 'Bearer ' + abp.auth.getToken());
    this.progress = 0;
    this.done = false;
  }

}
