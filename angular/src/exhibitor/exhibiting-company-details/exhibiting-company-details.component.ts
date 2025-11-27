import { Component, OnInit, Injector, Input, EventEmitter, Output, OnChanges, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ExhibitingCompanyServiceProxy, ExhibitingCompanyListDto, ExhibitingCompanyDetailsDto, CreateOrEditExhibitingCompanyDto } from '@shared/service-proxies/service-proxies';
import { EntityTypeHistoryModalComponent } from '@app/shared/common/entityHistory/entity-type-history-modal.component';
import * as _ from 'lodash';

@Component({
    selector: 'app-exhibiting-company-details',
    templateUrl: './exhibiting-company-details.component.html',
    styleUrls: ['./exhibiting-company-details.component.css']
})
export class ExhibitingCompanyDetailsComponent extends AppComponentBase implements OnInit, OnChanges {

    public loading = false;

    //pass in one of these
    @Input() exhibitingCompany: ExhibitingCompanyListDto;
    @Input() exhibitingCompanyDetails: ExhibitingCompanyDetailsDto;

    @Input() showCompanyNameInHeader = true;

    @Output() onModified = new EventEmitter<ExhibitingCompanyListDto>();
    @Output() onDeleted = new EventEmitter<ExhibitingCompanyListDto>();
    @Output() onShowAppSaved = new EventEmitter<void>();

    @ViewChild('entityTypeHistoryModal', { static: true }) entityTypeHistoryModal: EntityTypeHistoryModalComponent;
    _entityTypeFullName = 'CustomReg.RegistrationEvents.Exhibitors.ExhibitingCompany';
    entityHistoryEnabled = false;

    ngOnInit() {
        this.setIsEntityHistoryEnabled();
    }

    private setIsEntityHistoryEnabled(): void {
        let customSettings = (abp as any).custom;
        this.entityHistoryEnabled = customSettings.EntityHistory && customSettings.EntityHistory.isEnabled &&
            this.isGranted('Pages.Administration.AuditLogs') &&
            _.filter(customSettings.EntityHistory.enabledEntities, entityType => entityType === this._entityTypeFullName).length === 1;
    }

    showHistory(): void {
        this.entityTypeHistoryModal.show({
            entityId: this.exhibitingCompany.id.toString(),
            entityTypeFullName: this._entityTypeFullName,
            entityTypeDescription: this.exhibitingCompany.companyName
        });
    }

    constructor(
        injector: Injector,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy
    ) {
        super(injector);
    }

    ngOnChanges() {
        if (this.exhibitingCompany) {
            this.getExhibitingCompanyDetails();
        } else {
            this.exhibitingCompanyDetails = null;
        }
    }

    getExhibitingCompanyDetails() {
        this.loading = true;

        this._exhibitingCompanyService.getExhibitingCompany(this.exhibitingCompany.id)
            .subscribe((result) => {
                this.exhibitingCompanyDetails = result;
                this.loading = false;
            });
    }

    delete(exhbitingCompany: ExhibitingCompanyListDto) {
        this.message.confirm(
            this.l('DeleteExhibitingCompanyWarningMessage', exhbitingCompany.companyName),'',
            isConfirmed => {
                if (isConfirmed) {
                    this._exhibitingCompanyService.deleteExhibitingCompany(exhbitingCompany.id).subscribe(() => {
                        this.onDeleted.emit(exhbitingCompany);
                        this.notify.success(this.l('SuccessfullyDeleted'));
                    });
                }
            }
        );
    }

    sendWelcomeEmail() {
        this.message.confirm(
            this.l('SendWelcomeEmailWarningMessage', this.exhibitingCompanyDetails.emailAddress),'',
            isConfirmed => {
                if (isConfirmed) {
                    this.loading = true;
                    this._exhibitingCompanyService.sendWelcomeEmail(this.exhibitingCompanyDetails)
                        .subscribe((result) => {
                            this.notify.success(this.l('WelcomeEmailSent'));
                            this.exhibitingCompany.welcomeEmailCount++;
                            this.onModified.next(this.exhibitingCompany);
                            this.getExhibitingCompanyDetails(); //load emails
                        });
                }
            }
        );
    }

    sendGroupEmail() {
        this.message.confirm(
            this.l('SendExhibtorGroupEmailWarningMessage', this.exhibitingCompanyDetails.emailAddress),'',
            isConfirmed => {
                if (isConfirmed) {
                    this.loading = true;
                    this._exhibitingCompanyService.sendExhibitorGroupEmail(this.exhibitingCompanyDetails)
                        .subscribe((result) => {
                            this.notify.success(this.l('ExhibitorGroupEmailSent'));
                            this.exhibitingCompany.welcomeEmailCount++;
                            this.onModified.next(this.exhibitingCompany);
                            this.getExhibitingCompanyDetails(); //load emails
                        });
                }
            }
        );
    }

    get allotmentsConfigured() {
        return this.exhibitingCompanyDetails.allotmentsWithRegistrants.length &&
            this.exhibitingCompanyDetails.allotmentsWithRegistrants &&
            this.exhibitingCompanyDetails.allotmentsWithRegistrants.some(a => a.exhibitingCompanyAllotment.packages.length > 0);
    }

    modified(company: CreateOrEditExhibitingCompanyDto) {
        this.getExhibitingCompanyDetails();

        Object.assign(this.exhibitingCompany, company);
        this.exhibitingCompany.allotmentsCount = company.allotments.length;

        this.onModified.emit(this.exhibitingCompany);
    }

}
