import { Component, OnInit, Injector, Input, OnChanges, SimpleChanges, EventEmitter, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FieldDto } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'registration-toolbox',
    templateUrl: './registration-toolbox.component.html',
    styleUrls: ['./registration-toolbox.component.less'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrationToolboxComponent extends AppComponentBase implements OnChanges {

    @Input() toolboxFields: FieldDto[];

    singleFields: FieldDto[] = [];
    multipleFields: FieldDto[] = [];
    sourceElement: any;
    constructor(
        injector: Injector,
        componentElement: ElementRef
    ) {
        super(injector);
        this.sourceElement = componentElement.nativeElement;

    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes["toolboxFields"]) {
            console.log('changes to toolboxFields');
            this.singleFields = this.toolboxFields.filter(itm => itm.unique);
            this.multipleFields = this.toolboxFields.filter(itm => !itm.unique);
        }
    }
}
