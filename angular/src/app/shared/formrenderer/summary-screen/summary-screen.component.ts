import { Component, Injector, OnInit, AfterViewInit, ChangeDetectionStrategy, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ShoppingCartService, RegistrantBasket } from '../shopping-cart.service';
import { NavigationService } from '../navigation.service';
import * as _ from 'lodash';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-summary-screen',
    templateUrl: './summary-screen.component.html',
    styleUrls: ['./summary-screen.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class SummaryScreenComponent extends AppComponentBase implements OnInit, OnDestroy {

    registrants: RegistrantBasket[];

    subs: Subscription[] = [];

    constructor(
        injector: Injector,
        public shoppingCart: ShoppingCartService,
        private navigationService: NavigationService,
        private changeDetector: ChangeDetectorRef
    ) {
        super(injector);
    }

    ngOnInit() {
        this.init();
        this.subs.push(
            this.shoppingCart.registrantDeleted$.subscribe(() => {
                this.init();
                this.changeDetector.markForCheck();
            })
        );
    }

    init() {
        this.registrants = _.cloneDeep(this.shoppingCart.registrants); //was having a performance issue with using this object directly
        this.navigationService.scrollToTop();
    }

    ngOnDestroy() {
        this.subs.forEach(sub => sub.unsubscribe());
        this.subs = [];
    }


    editRegistrant(registrant: RegistrantBasket) {
        this.shoppingCart.editRegistrant(registrant);
        this.navigationService.navigateToFirstStep();
    }
}
