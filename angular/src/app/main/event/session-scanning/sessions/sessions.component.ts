import { Component, Injector, ViewEncapsulation, ViewChild, OnInit } from '@angular/core';
import { SessionScanningServiceProxy, SessionDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { CreateOrEditSessionModalComponent } from './create-or-edit-session-modal.component';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { FileDownloadService } from '@shared/utils/file-download.service';
import { finalize } from 'rxjs/operators';

import * as wjcCore from 'wijmo/wijmo';

@Component({
    selector: 'app-sessions',
    templateUrl: './sessions.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()]
})
export class SessionsComponent extends AppComponentBase implements OnInit {

    @ViewChild('createOrEditSessionModal', {static: false}) createOrEditSessionModal: CreateOrEditSessionModalComponent;

    loading = false;

    sessionsCollection: wjcCore.CollectionView;
    selectedSession: SessionDto;

    constructor(
        injector: Injector,
        private _sessionsServiceProxy: SessionScanningServiceProxy,
        private _fileDownloadService: FileDownloadService
    ) {
        super(injector);
    }

    ngOnInit() {
        this.getSessions();
    }

    getSessions() {
        this.loading = true;
        this._sessionsServiceProxy.getAll(this.event.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.sessionsCollection = new wjcCore.CollectionView(result.items);
                this.selectedSession = this.sessionsCollection.currentItem;
                this.sessionsCollection.currentChanged.addHandler(() => {
                    this.selectedSession = this.sessionsCollection.currentItem;
                });
            });
    }

    createSession(): void {
        this.createOrEditSessionModal.show(null, null);
    }

    deleteSession(session: SessionDto): void {
        this.message.confirm(
            '',
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed) {
                    this._sessionsServiceProxy.delete(this.event.id, session.id)
                        .subscribe(() => {
                            this.getSessions();
                            this.notify.success(this.l('SuccessfullyDeleted'));
                        });
                }
            }
        );
    }

    exportToExcel(): void {
        this._sessionsServiceProxy.getSessionsToExcel(
            this.event.id
        )
            .subscribe(result => {
                this._fileDownloadService.downloadTempFile(result);
            });
    }
}