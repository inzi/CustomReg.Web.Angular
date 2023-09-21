import { Component, Injector, Input, OnChanges } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FormListDto, EventServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'form-social-settings',
    templateUrl: './form-social-settings.component.html',
    styleUrls: ['./form-social-settings.component.css']
})
export class FormSocialSettingsComponent extends AppComponentBase implements OnChanges {

    @Input() form: FormListDto;

    editEnabled = false;

    gleaninEventToken = null;

    saving = false;

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    ngOnChanges() {
        this.gleaninEventToken = this.form.gleaninEventToken;
    }

    add() {
        this.gleaninEventToken = '';
        this.editEnabled = true;
    }

    save() {
        this.saving = true;
        this._eventService.putFormSocialMediaSettings(
            this.event.id,
            this.form.id,
            this.gleaninEventToken)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.editEnabled = false;
                this.form.gleaninEventToken = this.gleaninEventToken;
                this.notify.success(this.l('SavedSuccessfully'));
            });
    }

}
