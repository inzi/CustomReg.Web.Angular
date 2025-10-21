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
    filteredTickets: string[] = [];

    // Store original data for individual cancel functionality
    originalPackages: any[] = [];
    originalSelections: any[] = [];
    originalGuestTickets: any = null;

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
        this.filteredTickets = [...this.tickets];
    }

    filterTickets(event: any) {
        const query = event.query.toLowerCase();
        this.filteredTickets = this.tickets.filter(ticket => 
            ticket.toLowerCase().includes(query)
        );
    }

    addTicketToPackage(selectedTicket: any, packageItem: any) {
        if (selectedTicket && !packageItem.tickets.includes(selectedTicket)) {
            packageItem.tickets.push(selectedTicket);
        }
    }

    removeTicketFromPackage(packageItem: any, index: number) {
        packageItem.tickets.splice(index, 1);
    }

    addTicketToGuestTickets(selectedTicket: any) {
        if (selectedTicket && !this.guestTickets.tickets.includes(selectedTicket)) {
            this.guestTickets.tickets.push(selectedTicket);
        }
    }

    removeTicketFromGuestTickets(index: number) {
        this.guestTickets.tickets.splice(index, 1);
    }

    addTicketToSelection(selectedTicket: any, selection: any) {
        if (selectedTicket && !selection.tickets.includes(selectedTicket)) {
            selection.tickets.push(selectedTicket);
        }
    }

    removeTicketFromSelection(selection: any, index: number) {
        selection.tickets.splice(index, 1);
    }

    // Check if any package is being edited
    isAnyPackageBeingEdited(): boolean {
        return this.packages && this.packages.some((pkg: any) => pkg.editEnabled);
    }

    // Check if any selection is being edited
    isAnySelectionBeingEdited(): boolean {
        return this.selections && this.selections.some((selection: any) => selection.editEnabled);
    }

    // Check if guest tickets are being edited
    isGuestTicketsBeingEdited(): boolean {
        return this.guestTickets && (this.guestTickets as any).editEnabled;
    }

    // Cancel editing for a specific package
    cancelPackageEdit(packageItem: any) {
        // Find the original package data
        const originalPackage = this.originalPackages.find(pkg => pkg.productId === packageItem.productId);
        if (originalPackage) {
            // Clear the current tickets array
            packageItem.tickets.length = 0;
            // Restore the original tickets
            packageItem.tickets.push(...originalPackage.tickets);
            // Exit edit mode
            packageItem.editEnabled = false;
        }
    }

    // Cancel editing for guest tickets
    cancelGuestTicketsEdit() {
        if (this.originalGuestTickets) {
            // Clear the current tickets array
            this.guestTickets.tickets.length = 0;
            // Restore the original tickets
            this.guestTickets.tickets.push(...this.originalGuestTickets.tickets);
            // Exit edit mode
            (this.guestTickets as any).editEnabled = false;
        }
    }

    // Cancel editing for a specific selection
    cancelSelectionEdit(selection: any) {
        // Find the original selection data
        const originalSelection = this.originalSelections.find(sel => sel.productId === selection.productId);
        if (originalSelection) {
            // Clear the current tickets array
            selection.tickets.length = 0;
            // Restore the original tickets
            selection.tickets.push(...originalSelection.tickets);
            // Exit edit mode
            selection.editEnabled = false;
        }
    }

    // managing tickets

    addTicket(ticketName: string) {
        this.creatingTicket = true;
        this._eventService.createTicket(this.event.id, ticketName)
            .pipe(finalize(() => this.creatingTicket = false))
            .subscribe(result => {
                this.event.tickets.push(result);
                this.tickets = this.event.tickets.map(t => t.name);
                this.filteredTickets = [...this.tickets];
                this.createTicketName = null;
                this.notify.success(this.l('SuccessfullyAdded'));
            });
    }
    deleteTicket(ticket: TicketDto) {
        this._eventService.deleteTicket(this.event.id, ticket.id)
            .subscribe(() => {
                _.pull(this.event.tickets, ticket);
                _.pull(this.tickets, ticket.name);
                this.filteredTickets = [...this.tickets];
                this.notify.success(this.l('SuccessfullyRemoved'));
            });
    }

    getPackages() {
        this.loadingPackages = true;
        this._eventService.getPackagesTickets(this.event.id)
            .pipe(finalize(() => this.loadingPackages = false))
            .subscribe((result) => {
                // Filter out deleted packages by checking if they exist in event.packages
                const activePackageIds = (this.event.packages || []).map(p => p.id);
                const filteredItems = result.items.filter(pkg => activePackageIds.includes(pkg.productId));
                
                this.packages = filteredItems.map(pkg => ({ ...pkg, editEnabled: false })) as any;
                // Store original data for cancel functionality - create deep copies
                this.originalPackages = filteredItems.map(pkg => ({
                    productId: pkg.productId,
                    productName: pkg.productName,
                    tickets: [...(pkg.tickets || [])], // Deep copy of tickets array
                    editEnabled: false
                })) as any;
            });
    }

    savePackages(): void {
        this.loadingPackages = true;
        // Create new DTO instances without editEnabled property
        const packagesToSave = this.packages.map((pkg: any) => {
            return new ProductTicketsListDto({
                productId: pkg.productId,
                productName: pkg.productName,
                tickets: pkg.tickets
            });
        });
        
        // console.log('Saving packages:', packagesToSave);
        // console.log('Event ID:', this.event.id);
        
        this._eventService.putPackagesTickets(new EventInputListDtoOfProductTicketsListDto({
            eventId: this.event.id,
            items: packagesToSave
        }))
            .pipe(finalize(() => this.loadingPackages = false))
            .subscribe({
                next: (result) => {
                    this.notify.success(this.l('SuccessfullySaved'));
                    // Update original data to reflect the saved state
                    this.originalPackages = this.packages.map(pkg => ({
                        productId: pkg.productId,
                        productName: pkg.productName,
                        tickets: [...(pkg.tickets || [])], // Deep copy of tickets array
                        editEnabled: false
                    }));
                    this.getPackages();
                },
                error: (error) => {
                    console.error('Error saving packages:', error);
                    this.notify.error(this.l('SaveFailed') || 'Failed to save packages');
                }
            });
    }

    //BEGIN Selections


    getSelections() {
        this.loadingSelections = true;
        this._eventService.getSelectionsTickets(this.event.id)
            .pipe(finalize(() => this.loadingSelections = false))
            .subscribe((result) => {
                // Filter out deleted selections by checking if they exist in event.selections
                const activeSelectionIds = (this.event.selections || []).map(s => s.id);
                const filteredItems = result.items.filter(selection => activeSelectionIds.includes(selection.productId));
                
                this.selections = filteredItems.map(selection => ({ ...selection, editEnabled: false })) as any;
                // Store original data for cancel functionality - create deep copies
                this.originalSelections = filteredItems.map(selection => ({
                    productId: selection.productId,
                    productName: selection.productName,
                    tickets: [...(selection.tickets || [])], // Deep copy of tickets array
                    editEnabled: false
                })) as any;
            });
    }

    saveSelections(): void {
        this.loadingSelections = true;
        // Create new DTO instances without editEnabled property
        const selectionsToSave = this.selections.map((selection: any) => {
            return new ProductTicketsListDto({
                productId: selection.productId,
                productName: selection.productName,
                tickets: selection.tickets
            });
        });
        
        // console.log('Saving selections:', selectionsToSave);
        // console.log('Event ID:', this.event.id);
        
        this._eventService.putSelectionsTickets(new EventInputListDtoOfProductTicketsListDto({
            eventId: this.event.id,
            items: selectionsToSave
        }))
            .pipe(finalize(() => this.loadingSelections = false))
            .subscribe({
                next: (result) => {
                    this.notify.success(this.l('SuccessfullySaved'));
                    // Update original data to reflect the saved state
                    this.originalSelections = this.selections.map(selection => ({
                        productId: selection.productId,
                        productName: selection.productName,
                        tickets: [...(selection.tickets || [])], // Deep copy of tickets array
                        editEnabled: false
                    }));
                    this.getSelections();
                },
                error: (error) => {
                    console.error('Error saving selections:', error);
                    this.notify.error(this.l('SaveFailed') || 'Failed to save selections');
                }
            });
    }

    //BEGIN GuestTickets

    getGuestTickets() {
        this.loadingGuestTickets = true;
        this._eventService.getGuestTickets(this.event.id)
            .pipe(finalize(() => this.loadingGuestTickets = false))
            .subscribe((result) => {
                this.guestTickets = { ...result, editEnabled: false } as any;
                // Store original data for cancel functionality - create deep copy
                this.originalGuestTickets = {
                    tickets: [...(result.tickets || [])], // Deep copy of tickets array
                    editEnabled: false
                } as any;
            });
    }

    saveGuestTickets(): void {
        this.loadingGuestTickets = true;
        // Remove editEnabled property before sending to API
        const { editEnabled, ...guestTicketsToSave } = this.guestTickets as any;
        
        this._eventService.putGuestTickets(this.event.id, guestTicketsToSave)
            .subscribe((result) => {
                this.notify.success(this.l('SuccessfullySaved'));
                // Update original data to reflect the saved state
                this.originalGuestTickets = {
                    tickets: [...(this.guestTickets.tickets || [])], // Deep copy of tickets array
                    editEnabled: false
                };
                this.getGuestTickets();
            });
    }

}
