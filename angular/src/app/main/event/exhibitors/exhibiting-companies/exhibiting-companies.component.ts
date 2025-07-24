import { Component, AfterViewInit, Injector, ViewChild, Output, EventEmitter, ChangeDetectorRef, Input } from '@angular/core';
import { Location } from '@angular/common';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ExhibitingCompanyServiceProxy, ExhibitingCompanyListDto } from '@shared/service-proxies/service-proxies';
import { AppConsts } from '@shared/AppConsts';

import { BehaviorSubject } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { EditExhibitingCompanyModalComponent } from 'exhibitor/edit-exhibiting-company-modal/edit-exhibiting-company-modal.component';
import { EventDto } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'app-exhibiting-companies',
    templateUrl: './exhibiting-companies.component.html',
    styleUrls: ['./exhibiting-companies.component.css']
})
export class ExhibitingCompaniesComponent extends AppComponentBase implements AfterViewInit {

    selectedCompany: ExhibitingCompanyListDto;

    private loading = new BehaviorSubject(true);
    loading$ = this.loading.asObservable();

    exhibitingCompanies = new Array<ExhibitingCompanyListDto>();

    bulkEditEnabled = false;

    @ViewChild('editExhibitingCompanyModal') editExhibitingCompanyModal: EditExhibitingCompanyModalComponent;

    @Input() event: EventDto;

    public reset() {
        this.getExhibitingCompanies();
    }

    public add() {
        this.editExhibitingCompanyModal.title = this.l('AddExhibitingCompany');
        this.editExhibitingCompanyModal.show();
    }

    getExhibitingCompanies(preserveSelection?: ExhibitingCompanyListDto): void {
        this.loading.next(true);

        this._exhibitingCompanyService.getExhibitingCompanies(this.event.id, undefined, '', 5000, 0)
            .subscribe((result) => {
                this.exhibitingCompanies = result.items;

                // Preserve selection if provided
                if (preserveSelection) {
                    this.selectedCompany = this.exhibitingCompanies.find(x => x.id === preserveSelection.id);
                }
                
                this.loading.next(false);
            });
    }

    get companiesReadyForWelcomeEmail() {
        return this.exhibitingCompanies
            .filter(c => c.emailAddress &&
                !c.registrantsCount &&
                c.allotmentsCount
            ).length;
    }

    bulkSendWelcomeEmail() {
        this.message.confirm(
            this.l('BulkSendWelcomeEmailWarningMessage', this.companiesReadyForWelcomeEmail),'',
            isConfirmed => {
                if (isConfirmed) {
                    this.loading.next(true);
                    this._exhibitingCompanyService.bulkSendWelcomeEmail(this.event.id)
                        .subscribe((result) => {
                            this.notify.success(this.l('BulkSendWelcomeEmailSuccessMessage', result), this.l('Success'), {
                                'timeOut': '20000'
                            });
                            this.loading.next(false);
                        });
                }
            }
        );
    }

    ngAfterViewInit() {
        this.getExhibitingCompanies();
    }

    constructor(
        injector: Injector,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy,
        private route: ActivatedRoute,
        private router: Router,
        private location: Location
    ) {
        super(injector);

        this.route.params.subscribe(params => {
            let exhibitingCompanyId = params['exhibitingCompanyId'];
            if (exhibitingCompanyId) {
                this.selectCompanyById(exhibitingCompanyId);
            }
        });
    }

    selectCompany(value: ExhibitingCompanyListDto) {
        this.selectedCompany = value;

        if (value && value.id) {
            //update URL for deep linking
            const url = this
                .router
                .createUrlTree(['exhibitors', this.selectedCompany.id], { relativeTo: this.route.parent })
                .toString();

            this.location.go(url);
        }
    }

    selectCompanyById(exhibitingCompanyId: string) {
        this.loading$ //wait for next time the grid is loaded
            .pipe(
                filter(x => x === false),
                take(1)
            )
            .subscribe(() => {
                //company is already in grid
                this.selectedCompany = this.exhibitingCompanies.find(x => x.id === exhibitingCompanyId);
            });
    }

}
