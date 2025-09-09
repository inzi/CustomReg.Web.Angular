import { Component, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EventServiceProxy, EventListDto } from '@shared/service-proxies/service-proxies';

import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
import { DateTime } from 'luxon';
import { LazyLoadEvent } from 'primeng/api';
import { Table } from 'primeng/table';

@Component({
    templateUrl: './events.component.html',
    styleUrls: ['./events.component.less'],
    animations: [appModuleAnimation()]
})
export class EventsComponent extends AppComponentBase {

    @ViewChild('eventsGrid') eventsGrid: Table;
    rows = 10;
    totalRecords: number;
    lazyRefreshEvent: LazyLoadEvent;

    loading = false;

    events: EventListDto[] = [];
    selectedEvent: EventListDto;

    navigatingToEvent: any;

    year: number = undefined;
    years: number[];

    canEditEvents = this.isGranted('Pages.Tenant.Events.Edit') || this.isGranted('Pages.Tenant.Events.Copy') || this.isGranted('Pages.Tenant.Events.Delete');

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);

        let currentYear = DateTime.now().year; // moment().year();
        this.years = [currentYear + 2, currentYear + 1, currentYear, currentYear - 1, currentYear - 2, currentYear - 3, currentYear - 4];
    }

    getEventsLazy(event: LazyLoadEvent) {
        this.lazyRefreshEvent = event;
        this.loading = true;

        let sorting = event.sortField + ' ' + (event.sortOrder === 1 ? 'ASC' : 'DESC');

        this._eventService.getEvents(
            event.filters.name ? event.filters.name.value : undefined,
            undefined,
            this.year,
            true,
            sorting,
            event.rows, event.first
        )
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.events = result.items;
                this.totalRecords = result.totalCount;
            });
    }

    refresh() {
        if (this.lazyRefreshEvent) {
            this.getEventsLazy(this.lazyRefreshEvent);
        }
    }

    filterYear(year: number) {
        this.year = year;
        let params = this.lazyRefreshEvent || {
            filters: {}
        };
        this.getEventsLazy(params);
    }

    copyEvent(event: EventListDto): void {
        this.loading = true;
        this._eventService.copyEvent(event).subscribe(() => {
            this.notify.info(this.l('CopiedSuccessfully'));
            this.refresh();
        });
    }

    deleteEvent(event: EventListDto): void {
        this.message.confirm(
            this.l('AreYouSureToDeleteTheEvent', event.name),'',
            isConfirmed => {
                if (isConfirmed) {
                    this.loading = true;
                    this.selectedEvent = undefined;
                    this._eventService.deleteEvent(event.id).subscribe(() => {
                        this.selectedEvent = undefined;
                        this.notify.info(this.l('SuccessfullyDeleted'));
                        this.refresh();
                    });
                }
            }
        );
    }

    get yearDisplayText(): string {
        return this.year ? this.year.toString() : this.l('Year');
    }

}
