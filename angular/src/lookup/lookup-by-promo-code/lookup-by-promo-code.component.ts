import { Component, OnInit } from '@angular/core';
import {  ActivatedRoute } from '@angular/router';
import { RegistrantListDto, RegistrantServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'lookup-by-promo-code',
    templateUrl: './lookup-by-promo-code.component.html',
    styleUrls: ['./lookup-by-promo-code.component.css']
})
export class LookupByPromoCodeComponent implements OnInit {

    constructor(
        private _registrantAppService: RegistrantServiceProxy,
        private route: ActivatedRoute
    ) {
    }

    eventId = 0;
    code: string;

    registrants: RegistrantListDto[];

    loading = false;

    ngOnInit() {
        this.route.params.subscribe(event => {
            this.eventId = event.eventId;
            this.code = event.code;
            this.getRegistrants();
        });
    }

    getRegistrants() {
        this.loading = true;
        this._registrantAppService.getRegistrantsByPromoCode(this.eventId, this.code)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => this.registrants = result.items);
    }
}
