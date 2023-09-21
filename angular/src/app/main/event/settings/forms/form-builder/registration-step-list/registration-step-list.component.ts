import { Component, OnInit, Injector, Input, Output, EventEmitter,
    ElementRef, ViewChild, ViewContainerRef, ComponentFactoryResolver, ComponentFactory, ComponentRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RegistrationStepComponent } from '../registration-step/registration-step.component';
import { DragulaService } from 'ng2-dragula/ng2-dragula';
import { StepDto, FieldDto } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';

@Component({
    selector: 'registration-step-list',
    templateUrl: './registration-step-list.component.html',
    styleUrls: ['./registration-step-list.component.less']
})
export class RegistrationStepListComponent extends AppComponentBase {
    @Input() registerSteps: StepDto[] = [];

    @Output() onDelete: EventEmitter<StepDto> = new EventEmitter<StepDto>();
    @Output() onChange = new EventEmitter();

    constructor(
        injector: Injector,
    ) {
        super(injector);
    }

    deleteStep(step) {
        _.pull(this.registerSteps, step);
        this.onDelete.emit(step);
        this.onChange.emit();
    }

    moveUp(step: StepDto) {
        let currentIndex = this.registerSteps.indexOf(step);
        this.registerSteps.splice(currentIndex, 1);
        this.registerSteps.splice(currentIndex - 1, 0, step);

        this.onChange.emit();
    }

    moveDown(step: StepDto) {
        let currentIndex = this.registerSteps.indexOf(step);
        this.registerSteps.splice(currentIndex, 1);
        this.registerSteps.splice(currentIndex + 1, 0, step);

        this.onChange.emit();
    }

    addStep() {
        this.registerSteps.push(StepDto.fromJS({ name: '', fields: [] }));
        this.onChange.emit();
    }


}
