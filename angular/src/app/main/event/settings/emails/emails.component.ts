import { Component, OnInit, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { ExhibitingCompanyServiceProxy, GroupRegistrationServiceProxy, RegistrantServiceProxy, EmailTemplateDto, EventInputItemDtoOfEmailTemplateDto, PutConfirmationEmailTemplateDto } from '@shared/service-proxies/service-proxies';
import { EventServiceProxy, ProductListDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'event-settings-emails',
    templateUrl: './emails.component.html',
    styleUrls: ['./emails.component.css'],
    animations: [appModuleAnimation()]
})
export class EmailsComponent extends AppComponentBase {

    email: EmailTemplateDto = null;
    emailName = '';

    loadingEmail = false;

    packages = this.event.packages;
    selectedPackage: ProductListDto = null;

    readonly = !this.isGranted('Pages.Tenant.Event.Settings.Emails.Edit');

    private _activeTab = null;
    get activeTab(): number | null {
        return this._activeTab;
    }
    set activeTab(value: number | null) {
        value = +value; //makes sure is number
        switch (value) {
            case 0:
                this.getPendingQualificationEmail();
                break;
            case 1:
                this.getDefaultConfirmationEmail();
                break;
            case 2:
                this.getGroupPendingQualificationEmail();
                break;
            case 3:
                this.getGroupReceiptEmail();
                break;
            case 4:
                this.getExhibitorWelcomeEmail();
                break;
            case 5:
                this.getExhibitorGroupEmail();
                break;
            case 6:
                this.getDefaultCheckinEmail();
                break;
            default:
                this.email = null;
                break;
        }
        this._activeTab = value;
    }

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy,
        private _groupRegistrationService: GroupRegistrationServiceProxy,
        private _registrantService: RegistrantServiceProxy
    ) {
        super(injector);
    }

    getPendingQualificationEmail(): void {
        this.loadingEmail = true;
        this._registrantService.getPendingQualificationEmailTemplate(this.event.id)
            .subscribe((result) => {
                this.email = result;
                this.emailName = this.l('RegistrantPendingQualificationEmail');
                this.loadingEmail = false;
            });
    }

    getDefaultConfirmationEmail(): void {
        this.loadingEmail = true;
        this._registrantService.getConfirmationEmailTemplate(this.event.id, '')
            .subscribe((result) => {
                this.email = result;
                this.emailName = this.l('DefaultConfirmationEmail');
                this.loadingEmail = false;
            });
    }

    getConfirmationEmailForPackage(): void {
        if (this.selectedPackage) {
            this.loadingEmail = true;
            this._registrantService.getConfirmationEmailTemplate(this.event.id, this.selectedPackage.id)
                .subscribe((result) => {
                    this.email = result;
                    this.emailName = this.l('ConfirmationEmail') + ' - ' + this.selectedPackage.name;
                    this.loadingEmail = false;
                });
        } else {
            this.getDefaultConfirmationEmail();
        }
    }

    getGroupPendingQualificationEmail(): void {
        this.loadingEmail = true;
        this._groupRegistrationService.getGroupRegistrationPendingQualificationEmailTemplate(this.event.id)
            .subscribe((result) => {
                this.email = result;
                this.emailName = this.l('GroupRegistrationPendingQualificationEmail');
                this.loadingEmail = false;
            });
    }

    getGroupReceiptEmail(): void {
        this.loadingEmail = true;
        this._groupRegistrationService.getGroupRegistrationReceiptEmailTemplate(this.event.id)
            .subscribe((result) => {
                this.email = result;
                this.emailName = this.l('GroupRegistrationEmail');
                this.loadingEmail = false;
            });
    }

    getExhibitorWelcomeEmail(): void {
        this.loadingEmail = true;
        this._exhibitingCompanyService.getWelcomeEmailTemplate(this.event.id)
            .subscribe((result) => {
                this.email = result;
                this.emailName = this.l('ExhibitorWelcomeEmail');
                this.loadingEmail = false;
            });
    }

    getExhibitorGroupEmail(): void {
        this.loadingEmail = true;
        this._exhibitingCompanyService.getExhibitorGroupEmailTemplate(this.event.id)
            .subscribe((result) => {
                this.email = result;
                this.emailName = this.l('ExhibitorGroupEmail');
                this.loadingEmail = false;
            });
    }

    getDefaultCheckinEmail(): void {
        this.loadingEmail = true;
        this._registrantService.getCheckinEmailTemplate(this.event.id, '')
            .subscribe((result) => {
                this.email = result;
                this.emailName = this.l('DefaultConfirmationEmail');
                this.loadingEmail = false;
            });
    }

    getCheckinEmailForPackage(): void {
        if (this.selectedPackage) {
            this.loadingEmail = true;
            this._registrantService.getCheckinEmailTemplate(this.event.id, this.selectedPackage.id)
                .subscribe((result) => {
                    this.email = result;
                    this.emailName = this.l('CheckinEmail') + ' - ' + this.selectedPackage.name;
                    this.loadingEmail = false;
                });
        } else {
            this.getDefaultConfirmationEmail();
        }
    }

    save(): void {
        let packageId = this.selectedPackage ? this.selectedPackage.id : '';

        switch (this.activeTab) {
            case 0:
                this._registrantService.putPendingQualificationEmailTemplate(new EventInputItemDtoOfEmailTemplateDto({
                    eventId: this.event.id,
                    item: this.email
                }))
                    .subscribe((result) => {
                        this.notify.success(this.l('SavedSuccessfully'));
                        this.getPendingQualificationEmail();
                    });
                break;
            case 1:
                this._registrantService.putConfirmationEmailTemplate(new PutConfirmationEmailTemplateDto({
                    eventId: this.event.id,
                    packageId: packageId,
                    emailTemplate: this.email
                }))
                    .subscribe((result) => {
                        this.notify.success(this.l('SavedSuccessfully'));
                        this.getConfirmationEmailForPackage();
                    });
                break;
            case 2:
                this._groupRegistrationService.putGroupRegistrationPendingQualificationEmailTemplate(new EventInputItemDtoOfEmailTemplateDto({
                    eventId: this.event.id,
                    item: this.email
                }))
                    .subscribe((result) => {
                        this.notify.success(this.l('SavedSuccessfully'));
                        this.getGroupPendingQualificationEmail();
                    });
                break;
            case 3:
                this._groupRegistrationService.putGroupRegistrationReceiptEmailTemplate(new EventInputItemDtoOfEmailTemplateDto({
                    eventId: this.event.id,
                    item: this.email
                }))
                    .subscribe((result) => {
                        this.notify.success(this.l('SavedSuccessfully'));
                        this.getGroupReceiptEmail();
                    });
                break;
            case 4:
                this._exhibitingCompanyService.putWelcomeEmailTemplate(new EventInputItemDtoOfEmailTemplateDto({
                    eventId: this.event.id,
                    item: this.email
                }))
                    .subscribe((result) => {
                        this.notify.success(this.l('SavedSuccessfully'));
                        this.getExhibitorWelcomeEmail();
                    });
                break;
            case 5:
                this._exhibitingCompanyService.putExhibitorGroupEmailTemplate(new EventInputItemDtoOfEmailTemplateDto({
                    eventId: this.event.id,
                    item: this.email
                }))
                    .subscribe((result) => {
                        this.notify.success(this.l('SavedSuccessfully'));
                        this.getExhibitorGroupEmail();
                    });
                break;
            case 6:
                this._registrantService.putCheckinEmailTemplate(new PutConfirmationEmailTemplateDto({
                    eventId: this.event.id,
                    packageId: packageId,
                    emailTemplate: this.email
                }))
                    .subscribe((result) => {
                        this.notify.success(this.l('SavedSuccessfully'));
                        this.getCheckinEmailForPackage();
                    });
                break;
            default:
                break;
        }
    }

}
