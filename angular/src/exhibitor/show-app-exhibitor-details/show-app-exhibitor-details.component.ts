import { Component, OnInit, Injector, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ShowAppServiceProxy, ShowAppExhibitorDto } from '@shared/service-proxies/service-proxies';
import { EditShowAppModalComponent } from '../edit-show-app-modal/edit-show-app-modal.component';

@Component({
    selector: 'app-show-app-exhibitor-details',
    templateUrl: './show-app-exhibitor-details.component.html',
    styleUrls: ['./show-app-exhibitor-details.component.css']
})
export class ShowAppExhibitorDetailsComponent extends AppComponentBase implements OnInit, OnChanges {

    public loading = false;

    @Input() exhibitorId: string;
    @Input() eventId: number;
    @Input() companyName: string;
    @Input() boothNumber: string;

    public showAppExhibitor: ShowAppExhibitorDto;
    showAppDetailsCollapsed = true;

    @ViewChild('editShowAppModal', { static: false }) editShowAppModal: EditShowAppModalComponent;

    constructor(
        injector: Injector,
        private _showAppService: ShowAppServiceProxy
    ) {
        super(injector);
    }

    ngOnInit() {
        // Don't load here - let ngOnChanges handle it to avoid duplicate calls
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes.exhibitorId) {
            if (this.exhibitorId) {
                this.loadShowAppExhibitor();
            } else {
                this.showAppExhibitor = null;
                this.loading = false;
            }
        }
    }

    loadShowAppExhibitor() {
        if (!this.exhibitorId) {
            return;
        }

        this.loading = true;
        this._showAppService.getExhibitor(this.exhibitorId).subscribe(
            (result) => {
                this.showAppExhibitor = result;
                this.loading = false;
            },
            (error) => {
                // If ShowApp exhibitor doesn't exist, that's okay.
                console.log('ShowApp exhibitor not found', error);
                this.showAppExhibitor = null;
                this.loading = false;
            }
        );
    }

    onShowAppSaved(showAppExhibitor: ShowAppExhibitorDto) {
        // Reload ShowApp exhibitor data after save
        if (this.exhibitorId) {
            this.loadShowAppExhibitor();
        }
    }

    canEditShowApp(): boolean {
        return this.isGranted('Pages.Tenant.Event.ShowApp.Edit');
    }

    openEditModal(): void {
        if (!this.editShowAppModal || !this.exhibitorId) {
            return;
        }
        this.editShowAppModal.title = null;
        this.editShowAppModal.show(
            this.exhibitorId,
            this.companyName || '',
            this.boothNumber || ''
        );
    }
}
