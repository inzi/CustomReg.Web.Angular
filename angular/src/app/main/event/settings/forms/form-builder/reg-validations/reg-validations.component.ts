import { Component, Injector, Input, Output, EventEmitter, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { StepDto, FieldDto } from '@shared/service-proxies/service-proxies';


@Component({
    selector: 'reg-validations',
    templateUrl: './reg-validations.component.html',
    styleUrls: ['./reg-validations.component.less']
})
export class RegValidationsComponent extends AppComponentBase {

    @Input() field: FieldDto = undefined;
    @Output() saveChanges: EventEmitter<void> = new EventEmitter<void>();

    constructor(
        injector: Injector,
    ) {
        super(injector);
    }

}
