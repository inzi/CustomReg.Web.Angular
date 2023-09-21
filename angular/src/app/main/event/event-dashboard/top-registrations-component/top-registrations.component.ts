import { Component, OnInit, Injector } from '@angular/core';
import { RegistrantServiceProxy, RegistrantListDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize } from 'rxjs/operators';

@Component({
    selector: 'widget-top-registrations',
    templateUrl: './top-registrations.component.html',
    styleUrls: ['./top-registrations.component.css']
})
export class TopRegistrationsComponent extends AppComponentBase implements OnInit {

    registrants: RegistrantListDto[] = [];

    constructor(
        injector: Injector,
        private _registrantService: RegistrantServiceProxy
    ) {
        super(injector);
    }

    loading = false;

    getLastRegistrations(): void {
        this.loading = true;
        this._registrantService.getRegistrants(
            this.event.id,
            undefined, undefined,
            undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined,
            undefined, undefined, undefined, undefined,
            'CreationTime DESC',
            10, 0
        )
        .pipe(finalize(() => this.loading = false))
        .subscribe((result) => {
            this.registrants = result.items;
        });
    }

    ngOnInit() {
        this.getLastRegistrations();
    }

}
