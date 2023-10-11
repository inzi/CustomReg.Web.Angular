import { Component, ViewChild, Injector, ElementRef, Input, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import {
    RegistrantServiceProxy,
    RegistrantDto,
    RegistrantEditDto,
    RegistrantListDto,
    PhoneNumberEditDto,
    EmailAddressRelationship,
    EmailAddressEditDto,
    ExhibitingCompanyServiceProxy,
} from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, mergeMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
    selector: 'app-edit-registrant-modal',
    templateUrl: './edit-registrant-modal.component.html',
    styleUrls: ['./edit-registrant-modal.component.css'],
})
export class EditRegistrantModalComponent extends AppComponentBase {
    @Input() eventId: number;
    @Input() title: string;

    @Output() modalSave: EventEmitter<RegistrantListDto> = new EventEmitter<RegistrantListDto>();

    @ViewChild('modal', { static: false }) modal: ModalDirective;
    @ViewChild('firstNameInput', { static: false }) firstNameInput: ElementRef;

    registrationFormId = '';
    exhibitingCompanyId: string = undefined;
    exhibitingCompanyCompanyName: string = undefined;
    parentRegistrantId: string = undefined;
    relationshipToParentRegistrant: string = undefined;

    registrantId = '';
    registrant: RegistrantEditDto;

    active = false;
    saving = false;

    otherNameFieldsCollaped = true;

    dateOfBirthAsStr: string;

    editExhibitingCompanyEnabled = false;
    typeaheadSearch = '';
    typeaheadLoading: boolean;
    typeaheadNoResults: boolean;
    typeaheadDataSource: Observable<any> = Observable.create((observer: any) => {
        this._exhibitingCompanyService
            .getExhibitingCompanies(this.eventId, this.typeaheadSearch, '', 20, 0)
            .subscribe((result: any) => {
                observer.next(result.items);
            });
    });

    photoBase64: string;

    constructor(
        injector: Injector,
        private _registrantService: RegistrantServiceProxy,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy
    ) {
        super(injector);
    }

    show(registrant: RegistrantDto): void {
        this.active = true;

        this.registrantId = registrant.id;
        this.registrationFormId = registrant.registrationFormId;
        this.exhibitingCompanyId = registrant.exhibitingCompanyId || undefined; //put does not like null.  use undefined.
        this.exhibitingCompanyCompanyName = registrant.exhibitingCompanyCompanyName;
        this.editExhibitingCompanyEnabled = false;
        this.typeaheadSearch = this.exhibitingCompanyCompanyName;
        this.parentRegistrantId = registrant.parentRegistrantId || undefined; //put does not like null.  use undefined.
        this.relationshipToParentRegistrant = registrant.relationshipToParentRegistrant || undefined;
        this.photoBase64 = registrant.photoBase64;

        this.registrant = new RegistrantEditDto({
            memberId: registrant.memberId,
            photoId: registrant.photoId,
            seats: registrant.seats && registrant.seats.map((seat) => seat.key).join(','),
            otherFields: registrant.otherFields,
            printBadgeMessage: registrant.printBadgeMessage,
            demographicAnswers: registrant.demographicAnswers,
            firstName: registrant.firstName,
            lastName: registrant.lastName,
            firstNameAlias: registrant.firstNameAlias,
            lastNameAlias: registrant.lastNameAlias,
            prefix: registrant.prefix,
            credentials: registrant.credentials,
            title: registrant.title,
            dateOfBirth: registrant.dateOfBirth,
            adaRequirements: registrant.adaRequirements,
            dietaryRestrictions: registrant.dietaryRestrictions,
            marketingConsent: registrant.marketingConsent,
            emailAddress: registrant.emailAddress,
            emailCC: registrant.emailCC,
            otherEmailAddresses:
                registrant.otherEmailAddresses &&
                registrant.otherEmailAddresses.map(
                    (e) => new EmailAddressEditDto({ type: e.type, emailAddress: e.emailAddress })
                ),
            companyName: registrant.companyName,
            phoneNumber: registrant.phoneNumber && registrant.phoneNumber.e164,
            otherPhoneNumbers:
                registrant.otherPhoneNumbers &&
                registrant.otherPhoneNumbers.map(
                    (p) => new PhoneNumberEditDto({ type: p.type, number: p.phoneNumber.e164 })
                ),
            address: registrant.address,
            otherAddresses: registrant.otherAddresses,
            notes: registrant.notes,
            notes2: registrant.notes2,
            notes3: registrant.notes3,
            integrationKey1: registrant.integrationKey1,
            integrationKey2: registrant.integrationKey2,
            integrationKey3: registrant.integrationKey3,
            integrationKey4: registrant.integrationKey4,
            integrationMetadata1: registrant.integrationMetadata1,
            integrationMetadata2: registrant.integrationMetadata2,
            integrationMetadata3: registrant.integrationMetadata3,
            integrationMetadata4: registrant.integrationMetadata4,
            type: registrant.type,
        });

        let hasOtherNameFields: boolean =
            this.registrant && !!(this.registrant.prefix || this.registrant.credentials || this.registrant.title);
        this.otherNameFieldsCollaped = !hasOtherNameFields;

        this.modal.show();

        if (!this.title) {
            this.title = this.l('EditRegistrant');
        }
    }

    onShown(): void {
        this.firstNameInput.nativeElement.focus();
    }

    get fullName(): string {
        return (
            this.registrant &&
            (this.registrant.prefix ? this.registrant.prefix + ' ' : '') +
                (this.registrant.firstName ? this.registrant.firstName + ' ' : '') +
                (this.registrant.lastName ? this.registrant.lastName + ' ' : '') +
                (this.registrant.credentials ? ', ' + this.registrant.credentials : '')
        );
    }

    save(): void {
        this.saving = true;
        this._registrantService
            .putRegistrant(
                this.eventId,
                this.registrantId,
                this.exhibitingCompanyId,
                this.parentRegistrantId,
                this.relationshipToParentRegistrant,
                this.registrant,

            )
            .pipe(finalize(() => (this.saving = false)))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(result);
            });
    }

    close(): void {
        this.modal.hide();
        this.active = false;
    }

    typeaheadOnSelect(e: TypeaheadMatch): void {
        this.exhibitingCompanyId = e.item.id;
        this.exhibitingCompanyCompanyName = e.item.companyName;
        this.editExhibitingCompanyEnabled = false;
    }

    clearExhibitingCompany() {
        this.exhibitingCompanyId = undefined;
        this.exhibitingCompanyCompanyName = undefined;
        this.editExhibitingCompanyEnabled = false;
    }
}
