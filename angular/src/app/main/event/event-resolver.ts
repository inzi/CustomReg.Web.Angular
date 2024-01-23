import { ActivatedRouteSnapshot, RouterStateSnapshot, Router, Resolve } from '@angular/router';
import { Observable } from 'rxjs';
import { Injectable, inject } from '@angular/core';
import { EventDto } from '@shared/service-proxies/service-proxies';
import { EventDataService } from '@app/shared/common/event-data.service';
import { catchError, map } from 'rxjs/operators';

// 

// export const EventResolver: ResolveFn<eventDto> = (route: ActivatedRouteSnapshot, state, RouterStateSnapshot) =>
// {
//     let eventId = +route.paramMap.get('eventId');

//     if (!eventId) {
//         return null;
//     }
//     console.log('EventResolve resolve', eventId);
//     return inject(EventDataService).getEvent(eventId)
//         .pipe(
//             map(event => {
//                 console.log('getevent back');
//                 console.log(event);
//                 if (event) {
//                     console.log('returning event');
//                     return event;
//                 } else { // id not found
//                     console.log('id not found');
//                     inject(Router).navigate(['/app']);
//                     return null;
//                 }
//             })
//         );
// }



@Injectable
({ 
    providedIn: 'root' 
})

// @Injectable()
export class EventResolver implements Resolve<EventDto> {

    constructor(
        private service: EventDataService,
        private router: Router
    ) { }

// //    doResolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<EventDto> {
//        doResolve(eventId: number): Observable<EventDto> {
//         //let eventId = +route.paramMap.get('eventId');

//         if (!eventId) {
//             return null;
//         }
//         console.log('EventResolve resolve', eventId);
//         return this.service.getEvent(eventId)
//             .pipe(
//                 map(event => {
//                     console.log('getevent back');
//                     console.log(event);
//                     if (event) {
//                         console.log('returning event');
//                         return event;
//                     } else { // id not found
//                         console.log('id not found');
//                         this.router.navigate(['/app']);
//                         return null;
//                     }
//                 })
//             );
//     }

    resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<EventDto> {
        
        let eventId = +route.paramMap.get('eventId');

        if (!eventId) {
            return null;
        }
        console.log('EventResolve resolve', eventId);
        return this.service.getEvent(eventId)
            .pipe(
                map((event: EventDto)=>{
                    if (event) {
                                console.log('returning event');
                                return event;
                            } else { // id not found
                                console.log('id not found');
                                this.router.navigate(['/app']);
                                return null;
                            }
                })
            );
                
                // map(event => {
                //     console.log('getevent back');
                //     console.log(event);
                //     if (event) {
                //         console.log('returning event');
                //         return event;
                //     } else { // id not found
                //         console.log('id not found');
                //         this.router.navigate(['/app']);
                //         return null;
                //     }
                // })
            // );
    }

    // export const heroResolver: ResolveFn<Hero> =
    // (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    //   return inject(HeroService).getHero(route.paramMap.get('id')!);
    // };

    //resolveEvent<eventDto> = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => 



    resolveFn(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<EventDto> {
        
        let eventId = +route.paramMap.get('eventId');

        if (!eventId) {
            return null;
        }
        console.log('EventResolve resolve', eventId);
        return this.service.getEvent(eventId)
            .pipe(
                map(event => {
                    console.log('getevent back');
                    console.log(event);
                    if (event) {
                        console.log('returning event');
                        return event;
                    } else { // id not found
                        console.log('id not found');
                        this.router.navigate(['/app']);
                        return null;
                    }
                })
            );
    }
}
