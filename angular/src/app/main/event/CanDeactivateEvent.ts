import { CanDeactivate, ActivatedRouteSnapshot, RouterStateSnapshot } from "@angular/router";
import { Injectable } from '@angular/core';
import { EventDataService } from '@app/shared/common/event-data.service';
import { AppComponentBase } from '@shared/common/app-component-base';

@Injectable()
export class CanDeactivateEvent implements CanDeactivate<AppComponentBase> {
    constructor(private eventDataService: EventDataService) { }

    canDeactivate(component: AppComponentBase, route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
        this.eventDataService.clearEvent();
        return  true;
    }
}
