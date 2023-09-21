import { Component, Injector, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'app-multi-tool-type',
    templateUrl: './multi-tool-type.component.html',
    styleUrls: ['./multi-tool-type.component.css']
})
export class MultiToolTypeComponent extends AppComponentBase implements OnInit {

    @Input() type: string;
    @Output() typeChange = new EventEmitter<string>();

    constructor(
        injector: Injector,
    ) {
        super(injector);

    }

    ngOnInit() {
    }

}
