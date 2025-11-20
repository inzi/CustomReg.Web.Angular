import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { SmsCampaignsServiceProxy, SmsActivityReportDto, SmsDailyActivityDto, SmsHourlyActivityDto } from '@shared/service-proxies/service-proxies';
import { FormGroup, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { DateTime } from 'luxon';
import { appModuleAnimation } from '@shared/animations/routerTransition';

@Component({
    selector: 'app-sms-activity-report',
    templateUrl: './sms-activity-report.component.html',
    styleUrls: ['./sms-activity-report.component.css'],
    animations: [appModuleAnimation()]
})
export class SmsActivityReportComponent extends AppComponentBase implements OnInit {
    form: FormGroup;
    report: SmsActivityReportDto;
    expandedRows: Set<number> = new Set<number>();
    loading = false;
    isUsingDefaultDates = true;

    constructor(
        injector: Injector,
        private _smsCampaignsService: SmsCampaignsServiceProxy,
        private _formBuilder: FormBuilder
    ) {
        super(injector);
        this.form = this._formBuilder.group({
            startDate: [null, [this.validateStartDate.bind(this)]],
            endDate: [null, [this.validateEndDate.bind(this)]]
        });
    }

    ngOnInit() {
        // Initialize with last 12 months
        const endDate = moment().endOf('day');
        const startDate = moment().subtract(12, 'months').startOf('day');

        this.form.patchValue({
            startDate: startDate.toDate(),
            endDate: endDate.toDate()
        });

        // Set up validation listeners
        this.form.get('startDate').valueChanges.subscribe(() => {
            this.checkIfUsingDefaultDates();
            this.form.get('endDate').updateValueAndValidity({ emitEvent: false });
        });

        this.form.get('endDate').valueChanges.subscribe(() => {
            this.checkIfUsingDefaultDates();
            this.form.get('startDate').updateValueAndValidity({ emitEvent: false });
        });

        // Load initial report
        this.loadReport();
    }

    validateStartDate(control: AbstractControl): ValidationErrors | null {
        if (!control.value) {
            // If end date is set, start date is required
            const endDateControl = this.form && this.form.get('endDate');
            const endDateValue = endDateControl ? endDateControl.value : null;
            if (endDateValue) {
                return { required: true };
            }
            return null;
        }

        const startDate = moment(control.value);
        const now = moment();

        // Start date must be before current time
        if (startDate.isAfter(now)) {
            return { startDateInFuture: true };
        }

        // If end date is set, start date must be before end date
        const endDateControl = this.form && this.form.get('endDate');
        const endDateValue = endDateControl ? endDateControl.value : null;
        if (endDateValue) {
            const endDate = moment(endDateValue);
            if (startDate.isAfter(endDate)) {
                return { startDateAfterEndDate: true };
            }
        }

        return null;
    }

    validateEndDate(control: AbstractControl): ValidationErrors | null {
        if (!control.value) {
            return null;
        }

        const endDate = moment(control.value);
        const startDateControl = this.form && this.form.get('startDate');
        const startDateValue = startDateControl ? startDateControl.value : null;

        // If end date is set, start date is required
        if (!startDateValue) {
            return { startDateRequired: true };
        }

        const startDate = moment(startDateValue);

        // End date must be after start date
        if (endDate.isBefore(startDate)) {
            return { endDateBeforeStartDate: true };
        }

        return null;
    }

    checkIfUsingDefaultDates() {
        const formValue = this.form.value;
        const endDate = moment().endOf('day');
        const startDate = moment().subtract(12, 'months').startOf('day');

        const currentStartDate = formValue.startDate ? moment(formValue.startDate).startOf('day') : null;
        const currentEndDate = formValue.endDate ? moment(formValue.endDate).endOf('day') : null;

        this.isUsingDefaultDates = currentStartDate && currentEndDate &&
            currentStartDate.isSame(startDate, 'day') &&
            currentEndDate.isSame(endDate, 'day');
    }

    loadReport() {
        this.loading = true;
        const formValue = this.form.value;

        const startDate = formValue.startDate ? moment(formValue.startDate).startOf('day').toDate() : null;
        const endDate = formValue.endDate ? moment(formValue.endDate).endOf('day').toDate() : null;

        /*// TEMPORARY TEST DATA - UNCOMMENT THIS TO USE FAKE DATA TO TEST THE FRONT END FUNCTIONALITY
        setTimeout(() => {
            this.report = {
                totalMessages: 1250,
                totalSegments: 1580,
                uniqueRecipients: 487,
                dailyActivities: [
                    {
                        date: moment().subtract(2, 'days').toDate(),
                        dayOfWeek: moment().subtract(2, 'days').format('dddd'),
                        totalMessages: 450,
                        totalSegments: 560,
                        uniqueRecipients: 198,
                        successfulDeliveries: 445,
                        failedDeliveries: 5,
                        hourlyActivities: [
                            { hour: 9, messageCount: 120, segmentCount: 145, campaignActivities: [{ campaignName: 'Welcome Campaign' }], hourLabel: '9:00 AM' },
                            { hour: 14, messageCount: 200, segmentCount: 250, campaignActivities: [{ campaignName: 'Reminder Campaign' }], hourLabel: '2:00 PM' },
                            { hour: 18, messageCount: 130, segmentCount: 165, campaignActivities: [{ campaignName: 'Event Update' }], hourLabel: '6:00 PM' }
                        ]
                    },
                    {
                        date: moment().subtract(1, 'days').toDate(),
                        dayOfWeek: moment().subtract(1, 'days').format('dddd'),
                        totalMessages: 380,
                        totalSegments: 475,
                        uniqueRecipients: 152,
                        successfulDeliveries: 378,
                        failedDeliveries: 2,
                        hourlyActivities: [
                            { hour: 10, messageCount: 150, segmentCount: 185, campaignActivities: [{ campaignName: 'Morning Update' }], hourLabel: '10:00 AM' },
                            { hour: 15, messageCount: 230, segmentCount: 290, campaignActivities: [{ campaignName: 'Afternoon Alert', }], hourLabel: '3:00 PM' }
                        ]
                    },
                    {
                        date: moment().toDate(),
                        dayOfWeek: moment().format('dddd'),
                        totalMessages: 420,
                        totalSegments: 545,
                        uniqueRecipients: 137,
                        successfulDeliveries: 415,
                        failedDeliveries: 5,
                        hourlyActivities: [
                            { hour: 8, messageCount: 180, segmentCount: 225, campaignActivities: [{ campaignName: 'Daily Digest' }], hourLabel: '8:00 AM' },
                            { hour: 12, messageCount: 140, segmentCount: 175, campaignActivities: [{ campaignName: 'Lunch Special' }], hourLabel: '12:00 PM' },
                            { hour: 16, messageCount: 100, segmentCount: 145, campaignActivities: [{ campaignName: 'Last Call' }], hourLabel: '4:00 PM' }
                        ]
                    }
                ]
            } as any;
            this.loading = false;
        }, 500);
        return;
        // END TEMPORARY TEST DATA*/

        this._smsCampaignsService.getSmsActivityReport(
            this.event.id,
            DateTime.fromJSDate(moment(startDate).toDate()),
            DateTime.fromJSDate(moment(endDate).toDate())
        )
        .pipe(
            finalize(() => {
                this.loading = false;
            })
        )
        .subscribe((result) => {
            this.report = result;
        }, (error) => {
            this.message.error(this.l('ErrorGettingSmsActivityReport'));
        });
    }

    toggleRow(dayIndex: number) {
        if (this.expandedRows.has(dayIndex)) {
            this.expandedRows.delete(dayIndex);
        } else {
            this.expandedRows.add(dayIndex);
        }
    }

    isRowExpanded(dayIndex: number): boolean {
        return this.expandedRows.has(dayIndex);
    }

    formatDate(date: any): string {
        return moment(date).format('MM/DD/YYYY');
    }

    formatHour(hour: number): string {
        const hourMoment = moment().hour(hour).minute(0);
        return hourMoment.format('h:mm A');
    }

    formatHourInEventTimezone(utcHour: number, dateValue: any): string {
        // Create a UTC datetime with the hour from the daily date
        const utcDateTime = moment.utc(dateValue).hour(utcHour).minute(0).second(0);

        // Convert to event timezone if available
        if (this.event && (this.event as any).timeZoneId) {
            const eventTimeZone = (this.event as any).timeZoneId;
            // Use moment-timezone to convert
            const localTime = utcDateTime.clone().tz(eventTimeZone);
            return localTime.format('h:mm A');
        }

        // Fallback to UTC if no timezone set
        return utcDateTime.format('h:mm A') + ' UTC';
    }

    refresh() {
        this.loadReport();
    }

    export() {
        if (!this.report) {
            return;
        }

        // Build CSV content
        let csvContent = 'Date,Day,Messages,Segments,Recipients,Delivered,Failed,Success Rate,Type\n';

        // Add summary row
        csvContent += `,,${this.report.totalMessages},${this.report.totalSegments},${this.report.uniqueRecipients},,,Event Total\n`;
        csvContent += '\n';

        // Add daily and hourly data
        this.report.dailyActivities.forEach(daily => {
            // Daily summary
            const successRate = this.getSuccessRate(daily);
            csvContent += `${this.formatDate(daily.date)},${daily.dayOfWeek},${daily.totalMessages},${daily.totalSegments},${daily.uniqueRecipients},${daily.successfulDeliveries},${daily.failedDeliveries},${successRate},Daily Total\n`;

            // Hourly breakdown if expanded
            if (daily.hourlyActivities && daily.hourlyActivities.length > 0) {
                daily.hourlyActivities.forEach(hourly => {
                    csvContent += `,,${hourly.messageCount},${hourly.segmentCount},,,,Hour: ${hourly.hourLabel}\n`;
                });
            }
        });

        // Download the CSV file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'SMS_Activity_Report.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    getSuccessRate(daily: SmsDailyActivityDto): string {
        if (daily.totalMessages === 0) {
            return '0%';
        }
        const rate = (daily.successfulDeliveries / daily.totalMessages) * 100;
        return rate.toFixed(1) + '%';
    }

    getSummaryDescription(): string {
        if (!this.report) {
            return '';
        }
        const messages = this.report.totalMessages || 0;
        const segments = this.report.totalSegments || 0;
        const recipients = this.report.uniqueRecipients || 0;
        return `Total: ${messages} messages | ${segments} segments | ${recipients} recipients`;
    }
}