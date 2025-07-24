import { Component, OnChanges, ViewChild, Injector, Input, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    ExhibitingCompanyServiceProxy,
    ExhibitingCompanyListDto,
    ExhibitingCompanyDetailsDto,
    RegistrantDto,
    PaymentStatus,
} from '@shared/service-proxies/service-proxies';
import { RegistrantServiceProxy } from '@shared/service-proxies/service-proxies';
import { EditRegistrantModalComponent } from '@app/shared/common/edit-registrant-modal/edit-registrant-modal.component';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-exhibiting-company-members',
    templateUrl: './exhibiting-company-members.component.html',
    styleUrls: ['./exhibiting-company-members.component.css'],
})
export class ExhibitingCompanyMembersComponent extends AppComponentBase implements OnChanges {
    loading = false;

    // pass in one of these
    @Input() exhibitingCompany: ExhibitingCompanyListDto;
    @Input() exhibitingCompanyDetails: ExhibitingCompanyDetailsDto;

    @Input() showCompanyNameInHeader = true;

    @Output() onModified = new EventEmitter<ExhibitingCompanyListDto>();

    @ViewChild('editRegistrantModal', { static: false }) editRegistrantModal: EditRegistrantModalComponent;

    paymentStatuses = PaymentStatus;

    ngOnChanges() {
        if (this.exhibitingCompany) {
            this.getExhibitingCompanyDetails();
        } else {
            this.exhibitingCompanyDetails = null;
        }
    }

    getExhibitingCompanyDetails() {
        let id = this.exhibitingCompany ? this.exhibitingCompany.id : this.exhibitingCompanyDetails.id;
        this.loading = true;
        this._exhibitingCompanyService
            .getExhibitingCompany(id)
            .pipe(finalize(() => (this.loading = false)))
            .subscribe((result) => {
                this.exhibitingCompanyDetails = result;
            });
    }

    editRegistrantDetails(registrant: RegistrantDto) {
        this.editRegistrantModal.show(registrant);
    }

    sendConfirmationEmail(registrant: RegistrantDto) {
        this.message.confirm(
            this.l('SendRegistrantConfirmationEmailWarningMessage', registrant.emailAddress),'',
            (isConfirmed) => {
                if (isConfirmed) {
                    this.loading = true;
                    this._registrantService
                        .sendConfirmationEmail(registrant.id, this.exhibitingCompany.id, undefined)
                        .pipe(finalize(() => (this.loading = false)))
                        .subscribe(() => {
                            this.message.success(registrant.emailAddress, this.l('RegistrantConfirmationEmailSent'));
                        });
                }
            }
        );
    }

    delete(registrant: RegistrantDto) {
        this.message.confirm(registrant.fullName, 'Really Delete?', (isConfirmed) => {
                if (isConfirmed) {
                    this._registrantService.deleteRegistrant(registrant.id, this.exhibitingCompany.id).subscribe(() => {
                        this.notify.success('DeletedSuccessfully');
                        this.getExhibitingCompanyDetails();
                        this.onModified.emit(this.exhibitingCompany);
                    });
                }
            }
        );
    }

    canPrint(): boolean {
        return (
            this.permission.isGranted('Pages.Tenant.Event.Attendees.CanAlwaysPrint') ||
            this.permission.isGranted('Pages.Tenant.Event.Exhibitors')
        ); //exhibitor portal wont have this permission;
    }

    constructor(
        injector: Injector,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy,
        private _registrantService: RegistrantServiceProxy
    ) {
        super(injector);
    }

    boothStaffAdded() {
        setTimeout(() => {
            this.getExhibitingCompanyDetails();
            this.onModified.emit(this.exhibitingCompany);
        }, 1000);
    }

    get showCompanyName() {
        return (
            this.exhibitingCompanyDetails &&
            this.exhibitingCompanyDetails.allotmentsWithRegistrants &&
            this.exhibitingCompanyDetails.allotmentsWithRegistrants.some((a) =>
                a.registrants.some(
                    (r) => r.companyName && r.companyName.localeCompare(this.exhibitingCompanyDetails.companyName) < 0
                )
            )
        ); //if any registrant has a different company name
    }

}
