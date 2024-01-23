import { Component, OnInit, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

import { EventServiceProxy, ProductTicketsListDto, TicketDto, EventInputListDtoOfProductTicketsListDto, GuestTicketsListDto } from '@shared/service-proxies/service-proxies';

import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'app-assign-tickets',
    templateUrl: './assign-tickets.component.html',
    styleUrls: ['./assign-tickets.component.css'],
    animations: [appModuleAnimation()]
})
export class AssignTicketsComponent extends AppComponentBase implements OnInit {

    tickets: string[];

    loadingPackages = true;
    packages: ProductTicketsListDto[];

    loadingSelections = true;
    selections: ProductTicketsListDto[];

    loadingGuestTickets = true;
    // TEMP FIX to any
    guestTickets: GuestTicketsListDto | any;

    createTicketName: string;
    creatingTicket = false;

    constructor(
        private _eventService: EventServiceProxy,
        injector: Injector
    ) {
        super(injector);
    }

    ngOnInit() {
        this.getPackages();
        this.getSelections();
        this.getGuestTickets();
        this.tickets = this.event.tickets.map(t => t.name);
    }

    // managing tickets

    addTicket(ticketName: string) {
        this.creatingTicket = true;
        this._eventService.createTicket(this.event.id, ticketName)
            .pipe(finalize(() => this.creatingTicket = false))
            .subscribe(result => {
                this.event.tickets.push(result);
                this.tickets = this.event.tickets.map(t => t.name);
                this.createTicketName = null;
                this.notify.success('SuccessfullyAdded');
            });
    }
    deleteTicket(ticket: TicketDto) {
        this._eventService.deleteTicket(this.event.id, ticket.id)
            .subscribe(() => {
                _.pull(this.event.tickets, ticket);
                _.pull(this.tickets, ticket.name);
                this.notify.success('SuccessfullyRemoved');
            });
    }

    getPackages() {
        this.loadingPackages = true;
        this._eventService.getPackagesTickets(this.event.id)
            .pipe(finalize(() => this.loadingPackages = false))
            .subscribe((result) => {
                this.packages = result.items;
            });
    }

    savePackages(): void {
        this.loadingPackages = true;
        this._eventService.putPackagesTickets(new EventInputListDtoOfProductTicketsListDto({
            eventId: this.event.id,
            items: this.packages
        }))
            .subscribe((result) => {
                this.notify.success(this.l('SuccessfullySaved'));
                this.getPackages();
            });
    }

    //BEGIN Selections


    getSelections() {
        this.loadingSelections = true;
        this._eventService.getSelectionsTickets(this.event.id)
            .pipe(finalize(() => this.loadingSelections = false))
            .subscribe((result) => {
                this.selections = result.items;
            });
    }

    saveSelections(): void {
        this.loadingSelections = true;
        this._eventService.putSelectionsTickets(new EventInputListDtoOfProductTicketsListDto({
            eventId: this.event.id,
            items: this.selections
        }))
            .subscribe((result) => {
                this.notify.success(this.l('SuccessfullySaved'));
                this.getSelections();
            });
    }

    //BEGIN GuestTickets

    getGuestTickets() {
        this.loadingGuestTickets = true;
        this._eventService.getGuestTickets(this.event.id)
            .pipe(finalize(() => this.loadingGuestTickets = false))
            .subscribe((result) => {
                this.guestTickets = result;
            });
    }

    saveGuestTickets(): void {
        this.loadingGuestTickets = true;
        this._eventService.putGuestTickets(this.event.id, this.guestTickets)
            .subscribe((result) => {
                this.notify.success(this.l('SuccessfullySaved'));
                this.getGuestTickets();
            });
    }

}
