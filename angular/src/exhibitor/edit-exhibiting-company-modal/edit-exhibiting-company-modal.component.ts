import { Component, ViewChild, Injector, Output, EventEmitter, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import {
    ExhibitingCompanyServiceProxy,
    ExhibitingCompanyDetailsDto,
    CreateOrEditExhibitingCompanyDto,
    PhoneNumberEditDto,
    PhoneNumberType,
    EmailAddressEditDto,
    ExhibitingCompanyAllotmentEditDto,
    AllotmentDto,
    ProductListDto,
    ActionOnMaximumReached,
    ShowAppServiceProxy,
    ShowAppExhibitorDto,
} from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize, catchError } from 'rxjs/operators';
import { forkJoin, of } from 'rxjs';
import * as _ from 'lodash';
import { v4 as uuidv4 } from 'uuid';

enum DefaultActionOnMaximumReachedValues {
    DoNothing = 0,
    Hide = 1,
    Disable = 2,
    Waitlist = 3,
}

@Component({
    selector: 'editExhibitingCompanyModal',
    templateUrl: './edit-exhibiting-company-modal.component.html',
    styleUrls: ['./edit-exhibiting-company-modal.component.css'],
})
export class EditExhibitingCompanyModalComponent extends AppComponentBase implements OnInit {
    @Output() modalSave = new EventEmitter<CreateOrEditExhibitingCompanyDto>();
    @Output() showAppSaved = new EventEmitter<ShowAppExhibitorDto>();
    @Input() eventId: number;

    @ViewChild('modal', { static: false }) modal: ModalDirective;

    id = '';
    exhibitingCompany: CreateOrEditExhibitingCompanyDto;
    showAppExhibitor: ShowAppExhibitorDto;

    packages: ProductListDto[];

    title: string;

    active = false;
    saving = false;

    constructor(injector: Injector, private _exhibitingCompanyService: ExhibitingCompanyServiceProxy, private _showAppService: ShowAppServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        if (this.eventId) {
            this._exhibitingCompanyService.getPackages(this.eventId).subscribe((result) => {
                this.packages = result;
            });
        }
    }
    // DefaultActionOnMaximumReachedValues: DefaultActionOnMaximumReachedValues;
    defaultActions: DefaultActionOnMaximumReachedValues;

    selectedDefaultAction: DefaultActionOnMaximumReachedValues = DefaultActionOnMaximumReachedValues.Hide;
    setDefaultAction(action: number) {
        // this.exhibitingCompany.defaultActionOnMaximumReached = action;
        this.selectedDefaultAction = action;
    }
    // get defaultAction(): number {
    //     var _defaultAction = this.exhibitingCompany.defaultActionOnMaximumReached;
    //     if (_defaultAction == null || _defaultAction == undefined) {
    //         return DefaultActionOnMaximumReached.None;
    //     }
    //     return _defaultAction;
    // }

    show(
        exhibitingCompany: ExhibitingCompanyDetailsDto = new ExhibitingCompanyDetailsDto({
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
            notes3: undefined,
            defaultActionOnMaximumReached: undefined
        })
    ): void {
        this.active = true;

        // Ensure eventId is set - prefer from exhibitingCompany, fall back to input.
        if (exhibitingCompany.eventId) {
            this.eventId = exhibitingCompany.eventId;
        }

        if (this.eventId) {
            this._exhibitingCompanyService.getPackages(this.eventId).subscribe((result) => {
                this.packages = result;
            });
        }
        this.id = exhibitingCompany.id || uuidv4();

        // Initialize ShowApp exhibitor synchronously first to avoid display issues
        this.showAppExhibitor = new ShowAppExhibitorDto({
            id: this.id,
            partitionKey: undefined,
            tenantId: undefined,
            eventId: this.eventId,
            companyName: exhibitingCompany.companyName,
            boothNumber: exhibitingCompany.boothNumber,
            emailAddress: exhibitingCompany.emailAddress,
            phoneNumber: exhibitingCompany.phoneNumber && exhibitingCompany.phoneNumber.e164,
            address: undefined,
            isFavorite: false,
            isFeatured: false,
            logoURL: undefined,
            webSiteURL: undefined,
            aboutText: undefined
        });

        // Then load existing data if available (will override the defaults)
        if (exhibitingCompany.id) {
            this._showAppService.getExhibitor(exhibitingCompany.id).subscribe((result) => {
                if (result) {
                    this.showAppExhibitor = result;
                }
            }, (error) => {
                // If ShowApp exhibitor doesn't exist, keep the default one we created above
                console.log('ShowApp exhibitor not found, will create on save', error);
            });
        }
        this.exhibitingCompany = new CreateOrEditExhibitingCompanyDto({
            companyName: exhibitingCompany.companyName,
            boothNumber: exhibitingCompany.boothNumber,
            exhibitorPortalMessage: exhibitingCompany.exhibitorPortalMessage,
            allotments: exhibitingCompany.allotmentsWithRegistrants
                .filter((a) => a.exhibitingCompanyAllotment.packages.length)
                .map(
                    (a) =>
                        new ExhibitingCompanyAllotmentEditDto({
                            name: a.exhibitingCompanyAllotment.name,
                            description: a.exhibitingCompanyAllotment.description,
                            allotment: a.exhibitingCompanyAllotment.allotment,
                            packagIds: a.exhibitingCompanyAllotment.packages.map((p) => p.id),
                            actionOnMaximumCapacityReached: exhibitingCompany.defaultActionOnMaximumReached,
                        })
                ),
            emailAddress: exhibitingCompany.emailAddress,
            emailCC: exhibitingCompany.emailCC,
            otherEmailAddresses:
                exhibitingCompany.otherEmailAddresses &&
                exhibitingCompany.otherEmailAddresses.map(
                    (e) => new EmailAddressEditDto({ type: e.type, emailAddress: e.emailAddress })
                ),
            phoneNumber: exhibitingCompany.phoneNumber && exhibitingCompany.phoneNumber.e164,
            otherPhoneNumbers: exhibitingCompany.otherPhoneNumbers && exhibitingCompany.otherPhoneNumbers.map(p => new PhoneNumberEditDto({ type: p.type, number: p.phoneNumber.e164 })),
            address: exhibitingCompany.address,
            otherAddresses: exhibitingCompany.otherAddresses,
            notes: exhibitingCompany.notes,
            notes2: exhibitingCompany.notes2,
            notes3: exhibitingCompany.notes3,
            defaultActionOnMaximumReached: exhibitingCompany.defaultActionOnMaximumReached
        });

        if (!this.title) {
            this.title = exhibitingCompany.id ? this.l('EditExhibitingCompany') : this.l('AddExhibitingCompany');
        }

        if (!this.exhibitingCompany.allotments.length && this.packages) {
            this.exhibitingCompany.allotments = this.packages.map(
                (p) =>
                    new ExhibitingCompanyAllotmentEditDto({
                        name: p.name,
                        description: undefined,
                        allotment: new AllotmentDto({
                            freeItems: 0,
                            purchaseMaximum: undefined,
                        }),
                        packagIds: [p.id],
                        actionOnMaximumCapacityReached: this.exhibitingCompany.defaultActionOnMaximumReached,
                    })
            );
        }
        switch (this.exhibitingCompany.defaultActionOnMaximumReached) {
            case ActionOnMaximumReached.Hide:
                this.selectedDefaultAction = DefaultActionOnMaximumReachedValues.Hide;
                break;
            case ActionOnMaximumReached.Disable:
                this.selectedDefaultAction = DefaultActionOnMaximumReachedValues.Disable;
                break;
            case ActionOnMaximumReached.Waitlist:
                this.selectedDefaultAction = DefaultActionOnMaximumReachedValues.Waitlist;
                break;
            default:
                this.selectedDefaultAction = DefaultActionOnMaximumReachedValues.Disable;
        }
        this.modal.show();
    }

    onShown(): void {}

    save(): void {
        // Validate that eventId is set - it should never be null or undefined.
        if (!this.eventId) {
            this.notify.error(this.l('EventIdIsRequired'));
            return;
        }

        this.saving = true;
        switch (this.selectedDefaultAction) {
            case DefaultActionOnMaximumReachedValues.Hide:
                this.exhibitingCompany.defaultActionOnMaximumReached = ActionOnMaximumReached.Hide;
                break;
            case DefaultActionOnMaximumReachedValues.Disable:
                this.exhibitingCompany.defaultActionOnMaximumReached = ActionOnMaximumReached.Disable;
                break;
            case DefaultActionOnMaximumReachedValues.Waitlist:
                this.exhibitingCompany.defaultActionOnMaximumReached = ActionOnMaximumReached.Waitlist;
                break;
            default:
                this.exhibitingCompany.defaultActionOnMaximumReached = null;
        }

        // Update ShowApp exhibitor with current company info
        this.showAppExhibitor.id = this.id;
        this.showAppExhibitor.eventId = this.eventId;
        this.showAppExhibitor.companyName = this.exhibitingCompany.companyName;
        this.showAppExhibitor.boothNumber = this.exhibitingCompany.boothNumber;
        this.showAppExhibitor.emailAddress = this.exhibitingCompany.emailAddress;
        this.showAppExhibitor.phoneNumber = this.exhibitingCompany.phoneNumber;

        // Try to update first; if it fails (doesn't exist), create it (just in case for preexisting exhibitors)
        const showAppObservable = this._showAppService.updateExhibitor(this.showAppExhibitor).pipe(
            catchError(() => {
                // If update fails, the exhibitor doesn't exist yet - create it (just in case for preexisting exhibitors)
                console.log('ShowApp exhibitor update failed, creating new one');
                return this._showAppService.createExhibitor(this.showAppExhibitor);
            })
        );

        // Save both the exhibiting company and ShowApp exhibitor
        forkJoin([
            this._exhibitingCompanyService.putExhibitingCompany(this.eventId, this.id, this.exhibitingCompany),
            showAppObservable
        ])
            .pipe(finalize(() => (this.saving = false)))
            .subscribe(
                (results) => {
                    this.notify.info(this.l('SavedSuccessfully'));
                    this.close();
                    this.modalSave.emit(this.exhibitingCompany);
                    // Emit ShowApp save event to trigger refresh in ShowAppExhibitorDetailsComponent
                    this.showAppSaved.emit(this.showAppExhibitor);
                },
                (error) => {
                    console.error('Error saving exhibiting company:', error);
                    this.notify.error(this.l('SaveError'));
                }
            );
    }

    close(): void {
        this.modal.hide();
        this.active = false;
    }

    packageName(id: string) {
        return this.packages && this.packages.find((p) => p.id === id) && this.packages.find((p) => p.id === id).name;
    }

    exhibitorPackagesWithoutAnAllotment() {
        let packagesWithoutAllotments;
        if (this.exhibitingCompany && this.packages) {
            packagesWithoutAllotments = this.packages.filter(
                (p) => !this.exhibitingCompany.allotments.some((a) => a.packagIds.some((id) => p.id === id))
            );
        }
        // console.log('Packages Without Allotments: ', packagesWithoutAllotments);
        return packagesWithoutAllotments;
    }

    addPackageAllotment(myPackage: ProductListDto) {
        this.exhibitingCompany.allotments.push(
            new ExhibitingCompanyAllotmentEditDto({
                name: myPackage.name,
                description: undefined,
                allotment: new AllotmentDto({
                    freeItems: 0,
                    purchaseMaximum: undefined,
                }),
                packagIds: [myPackage.id],
                actionOnMaximumCapacityReached: this.exhibitingCompany.defaultActionOnMaximumReached,
            })
        );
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

    canEditShowApp(): boolean {
        return this.isGranted('Pages.Tenant.Event.ShowApp.Edit');
    }
    
}
