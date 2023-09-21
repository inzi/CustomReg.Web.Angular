import { ChangeDetectorRef, Component, EventEmitter, Injector, OnInit, Output, ViewChild } from '@angular/core';
import { AddEventModalComponent } from '@app/admin/organization-units/add-event-modal.component';
import { AppComponentBase } from '@shared/common/app-component-base';
import { OrganizationUnitServiceProxy, OrganizationUnitEventListDto } from '@shared/service-proxies/service-proxies';
import { LazyLoadEvent } from 'primeng/components/common/lazyloadevent';
import { Paginator } from 'primeng/components/paginator/paginator';
import { Table } from 'primeng/components/table/table';
import { IBasicOrganizationUnitInfo } from './basic-organization-unit-info';
import { IEventWithOrganizationUnit } from './event-with-organization-unit';
import { IEventsWithOrganizationUnit } from './events-with-organization-unit';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'organization-unit-events',
    templateUrl: './organization-unit-events.component.html'
})
export class OrganizationUnitEventsComponent extends AppComponentBase implements OnInit {

    @Output() eventRemoved = new EventEmitter<IEventWithOrganizationUnit>();
    @Output() eventsAdded = new EventEmitter<IEventsWithOrganizationUnit>();

    @ViewChild('addEventModal', {static: true}) addEventModal: AddEventModalComponent;
    @ViewChild('dataTable', {static: true}) dataTable: Table;
    @ViewChild('paginator', {static: true}) paginator: Paginator;

    private _organizationUnit: IBasicOrganizationUnitInfo = null;

    constructor(
        injector: Injector,
        private _changeDetector: ChangeDetectorRef,
        private _organizationUnitService: OrganizationUnitServiceProxy
    ) {
        super(injector);
    }

    get organizationUnit(): IBasicOrganizationUnitInfo {
        return this._organizationUnit;
    }

    set organizationUnit(ou: IBasicOrganizationUnitInfo) {
        if (this._organizationUnit === ou) {
            return;
        }

        this._organizationUnit = ou;
        this.addEventModal.organizationUnitId = ou.id;
        if (ou) {
            this.refreshEvents();
        }
    }

    ngOnInit(): void {

    }

    getOrganizationUnitEvents(event?: LazyLoadEvent) {
        if (!this._organizationUnit) {
            return;
        }

        if (this.primengTableHelper.shouldResetPaging(event)) {
            this.paginator.changePage(0);

            return;
        }

        this.primengTableHelper.showLoadingIndicator();
        this._organizationUnitService.getOrganizationUnitEvents(
            this._organizationUnit.id,
            this.primengTableHelper.getSorting(this.dataTable),
            this.primengTableHelper.getMaxResultCount(this.paginator, event),
            this.primengTableHelper.getSkipCount(this.paginator, event)
        ).pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator())).subscribe(result => {
            this.primengTableHelper.totalRecordsCount = result.totalCount;
            this.primengTableHelper.records = result.items;
            this.primengTableHelper.hideLoadingIndicator();
        });
    }

    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    refreshEvents(): void {
        this.reloadPage();
    }

    openAddEventModal(): void {
        this.addEventModal.show();
    }

    removeEvent(event: OrganizationUnitEventListDto): void {
        this.message.confirm(
            this.l('RemoveEventFromOuWarningMessage', event.name, this.organizationUnit.displayName),
            this.l('AreYouSure'),
            isConfirmed => {
                if (isConfirmed) {
                    this._organizationUnitService
                        .removeEventFromOrganizationUnit(event.id, this.organizationUnit.id)
                        .subscribe(() => {
                            this.notify.success(this.l('SuccessfullyRemoved'));
                            this.eventRemoved.emit({
                                eventId: event.id,
                                ouId: this.organizationUnit.id
                            });

                            this.refreshEvents();
                        });
                }
            }
        );
    }

    addEvents(data: any): void {
        this.eventsAdded.emit({
            eventIds: data.eventIds,
            ouId: data.ouId
        });

        this.refreshEvents();
    }
}
