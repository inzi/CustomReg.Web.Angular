import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EventServiceProxy, CopyEventToTenantDto, EntityDto } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-copy-event',
    templateUrl: './copy-event.component.html',
    styleUrls: ['./copy-event.component.css'],
})
export class CopyEventComponent extends AppComponentBase {
    targetTenantName: string;
    eventId: number;

    loading = false;

    constructor(injector: Injector, private _eventService: EventServiceProxy) {
        super(injector);
    }

    disableButton(): boolean {
        return (
            this.targetTenantName === null ||
            this.targetTenantName === undefined ||
            this.targetTenantName === '' ||
            this.eventId === null ||
            this.eventId === undefined
        );
    }

    copyEvent(): void {
        this.loading = true;
        this._eventService
            .copyEventToTenant(
                CopyEventToTenantDto.fromJS({
                    eventToCopy: EntityDto.fromJS({ id: this.eventId }),
                    targetTenantName: this.targetTenantName,
                })
            )
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => {
                this.message.success(this.l('Copied'));
            });
    }
}
