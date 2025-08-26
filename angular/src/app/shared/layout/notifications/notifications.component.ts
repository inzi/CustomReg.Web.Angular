import { Component, Injector, ViewChild, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    NotificationServiceProxy,
    UserNotification,
    UserNotificationState,
} from '@shared/service-proxies/service-proxies';
import { DateTime } from 'luxon';
import { LazyLoadEvent } from 'primeng/api';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { IFormattedUserNotification, UserNotificationHelper } from './UserNotificationHelper';
import { finalize } from 'rxjs/operators';
import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
    templateUrl: './notifications.component.html',
    styleUrls: ['./notifications.component.less'],
    encapsulation: ViewEncapsulation.None,
    animations: [appModuleAnimation()],
})
export class NotificationsComponent extends AppComponentBase {
    @ViewChild('dataTable', { static: true }) dataTable: Table;
    @ViewChild('paginator', { static: true }) paginator: Paginator;
    @ViewChild('drp', { static: false }) dateRangePicker: any;

    readStateFilter = 'ALL';
    severityFilter = 'ALL';
    dateRange: DateTime[] = null;
    loading = false;

    constructor(
        injector: Injector,
        private _notificationService: NotificationServiceProxy,
        private _userNotificationHelper: UserNotificationHelper,
        private _dateTimeService: DateTimeService,
        private _cdr: ChangeDetectorRef
    ) {
        super(injector);
    }

    reloadPage(): void {
        this.paginator.changePage(this.paginator.getPage());
    }

    setAsRead(record: any): void {
        this.setNotificationAsRead(record, () => {
            this.reloadPage();
        });
    }

    isRead(record: any): boolean {
        return record.formattedNotification.state === 'READ';
    }

    fromNow(date: DateTime): string {
        return this._dateTimeService.fromNow(date);
    }

    formatRecord(record: any): IFormattedUserNotification {
        return this._userNotificationHelper.format(record, false);
    }

    formatNotification(record: any): string {
        const formattedRecord = this.formatRecord(record);
        return abp.utils.truncateStringWithPostfix(formattedRecord.text, 120);
    }

    formatNotifications(records: any[]): any[] {
        const formattedRecords = [];
        for (const record of records) {
            record.formattedNotification = this.formatRecord(record);
            formattedRecords.push(record);
        }
        return formattedRecords;
    }

    truncateString(text: any, length: number): string {
        return abp.utils.truncateStringWithPostfix(text, length);
    }

    getNotifications(event?: LazyLoadEvent): void {
        if (this.primengTableHelper.shouldResetPaging(event)) {
            this.paginator.changePage(0);

            if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) {
                return;
            }
        }

        this.primengTableHelper.showLoadingIndicator();

        this._notificationService
            .getUserNotifications(
                this.getNotificationStateFilter(),
                this.dateRange ? this._dateTimeService.getStartOfDayForDate(this.dateRange[0]) : undefined,
                this.dateRange ? this._dateTimeService.getEndOfDayForDate(this.dateRange[1]) : undefined,
                this.primengTableHelper.getMaxResultCount(this.paginator, event),
                this.primengTableHelper.getSkipCount(this.paginator, event)
            )
            .pipe(finalize(() => this.primengTableHelper.hideLoadingIndicator()))
            .subscribe((result) => {
                const formattedNotifications = this.formatNotifications(result.items);
                const filteredNotifications = this.applySeverityFilter(formattedNotifications);
                
                this.primengTableHelper.totalRecordsCount = filteredNotifications.length;
                this.primengTableHelper.records = filteredNotifications;
                this.primengTableHelper.hideLoadingIndicator();
            });
    }

    setAllNotificationsAsRead(): void {
        this._userNotificationHelper.setAllAsRead(() => {
            this.getNotifications();
        });
    }

    resetFilters(): void {
        this.dateRange = null;
        this.readStateFilter = 'ALL';
        this.severityFilter = 'ALL';
        
        // Use setTimeout to ensure the DOM updates properly
        setTimeout(() => {
            if (this.dateRangePicker && this.dateRangePicker._elementRef) {
                this.dateRangePicker._elementRef.nativeElement.value = '';
            }
            this._cdr.detectChanges();
        }, 0);
        
        this.getNotifications();
    }

    onDateRangeChange(): void {
        this.getNotifications();
    }

    onReadStateFilterChange(): void {
        this.getNotifications();
    }

    onSeverityFilterChange(): void {
        this.getNotifications();
    }

    // This is a helper function to get the notification filter state.
    private getNotificationStateFilter(): UserNotificationState | undefined {
        switch (this.readStateFilter) {
            case 'UNREAD':
                return UserNotificationState.Unread;
            case 'READ':
                return UserNotificationState.Read;
            case 'ALL':
            default:
                return undefined;
        }
    }

    private applySeverityFilter(notifications: any[]): any[] {
        if (this.severityFilter === 'ALL') {
            return notifications;
        }

        return notifications.filter(notification => {
            const severity = notification.formattedNotification.severity;
            switch (this.severityFilter) {
                case 'INFO':
                    return severity === abp.notifications.severity.INFO;
                case 'SUCCESS':
                    return severity === abp.notifications.severity.SUCCESS;
                case 'WARN':
                    return severity === abp.notifications.severity.WARN;
                case 'ERROR':
                    return severity === abp.notifications.severity.ERROR;
                case 'FATAL':
                    return severity === abp.notifications.severity.FATAL;
                default:
                    return true;
            }
        });
    }

    openNotificationSettingsModal(): void {
        this._userNotificationHelper.openSettingsModal();
    }

    setNotificationAsRead(userNotification: UserNotification, callback: () => void): void {
        this._userNotificationHelper.setAsRead(userNotification.id, () => {
            if (callback) {
                callback();
            }
        });
    }

    deleteNotification(userNotification: UserNotification): void {
        this.message.confirm(this.l('NotificationDeleteWarningMessage'), this.l('AreYouSure'), (isConfirmed) => {
            if (isConfirmed) {
                this._notificationService.deleteNotification(userNotification.id).subscribe(() => {
                    this.reloadPage();
                    this.notify.success(this.l('SuccessfullyDeleted'));
                });
            }
        });
    }

    deleteNotifications() {
        this.message.confirm(this.l('DeleteListedNotificationsWarningMessage'), this.l('AreYouSure'), (isConfirmed) => {
            if (isConfirmed) {
                this._notificationService
                    .deleteAllUserNotifications(
                        this.getNotificationStateFilter(),
                        this.dateRange ? this._dateTimeService.getStartOfDayForDate(this.dateRange[0]) : undefined,
                        this.dateRange ? this._dateTimeService.getEndOfDayForDate(this.dateRange[1]).endOf('day') : undefined
                    )
                    .subscribe(() => {
                        this.reloadPage();
                        this.notify.success(this.l('SuccessfullyDeleted'));
                    });
            }
        });
    }

    public getRowClass(formattedRecord: IFormattedUserNotification): string {
        var readState = UserNotificationState.Read as any;
        return formattedRecord.state == readState ? 'notification-read text-muted' : '';
    }

    getNotificationTextBySeverity(severity: abp.notifications.severity): string {
        switch (severity) {
            case abp.notifications.severity.SUCCESS:
                return this.l('Success');
            case abp.notifications.severity.WARN:
                return this.l('Warning');
            case abp.notifications.severity.ERROR:
                return this.l('Error');
            case abp.notifications.severity.FATAL:
                return this.l('Fatal');
            case abp.notifications.severity.INFO:
            default:
                return this.l('Info');
        }
    }
}
