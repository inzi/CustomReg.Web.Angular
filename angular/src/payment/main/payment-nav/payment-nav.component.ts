import { Component, Output, Injector, OnInit, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'app-payment-nav',
    templateUrl: './payment-nav.component.html',
    styleUrls: ['./payment-nav.component.css'],
})
export class PaymentNavComponent extends AppComponentBase implements OnInit {
    @Output() isBasicInfoDisplayed = new EventEmitter<boolean>();

    constructor(injector: Injector) {
        super(injector);
    }

    changeView(viewName: string) {
        console.log(viewName);
        if (viewName == 'Basic') {
            this.isBasicInfoDisplayed.emit(true);
        } else {
            this.isBasicInfoDisplayed.emit(false);
        }
    }

    ngOnInit() {}
}
