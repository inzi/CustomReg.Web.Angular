import { Injectable } from '@angular/core';
import { EventServiceProxy, EventDto } from '@shared/service-proxies/service-proxies';
import { Observable } from 'rxjs';
import { BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

// @Injectable()
@Injectable
({ 
    providedIn: 'root' 
})
export class EventDataService {

  constructor(
    private service: EventServiceProxy
  ) { }

  private eventBasicDetails = new BehaviorSubject<EventDto>(null);
  $eventChanged = this.eventBasicDetails.asObservable();

  getEvent(id: number): Observable<EventDto> {
    return this.service.getEvent(id)
      .pipe(tap((e: EventDto) => this.eventBasicDetails.next(e)));
  }

  clearEvent() {
    this.eventBasicDetails.next(null);
  }

  refresh(): void {
    this.getEvent(this.eventBasicDetails.value.id)
      .subscribe(() => {}); // make hot
  }

}
