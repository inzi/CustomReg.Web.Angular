import { Component, ViewChild, Output, EventEmitter, Injector, Input, OnChanges } from '@angular/core';
import { MemberEditDto, MembershipServiceProxy } from '@shared/service-proxies/service-proxies';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs/operators';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Subject } from 'rxjs';

@Component({
    selector: 'app-edit-member-modal',
    templateUrl: './edit-member-modal.component.html',
    styleUrls: ['./edit-member-modal.component.css']
})
export class EditMemberModalComponent extends AppComponentBase {

    @ViewChild('editModal', { static: true }) modal: ModalDirective;

    @Output() modalSave: EventEmitter<MemberEditDto> = new EventEmitter<MemberEditDto>();

    active = false;
    saving = false;

    touched = false;

    member: MemberEditDto; //the edit dto

    title: string;
    existingMember = false;
    memberIdSubject = new Subject<string>();

    constructor(
        injector: Injector,
        private _memberService: MembershipServiceProxy
    ) {
        super(injector);

        this.memberIdSubject.pipe(
            debounceTime(400),
            distinctUntilChanged())
            .subscribe(value => {
                this.member.memberId = value;
                this.search(value);
            });
    }

    onShown(): void {
    }

    save(): void {
        this.saving = true;
        this._memberService.putMember(this.event.id, this.member)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(this.member);
            });
    }

    close(): void {
        this.active = false;
        this.modal.hide();
    }

    show(): void {
        this.member = new MemberEditDto({
            memberId: '',
            type: '',
            allowReuse: false,
            firstName: '',
            lastName: '',
            prefix: '',
            credentials: '',
            title: '',
            dateOfBirth: undefined,
            emailAddress: '',
            companyName: '',
            phoneNumber: '',
            addressLine1: '',
            addressLine2: '',
            addressCity: '',
            addressAdministrativeDivision: '',
            addressPostalCode: '',
            addressCountry: '',
            adaRequirements: '',
            dietaryRestrictions: '',
            notes: '',
            notes2: '',
            notes3: ''
        });

        this.active = true;
        this.modal.show();
    }


    private search(memberId: string) {
        this._memberService.getMember(this.event.id, memberId).subscribe(matched => {

            this.title = matched && !!matched.memberId ? 'Edit Member' : 'Add Member';
            this.existingMember = matched && !!matched.memberId;

            this.member.type = matched && matched.type || 'Default';
            this.member.allowReuse = (matched && matched.allowReuse) || false;
            this.member.firstName = matched && matched.firstName;
            this.member.lastName = matched && matched.lastName;
            this.member.prefix = matched && matched.prefix;
            this.member.credentials = matched && matched.credentials;
            this.member.title = matched && matched.title;
            this.member.dateOfBirth = matched && matched.dateOfBirth;
            this.member.emailAddress = matched && matched.emailAddress;
            this.member.companyName = matched && matched.companyName;
            this.member.phoneNumber = matched && matched.phoneNumber;
            this.member.addressLine1 = matched && matched.address && matched.address.line1;
            this.member.addressLine2 = matched && matched.address && matched.address.line2;
            this.member.addressCity = matched && matched.address && matched.address.city;
            this.member.addressAdministrativeDivision = matched && matched.address && matched.address.administrativeDivision;
            this.member.addressPostalCode = matched && matched.address && matched.address.postalCode;
            this.member.addressCountry = matched && matched.address && matched.address.country;
            this.member.adaRequirements = matched && matched.adaRequirements;
            this.member.dietaryRestrictions = matched && matched.dietaryRestrictions;
            this.member.notes = matched && matched.notes;
            this.member.notes2 = matched && matched.notes2;
            this.member.notes3 = matched && matched.notes3;
        });
    }

}
