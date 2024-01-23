import { Component, OnChanges, Injector, Input } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EmailLogDto, EmailType } from '@shared/service-proxies/service-proxies';
import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
    selector: 'email-logs',
    templateUrl: './email-logs.component.html',
    styleUrls: ['./email-logs.component.css']
})
export class EmailLogsComponent extends AppComponentBase implements OnChanges {

    @Input() logs: EmailLogDto[];

    ngOnChanges() {
        // this.logs = this.logs.sort((a, b) => a.dateSent.diff(b.dateSent)); //sort date ascending
        this.logs = this.logs.sort((a,b)=> this._dateTimeService.getDiffInSeconds(a.dateSent,b.dateSent));
    }

    public emailTypeString(log: EmailLogDto): string {
        switch (log.emailType) {
            case EmailType.RegistrantConfirmationEmail:
                return this.l("ConfirmationEmail");
            case EmailType.ExhibitorWelcomeEmail:
                return this.l("ExhibitorWelcomeEmail");
            case EmailType.GroupRegistrationReceiptEmail:
                return this.l("GroupRegistrationReceiptEmail");
            case EmailType.RegistrantPendingQualificationEmail:
                return this.l("RegistrantPendingQualificationEmail");
            case EmailType.GroupRegistrationPendingQualificationEmail:
                return this.l("GroupRegistrationPendingQualificationEmail");
            case EmailType.RegistrantCheckinEmail:
                return this.l("CheckinEmail");
            default:
                return this.l("Unkown");
        }
    }

    isCollapsed: boolean = true;

    constructor(
        injector: Injector,
        private _dateTimeService: DateTimeService
    ) {
        super(injector);
    }

}
