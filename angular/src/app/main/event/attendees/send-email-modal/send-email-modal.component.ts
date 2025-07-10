import { Component, ViewChild, Injector, Input, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { RegistrantServiceProxy, EmailTemplateListDto, SendEventEmailInput, EmailType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'send-email-modal',
    templateUrl: './send-email-modal.component.html',
    styleUrls: ['./send-email-modal.component.css']
})
export class SendEmailModalComponent extends AppComponentBase {

    @Input() eventId: number;
    @Input() emailTemplates: EmailTemplateListDto[] = [];

    @Output() modalSave: EventEmitter<void> = new EventEmitter<void>();

    @ViewChild('modal', {static: false}) modal: ModalDirective;

    registrantId: string;
    registrantName: string;
    selectedEmailType: EmailType | null = null;
    selectedTemplateId: string | null = null;
    selectedTemplateName: string | null = null;
    customEmailAddress: string = '';

    active = false;
    saving = false;

    // Email type options for display
    emailTypeOptions: { value: EmailType, label: string, description: string }[] = [];

    constructor(
        injector: Injector,
        private _registrantService: RegistrantServiceProxy
    ) {
        super(injector);
        this.initializeEmailTypeOptions();
    }

    private initializeEmailTypeOptions(): void {
        this.emailTypeOptions = [
            { 
                value: EmailType.RegistrantConfirmationEmail, 
                label: 'Confirmation Email', 
                description: 'Send registration confirmation with attendee portal link' 
            },
            { 
                value: EmailType.RegistrantPendingQualificationEmail, 
                label: 'Pending Qualification Email', 
                description: 'Send pending qualification notification' 
            },
            { 
                value: EmailType.RegistrantCheckinEmail, 
                label: 'Check-in Email', 
                description: 'Send check-in confirmation email' 
            },
            { 
                value: EmailType.AttendeeAccessEmail, 
                label: 'Attendee Access Email', 
                description: 'Send attendee portal access email' 
            },
            { 
                value: EmailType.AttendeeCodeEmail, 
                label: 'Attendee Access Code Email', 
                description: 'Send attendee portal access code' 
            },
            { 
                value: EmailType.CustomEmail, 
                label: 'Custom Email', 
                description: 'Send a custom email template' 
            }
        ];
    }

    show(registrantId: string, registrantName: string): void {
        this.active = true;
        this.registrantId = registrantId;
        this.registrantName = registrantName;
        this.selectedEmailType = null;
        this.selectedTemplateId = null;
        this.selectedTemplateName = null;
        this.customEmailAddress = '';
        this.modal.show();
    }

    onEmailTypeChange(): void {
        // Reset template selection when email type changes
        this.selectedTemplateId = null;
        this.selectedTemplateName = null;
    }

    getCustomTemplates(): EmailTemplateListDto[] {
        return this.emailTemplates.filter(t => t.emailType === EmailType.CustomEmail);
    }

    isCustomEmailSelected(): boolean {
        return this.selectedEmailType === EmailType.CustomEmail;
    }

    canSend(): boolean {
        if (!this.selectedEmailType) {
            return false;
        }

        if (this.isCustomEmailSelected()) {
            return !!(this.selectedTemplateId || this.selectedTemplateName);
        }

        return true;
    }

    send(): void {
        if (!this.canSend()) {
            return;
        }

        this.saving = true;

        const input = new SendEventEmailInput({
            registrantId: this.registrantId,
            emailType: this.selectedEmailType,
            emailAddress: this.customEmailAddress || undefined,
            templateId: this.selectedTemplateId || undefined,
            templateName: this.selectedTemplateName || undefined,
            exhibitingCompanyId: undefined
        });

        this._registrantService.sendEventEmail(input)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.success(this.l('EmailSentSuccessfully'));
                this.close();
                this.modalSave.emit();
            });
    }

    close(): void {
        this.modal.hide();
        this.active = false;
    }

    getEmailTypeLabel(emailType: EmailType): string {
        const option = this.emailTypeOptions.find(o => o.value === emailType);
        return option ? option.label : emailType.toString();
    }

    getSelectedEmailTypeDescription(): string {
        if (!this.selectedEmailType) {
            return '';
        }
        const option = this.emailTypeOptions.find(o => o.value === this.selectedEmailType);
        return option ? option.description : '';
    }
} 