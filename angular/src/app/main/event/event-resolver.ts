import { Resolve, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { EventDto } from '@shared/service-proxies/service-proxies';
import { EventDataService } from '@app/shared/common/event-data.service';
import { map } from 'rxjs/operators';

@Injectable()
export class EventResolver implements Resolve<EventDto> {

    constructor(
        private service: EventDataService,
        private router: Router
    ) { }

    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<EventDto> {

        let eventId = +route.paramMap.get('eventId');

        if (!eventId) {
            return null;
        }

        return this.service.getEvent(eventId)
            .pipe(
                map(event => {
                    if (event) {
                        return event;
                    } else { // id not found
                        this.router.navigate(['/app']);
                        return null;
                    }
                })
            );
    }
}
