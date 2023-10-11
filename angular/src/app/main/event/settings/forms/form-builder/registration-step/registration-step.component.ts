import { Component, OnInit, Injector, Input, Output, EventEmitter, ElementRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { StepDto, FieldDto } from '@shared/service-proxies/service-proxies';


@Component({
    selector: 'registration-step',
    templateUrl: './registration-step.component.html',
    styleUrls: ['./registration-step.component.less']
})
export class RegistrationStepComponent extends AppComponentBase {

    @Input() step: StepDto = null;
    @Input() index: number;
    @Input() moveUpEnabled: boolean = false;
    @Input() moveDownEnabled: boolean = false;
    @Input() deleteEnabled: boolean = false;
    @Output() delete: EventEmitter<StepDto> = new EventEmitter<StepDto>();
    @Output() moveUp: EventEmitter<StepDto> = new EventEmitter<StepDto>();
    @Output() moveDown: EventEmitter<StepDto> = new EventEmitter<StepDto>();

    editable: boolean = false;


    sourceElement: any;

    constructor(
        injector: Injector,
        componentElement: ElementRef
    ) {
        super(injector);
        this.sourceElement = componentElement.nativeElement;
    }

    deleteStep() {
        this.message.confirm(
            '',
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this.delete.emit(this.step);
                    this.notify.success(this.l('SuccessfullyDeleted'));
                }
            }
        );
    }
}
