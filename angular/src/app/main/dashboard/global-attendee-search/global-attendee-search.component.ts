import { Component, OnInit, Injector } from '@angular/core';
import { RegistrantListDto, RegistrantServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'widget-global-attendee-search',
    templateUrl: './global-attendee-search.component.html',
    styleUrls: ['./global-attendee-search.component.css'],
})
export class GlobalAttendeeSearchComponent extends AppComponentBase {
    registrants: RegistrantListDto[] = [];

    constructor(injector: Injector, private _registrantService: RegistrantServiceProxy) {
        super(injector);
    }

    loading = false;

    usedOnce = false;

    search(firstName?: string, lastName?: string, companyName?: string, emailAddress?: string): void {
        // don't make network call if no data
        if (firstName === null && lastName === null && companyName === null && emailAddress === null) {
            return;
        }

        this.usedOnce = true;
        this.loading = true;
        this._registrantService
            .getRegistrants(
                undefined,
                undefined,
                undefined,
                undefined,
                undefined,
                firstName,
                lastName,
                companyName,
                emailAddress,
                undefined,
                undefined,
                undefined,
                undefined,
                undefined,
                undefined,
                undefined,
                'CreationTime DESC',
                10,
                0
            )
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => {
                this.registrants = result.items;
            });
    }
}
