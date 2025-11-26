import { Component, ViewChild, Injector, Output, EventEmitter, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ShowAppServiceProxy, ShowAppExhibitorDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize, catchError } from 'rxjs/operators';

@Component({
    selector: 'editShowAppModal',
    templateUrl: './edit-show-app-modal.component.html',
    styleUrls: ['./edit-show-app-modal.component.css'],
})
export class EditShowAppModalComponent extends AppComponentBase implements OnInit {
    @Output() modalSave = new EventEmitter<ShowAppExhibitorDto>();
    @Input() eventId: number;

    @ViewChild('modal', { static: false }) modal: ModalDirective;

    exhibitorId: string;
    showAppExhibitor: ShowAppExhibitorDto;

    title: string;
    active = false;
    saving = false;

    constructor(injector: Injector, private _showAppService: ShowAppServiceProxy) {
        super(injector);
    }

    ngOnInit() {}

    show(exhibitorId: string, companyName: string = '', boothNumber: string = ''): void {
        this.active = true;
        this.exhibitorId = exhibitorId;

        // Initialize ShowApp exhibitor with default values
        this.showAppExhibitor = new ShowAppExhibitorDto({
            id: this.exhibitorId,
            partitionKey: undefined,
            tenantId: undefined,
            eventId: this.eventId,
            companyName: companyName,
            boothNumber: boothNumber,
            emailAddress: undefined,
            phoneNumber: undefined,
            address: undefined,
            isFavorite: false,
            isFeatured: false,
            logoURL: undefined,
            webSiteURL: undefined,
            aboutText: undefined,
        });

        // Load existing ShowApp exhibitor data if available
        if (this.exhibitorId) {
            this._showAppService.getExhibitor(this.exhibitorId).subscribe(
                (result) => {
                    if (result) {
                        this.showAppExhibitor = result;
                    }
                },
                (error) => {
                    // If ShowApp exhibitor doesn't exist, keep the default one we created above
                    console.log('ShowApp exhibitor not found, will create on save', error);
                }
            );
        }

        if (!this.title) {
            this.title = this.l('EditShowAppExhibitor');
        }

        this.modal.show();
    }

    onShown(): void {}

    save(): void {
        this.saving = true;

        // Update ShowApp exhibitor with current values
        this.showAppExhibitor.id = this.exhibitorId;
        // Only set tenantId if user is authenticated
        if (this.appSession.tenantId) {
            this.showAppExhibitor.tenantId = this.appSession.tenantId;
        }
        this.showAppExhibitor.eventId = this.eventId;

        // Try to update first; if it fails (doesn't exist), create it
        const showAppObservable = this._showAppService.updateExhibitor(this.showAppExhibitor).pipe(
            catchError(() => {
                // If update fails, the exhibitor doesn't exist yet - create it
                console.log('ShowApp exhibitor update failed, creating new one');
                return this._showAppService.createExhibitor(this.showAppExhibitor);
            })
        );

        showAppObservable.pipe(finalize(() => (this.saving = false))).subscribe(
            () => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(this.showAppExhibitor);
            },
            (error) => {
                console.error('Error saving ShowApp exhibitor:', error);
                this.notify.error(this.l('SaveError'));
            }
        );
    }

    close(): void {
        this.modal.hide();
        this.active = false;
    }

    canEditShowApp(): boolean {
        return this.isGranted('Pages.Tenant.Event.ShowApp.Edit');
    }
}
