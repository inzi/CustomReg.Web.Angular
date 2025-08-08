import { Component, ViewChild, Injector, Output, EventEmitter, OnInit } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import {
    ExhibitingCompanyServiceProxy, ExhibitingCompanyDetailsDto, CreateOrEditExhibitingCompanyDto, PhoneNumberEditDto, EmailAddressEditDto, ExhibitingCompanyAllotmentEditDto, AllotmentDto, ProductListDto
} from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { v4 as uuidv4 } from 'uuid';

import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';

@Component({
    selector: 'editExhibitingCompanyModal',
    templateUrl: './edit-exhibiting-company-modal.component.html',
    styleUrls: ['./edit-exhibiting-company-modal.component.css']
})
export class EditExhibitingCompanyModalComponent extends AppComponentBase implements OnInit {

    @Output() modalSave = new EventEmitter<CreateOrEditExhibitingCompanyDto>();

    @ViewChild('modal') modal: ModalDirective;

    id = '';
    exhibitingCompany: CreateOrEditExhibitingCompanyDto;

    packages: ProductListDto[];

    title: string;

    active = false;
    saving = false;

    constructor(
        injector: Injector,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
        if (this.event) {
            this._exhibitingCompanyService.getPackages(this.event.id).subscribe(result => {
                this.packages = result;
            });
        }
    }

    show(exhibitingCompany: ExhibitingCompanyDetailsDto = new ExhibitingCompanyDetailsDto({
        eventId: undefined,
        welcomeEmailSent: undefined,
        ssoExhibitorUrl: undefined,
        creationTime: undefined,
        lastModificationTime: undefined,
        emailLogs: [],
        id: uuidv4(),
        clientId: undefined,
        companyName: undefined,
        boothNumber: undefined,
        exhibitorPortalMessage: undefined,
        allotmentsWithRegistrants: [],
        emailAddress: undefined,
        emailCC: undefined,
        otherEmailAddresses: undefined,
        phoneNumber: undefined,
        otherPhoneNumbers: [],
        address: undefined,
        otherAddresses: [],
        notes: undefined,
        notes2: undefined,
        notes3: undefined
    })): void {
        this.active = true;

        this.id = exhibitingCompany.id || uuidv4();
        this.exhibitingCompany = new CreateOrEditExhibitingCompanyDto({
            companyName: exhibitingCompany.companyName,
            boothNumber: exhibitingCompany.boothNumber,
            exhibitorPortalMessage: exhibitingCompany.exhibitorPortalMessage,
            allotments: exhibitingCompany.allotmentsWithRegistrants
                .filter(a => a.exhibitingCompanyAllotment.packages.length)
                .map(a => new ExhibitingCompanyAllotmentEditDto({
                    name: a.exhibitingCompanyAllotment.name,
                    description: a.exhibitingCompanyAllotment.description,
                    allotment: a.exhibitingCompanyAllotment.allotment,
                    packagIds: a.exhibitingCompanyAllotment.packages.map(p => p.id)
                })),
            emailAddress: exhibitingCompany.emailAddress,
            emailCC: exhibitingCompany.emailCC,
            otherEmailAddresses: exhibitingCompany.otherEmailAddresses && exhibitingCompany.otherEmailAddresses.map(e => new EmailAddressEditDto({ type: e.type, emailAddress: e.emailAddress })),
            phoneNumber: exhibitingCompany.phoneNumber && exhibitingCompany.phoneNumber.e164,
            otherPhoneNumbers: exhibitingCompany.otherPhoneNumbers && exhibitingCompany.otherPhoneNumbers.map(p => new PhoneNumberEditDto({ type: p.type, number: p.phoneNumber.e164 })),
            address: exhibitingCompany.address,
            otherAddresses: exhibitingCompany.otherAddresses,
            notes: exhibitingCompany.notes,
            notes2: exhibitingCompany.notes2,
            notes3: exhibitingCompany.notes3
        });

        if (!this.title) {
            this.title = exhibitingCompany.id ? this.l('EditExhibitingCompany') : this.l('AddExhibitingCompany');
        }

        // Ensure packages are loaded before proceeding
        if (!this.packages && this.event) {
            this._exhibitingCompanyService.getPackages(this.event.id).subscribe(result => {
                this.packages = result;
                this.initializeAllotments();
                this.modal.show();
            });
        } else if (this.packages) {
            this.initializeAllotments();
            this.modal.show();
        } else {
            // If no event is available, show modal without packages
            this.modal.show();
        }
    }

    private initializeAllotments(): void {
        if (!this.exhibitingCompany.allotments.length && this.packages && this.packages.length > 0) {
            this.exhibitingCompany.allotments = this.packages.map(p => new ExhibitingCompanyAllotmentEditDto({
                name: p.name,
                description: undefined,
                allotment: new AllotmentDto({
                    freeItems: 0,
                    purchaseMaximum: undefined
                }),
                packagIds: [p.id]
            }));
        }

        this.modal.show();
    }

    onShown(): void {
    }

    save(): void {
        this.saving = true;
        this._exhibitingCompanyService.putExhibitingCompany(this.event.id, this.id, this.exhibitingCompany)
        .pipe(finalize(() => this.saving = false))
        .subscribe(() => {
            this.notify.info(this.l('SavedSuccessfully'));
            this.close();
            this.modalSave.emit(this.exhibitingCompany);
        });

    }

    close(): void {
        this.modal.hide();
        this.active = false;
    }

    packageName(id: string) {
        return this.packages &&
            this.packages.find(p => p.id === id) &&
            this.packages.find(p => p.id === id).name;
    }

    exhibitorPackagesWithoutAnAllotment() {
        return this.exhibitingCompany &&
            this.packages &&
            this.packages.filter(p => !this.exhibitingCompany.allotments.some(a => a.packagIds.some(id => p.id === id)));
    }

    addPackageAllotment(myPackage: ProductListDto) {
        this.exhibitingCompany.allotments.push(new ExhibitingCompanyAllotmentEditDto({
            name: myPackage.name,
            description: undefined,
            allotment: new AllotmentDto({
                freeItems: 0,
                purchaseMaximum: undefined
            }),
            packagIds: [myPackage.id]
        }));
    }

    deleteAllotment(allotment: ExhibitingCompanyAllotmentEditDto) {
        _.pull(this.exhibitingCompany.allotments, allotment);
    }

    moveUp(allotment: ExhibitingCompanyAllotmentEditDto) {
        let currentIndex = this.exhibitingCompany.allotments.indexOf(allotment);
        this.exhibitingCompany.allotments.splice(currentIndex, 1);
        this.exhibitingCompany.allotments.splice(currentIndex - 1, 0, allotment);
    }
    moveDown(allotment: ExhibitingCompanyAllotmentEditDto) {
        let currentIndex = this.exhibitingCompany.allotments.indexOf(allotment);
        this.exhibitingCompany.allotments.splice(currentIndex, 1);
        this.exhibitingCompany.allotments.splice(currentIndex + 1, 0, allotment);
    }
}
