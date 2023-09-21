import { Component, Injector, Input, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { FieldDto } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'reg-settings',
    templateUrl: './reg-settings.component.html',
    styleUrls: ['./reg-settings.component.less']
})
export class RegSettingsComponent extends AppComponentBase {

    @Input() field: FieldDto;

    @Output() saveChanges: EventEmitter<any> = new EventEmitter<any>();

    selections = this.event.selections;

    constructor(
        injector: Injector,
    ) {
        super(injector);
    }

    save() {
        this.saveChanges.emit();
    }
}
