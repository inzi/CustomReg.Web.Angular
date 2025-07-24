import { Component, ViewChild, Injector, ElementRef, Input, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import { RegistrantServiceProxy, RegistrantDto, RegistrantEditDto, RegistrantListDto, PhoneNumberEditDto, EmailAddressRelationship, EmailAddressEditDto, ExhibitingCompanyServiceProxy, EventServiceProxy, FormDefinitionDto, FieldDto, RegistrantOtherFieldDto, FormType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

import { finalize, mergeMap } from 'rxjs/operators';
import { Observable, of } from 'rxjs';

@Component({
    selector: 'app-edit-registrant-modal',
    templateUrl: './edit-registrant-modal.component.html',
    styleUrls: ['./edit-registrant-modal.component.css']
})
export class EditRegistrantModalComponent extends AppComponentBase {

    @Input() eventId: number;
    @Input() title: string;

    @Output() modalSave: EventEmitter<RegistrantListDto> = new EventEmitter<RegistrantListDto>();

    @ViewChild('modal') modal: ModalDirective;
    @ViewChild('firstNameInput') firstNameInput: ElementRef;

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
        this._exhibitingCompanyService.getExhibitingCompanies(this.eventId, this.typeaheadSearch, '', 20, 0)
            .subscribe((result: any) => {
                observer.next(result.items);
            });
    });

    photoBase64: string;

    // New properties for form definition
    formDefinition: FormDefinitionDto;
    allOtherFields: RegistrantOtherFieldDto[] = [];

    constructor(
        injector: Injector,
        private _registrantService: RegistrantServiceProxy,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy,
        private _eventService: EventServiceProxy,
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

        // Initialize otherPhoneNumbers array with existing phone numbers
        let otherPhoneNumbers = registrant.otherPhoneNumbers && registrant.otherPhoneNumbers.map(p => new PhoneNumberEditDto({ type: p.type, number: p.phoneNumber.e164 })) || [];
        
        // Ensure mobile phone field is always available for attendee portal
        const hasMobilePhone = otherPhoneNumbers.some(p => p.type === 'Mobile Phone');
        if (!hasMobilePhone) {
            otherPhoneNumbers.push(new PhoneNumberEditDto({ type: 'Mobile Phone', number: '' }));
        }


        this.registrant = new RegistrantEditDto({
            memberId: registrant.memberId,
            photoId: registrant.photoId,
            seats: registrant.seats && registrant.seats.map(seat => seat.key).join(','),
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
            otherEmailAddresses: registrant.otherEmailAddresses && registrant.otherEmailAddresses.map(e => new EmailAddressEditDto({ type: e.type, emailAddress: e.emailAddress })),
            companyName: registrant.companyName,
            phoneNumber: registrant.phoneNumber && registrant.phoneNumber.e164,
            otherPhoneNumbers: otherPhoneNumbers,
            address: registrant.address,
            otherAddresses: registrant.otherAddresses,
            notes: registrant.notes,
            notes2: registrant.notes2,
            notes3: registrant.notes3,
            integrationKey1:registrant.integrationKey1,
            integrationKey2:registrant.integrationKey2,
            integrationKey3:registrant.integrationKey3,
            integrationKey4:registrant.integrationKey4,
            integrationMetadata1:registrant.integrationMetadata1,
            integrationMetadata2:registrant.integrationMetadata2,
            integrationMetadata3:registrant.integrationMetadata3,
            integrationMetadata4:registrant.integrationMetadata4,
            type:registrant.type
        });

        let hasOtherNameFields: boolean = this.registrant &&
            !!(this.registrant.prefix || this.registrant.credentials || this.registrant.title);
        this.otherNameFieldsCollaped = !hasOtherNameFields;

        // Load form definition and populate other fields
        this.loadFormDefinitionAndPopulateOtherFields();


        this.modal.show();

        if (!this.title) {
            this.title = this.l('EditRegistrant');
        }
    }

    private loadFormDefinitionAndPopulateOtherFields(): void {
        if (this.registrationFormId) {
            // If registrant has a specific form, use that.
            this._eventService.getFormDefinition(this.eventId, this.registrationFormId)
                .subscribe(formDefinition => {
                    this.formDefinition = formDefinition;
                    this.populateAllOtherFields();
                });
        } else {
            // If registrant doesn't have a form (e.g., imported registrant), get the default CreateAttendee form.
            this._eventService.getFormByType(this.eventId, FormType.CreateAttendee)
                .subscribe(form => {
                    if (form && form.id) {
                        this._eventService.getFormDefinition(this.eventId, form.id)
                            .subscribe(formDefinition => {
                                this.formDefinition = formDefinition;
                                this.populateAllOtherFields();
                            });
                    }
                });
        }
    }

    private populateAllOtherFields(): void {
        if (!this.formDefinition || !this.formDefinition.steps) {
            return;
        }

        // Get all fields from the form definition
        const allFormFields: FieldDto[] = [];
        this.formDefinition.steps.forEach(step => {
            if (step.fields) {
                allFormFields.push(...step.fields);
            }
        });

        // Define the standard field names that are handled by nameToBinding method. These fields have specific bindings and should NOT appear in "Other Fields".
        const standardFieldNames = [
            'first-name', 'last-name', 'firstNameAlias', 'lastNameAlias', 
            'prefix', 'credentials', 'title', 'email', 'email-cc', 'phone', 
            'address', 'date-of-birth', 'company-name', 'ada-requirements', 
            'dietery-restrictions', 'marketing-consent-this-event', 
            'marketing-consent-future-events', 'marketing-consent-other-events',
            'promo-code', 'member-number', 'photo', 'seat-selection',
            'phone-other', 'phone-mobile', 'address-other', 'file-upload', 'guest', 'products'
        ];

        // Filter for fields that are specifically designed to be "other fields"
        // These are text-field, text-area, checkbox, or hidden-field types that are NOT standard fields
        // They will fall through to the default case in nameToBinding and get 'otherFields' binding
        const otherFields = allFormFields.filter(field => 
            (field.type === 'text-field' || field.type === 'text-area' || field.type === 'checkbox' || field.type === 'hidden-field') &&
            !standardFieldNames.includes(field.name)
        );

        // Create a map of existing other fields by key for easy lookup
        const existingFieldsMap = new Map<string, RegistrantOtherFieldDto>();
        if (this.registrant.otherFields) {
            this.registrant.otherFields.forEach(field => {
                existingFieldsMap.set(field.key, field);
            });
        }

        // Create the complete list of other fields
        const formOtherFields = otherFields.map(field => {
            const existingField = existingFieldsMap.get(field.label || field.text || field.name);
            if (existingField) {
                return existingField;
            } else {
                // Create a new field with appropriate default value based on type
                let defaultValue = '';
                if (field.type === 'checkbox') {
                    defaultValue = 'false'; // Default checkbox to false as string
                }
               
                return new RegistrantOtherFieldDto({
                    key: field.label || field.text || field.name,
                    value: defaultValue,
                    type: field.type
                });
            }
        });

        // Get existing fields that are not in the form definition (preserve any custom fields)
        const existingFieldsNotInForm = this.registrant.otherFields ? 
            this.registrant.otherFields.filter(existingField => 
                !otherFields.some(formField => 
                    (formField.label || formField.text || formField.name) === existingField.key
                )
            ) : [];

        // Combine form fields with existing fields not in form
        this.allOtherFields = [...formOtherFields, ...existingFieldsNotInForm];

        // Update the registrant's otherFields to include all fields
        this.registrant.otherFields = this.allOtherFields;
    }


    onShown(): void {
        this.firstNameInput.nativeElement.focus();
    }

    get fullName(): string {
        return this.registrant &&
            (this.registrant.prefix ? this.registrant.prefix + ' ' : '') +
            (this.registrant.firstName ? this.registrant.firstName + ' ' : '') +
            (this.registrant.lastName ? this.registrant.lastName + ' ' : '') +
            (this.registrant.credentials ? ', ' + this.registrant.credentials : '');
    }

    // Helper method to filter out empty phone numbers
    private filterEmptyPhoneNumbers(): void {
        if (this.registrant.otherPhoneNumbers && this.registrant.otherPhoneNumbers.length > 0) {
            this.registrant.otherPhoneNumbers = this.registrant.otherPhoneNumbers.filter(
                phone => phone.number && phone.number.trim() !== ''
            );
        }
    }

    save(): void {
        // Ensure otherFields is synchronized with allOtherFields
        if (this.allOtherFields && this.allOtherFields.length > 0) {
            this.registrant.otherFields = this.allOtherFields;
        }

        // Filter out empty phone numbers to prevent backend validation errors
        this.filterEmptyPhoneNumbers();
        
        this.saving = true;
        //this._registrantService.putRegistrant(this.eventId, this.registrantId, this.registrant, this.exhibitingCompanyId, this.parentRegistrantId, this.relationshipToParentRegistrant)
        this._registrantService.putRegistrant(this.eventId, this.registrantId, this.exhibitingCompanyId, this.parentRegistrantId, this.relationshipToParentRegistrant, this.registrant)
            .pipe(finalize(() => this.saving = false))
            .subscribe(result => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(result);
            });
    }

    onPhotoChange(photoId: string): void {
        this.registrant.photoId = photoId ? photoId.toString() : null;
        this._registrantService.putRegistrant(this.eventId, this.registrantId, this.exhibitingCompanyId, this.parentRegistrantId, this.relationshipToParentRegistrant, this.registrant)
            .pipe(finalize(() => this.saving = false))
            .subscribe(result => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.refreshRegistrantData();
                this.modalSave.emit(result);
            });
    }

    private refreshRegistrantData(): void {
        this._registrantService.getRegistrant(this.registrantId)
            .subscribe(result => {
                this.photoBase64 = result.photoBase64;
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

    // Helper method to get boolean value for checkbox fields
    getCheckboxValue(field: RegistrantOtherFieldDto): boolean {
        if (field.type === 'checkbox') {
            return field.value === 'true';
        }
        return false;
    }
    // Helper method to set boolean value for checkbox fields
    setCheckboxValue(field: RegistrantOtherFieldDto, value: boolean): void {
        if (field.type === 'checkbox') {
            field.value = value.toString();
        }
    }
}
