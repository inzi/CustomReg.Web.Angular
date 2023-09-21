import { Component, OnInit, Injector } from '@angular/core';
import { EventServiceProxy, PromoCodesListDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';

@Component({
    selector: 'widget-top-promo-codes',
    templateUrl: './top-promo-codes.component.html',
    styleUrls: ['./top-promo-codes.component.css']
})
export class TopPromoCodesComponent extends AppComponentBase implements OnInit {

    promoCodes: PromoCodesListDto[] = [];

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    loading = false;

    ngOnInit() {
        this.getTopTenPromoCodes();
    }

    getTopTenPromoCodes() {
        this.loading = true;
        this._eventService.getPromoCodes(this.event.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.promoCodes = result.items
                    .sort((a, b) => a.uses > b.uses ? -1 : 1)
                    .filter(x => x.uses > 0)
                    .slice(0, 10);
            });
    }
}
