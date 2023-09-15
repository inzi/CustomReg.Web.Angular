import { Component, ViewChild, Injector, ElementRef, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EmailLogDto, EmailingServiceProxy, EmailType } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'email-viewer-modal',
    templateUrl: './email-viewer-modal.component.html',
    styleUrls: ['./email-viewer-modal.component.css']
})
export class EmailViewerModalComponent extends AppComponentBase {

    @ViewChild('modal', {static: false}) modal: ModalDirective;

    email: EmailLogDto;
    body: string; //lazy load body
    bodyId: string;

    title: string;

    active = false;
    loading = false;

    constructor(
        injector: Injector,
        private emailService: EmailingServiceProxy
    ) {
        super(injector);
    }

    show(email: EmailLogDto): void {
        this.active = true;

        this.email = email;

        let loadedAlready = this.bodyId === email.id;
        if (!loadedAlready) {
            this.loadBody(email.id);
        }

        if (!this.title) {
            this.title = email.subject;
        }

        this.modal.show();
    }

    onShown(): void {

    }

    close(): void {
        this.modal.hide();
        this.active = false;
    }

    loadBody(id: string) {
        this.body = null;
        this.loading = true;
        this.emailService.getBody(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.body = result;
                this.bodyId = id;
            });
    }
}
