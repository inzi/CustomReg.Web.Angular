import { Component, Injector, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { RegistrantServiceProxy, RegistrantDto, RegistrantStatus } from '@shared/service-proxies/service-proxies';

import { DateTime } from 'luxon';

@Component({
    selector: 'registrant-status-label',
    templateUrl: './registrant-status-label.component.html',
    styleUrls: ['./registrant-status-label.component.css']
})
export class RegistrantStatusLabelComponent extends AppComponentBase implements OnChanges {

    @Input() registrant: {
        id: string,
        status: RegistrantStatus,
        verifiedTime: DateTime, //moment.Moment,
        cancellationTime: DateTime, //moment.Moment
    };

    @Output() onModified = new EventEmitter<RegistrantDto>();

    name: string = '';
    class: string = 'grey-cascade';
    icon: string = null;
    tooltip: string = null;

    statuses = RegistrantStatus;

    constructor(
        private _registrantService: RegistrantServiceProxy,
        injector: Injector
    ) {
        super(injector);
    }

    ngOnChanges() {
        if (this.registrant) {
            this.render();
        }
    }

    render() {
        this.tooltip = null;

        switch (this.registrant.status) {
            case RegistrantStatus.Canceled: {
                this.name = this.l('StatusCanceled');
                this.class = 'btn-danger';
                this.icon = 'la la-minus';
                if (this.registrant.cancellationTime) {
                    this.tooltip = this.registrant.cancellationTime.toFormat('MMMM dd, yyyy hh:mm a');
                }
                break;
            }
            case RegistrantStatus.Blocked: {
                this.name = this.l('StatusBlocked');
                this.class = 'btn-danger';
                this.icon = 'la la-ban';
                break;
            }
            case RegistrantStatus.Registered: {
                this.name = this.l('StatusRegistered');
                this.class = 'btn-primary';
                this.icon = 'la la-check';
                break;
            }
            case RegistrantStatus.Pending: {
                this.name = this.l('StatusPending');
                this.class = 'btn-info';
                this.icon = 'la la-hourglass-o';
                break;
            }
            case RegistrantStatus.Qualified: {
                this.name = this.l('StatusQualified');
                this.class = 'btn-primary';
                this.icon = 'la la-check';
                break;
            }
            case RegistrantStatus.Unqualified: {
                this.name = this.l('StatusUnqualified');
                this.class = 'btn-warning';
                this.icon = 'la la-close';
                break;
            }
            case RegistrantStatus.InformationRequested: {
                this.name = this.l('StatusInformationRequested');
                this.class = 'btn-info';
                this.icon = 'la la-hourglass-start';
                break;
            }
            case RegistrantStatus.InformationProvided: {
                this.name = this.l('StatusInformationProvided');
                this.class = 'btn-info';
                this.icon = 'la la-hourglass-end';
                break;
            }
            case RegistrantStatus.Verified: {
                this.name = this.l('StatusVerified');
                this.class = 'btn-success';
                this.icon = 'la la-certificate';
                if (this.registrant.verifiedTime) {
                    this.tooltip = this.registrant.verifiedTime.toFormat('MMMM dd, yyyy hh:mm a');
                }
                break;
            }
            default: {
                this.name = this.l('StatusUnknown');
                this.class = 'btn-secondary';
                this.icon = 'la la-question';
                break;
            }
        }
    }

    getStatusIcon(status: RegistrantStatus): string {
        switch (status) {
            case RegistrantStatus.Canceled:
                return 'la la-minus';
            case RegistrantStatus.Blocked:
                return 'la la-ban';
            case RegistrantStatus.Registered:
                return 'la la-check';
            case RegistrantStatus.Pending:
                return 'la la-hourglass-o';
            case RegistrantStatus.Qualified:
                return 'la la-check';
            case RegistrantStatus.Unqualified:
                return 'la la-close';
            case RegistrantStatus.InformationRequested:
                return 'la la-hourglass-start';
            case RegistrantStatus.InformationProvided:
                return 'la la-hourglass-end';
            case RegistrantStatus.Verified:
                return 'la la-certificate';
            default:
                return 'la la-question';
        }
    }

    updateStatus(status: number) {
        let doIt = () => {
            this._registrantService.editRegistrantStatus(this.registrant.id, status)
                .subscribe((result) => {
                    this.registrant.status = result.status;
                    this.onModified.emit(result);
                    this.notify.success(this.l('SavedSuccessfully'));
                    this.render();
                },
                    () => { this.message.error(this.l('ErrorSaving')); });
        };

        if (status === RegistrantStatus.Blocked ||
            status === RegistrantStatus.Canceled ||
            status === RegistrantStatus.Verified ||
            status === RegistrantStatus.Registered ||
            this.registrant.status === RegistrantStatus.Blocked ||
            this.registrant.status === RegistrantStatus.Canceled ||
            this.registrant.status === RegistrantStatus.Verified ||
            this.registrant.status === RegistrantStatus.Registered) {
            this.message.confirm(
                'Change Status?','',
                isConfirmed => {
                    if (isConfirmed) {
                        doIt();
                    }
                }
            );
        } else {
            doIt();
        }
    }
}
