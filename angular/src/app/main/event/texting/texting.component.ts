import { Component, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'app-texting',
    templateUrl: './texting.component.html',
    styleUrls: ['./texting.component.css']
})
export class TextingComponent extends AppComponentBase {

    constructor(injector: Injector) {
        super(injector);
    }

    ngOnInit(): void {
        // Component initialization
    }
}
