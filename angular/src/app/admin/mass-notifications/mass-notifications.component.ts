import { Component, Injector, ViewEncapsulation, ViewChild, ChangeDetectorRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NotificationServiceProxy, NotificationSeverity, TokenAuthServiceProxy } from '@shared/service-proxies/service-proxies';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { LazyLoadEvent } from 'primeng/api';
import { filter as _filter } from 'lodash-es';
import { DateTime } from 'luxon';
import { DateTimeService } from '@app/shared/common/timing/date-time.service';
import { CreateMassNotificationModalComponent } from './create-mass-notification-modal.component';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  templateUrl: './mass-notifications.component.html',
  encapsulation: ViewEncapsulation.None,
  animations: [appModuleAnimation()],
})
export class MassNotificationsComponent extends AppComponentBase {
  @ViewChild('createMassNotificationModalComponent', { static: true })
  createMassNotificationModalComponent: CreateMassNotificationModalComponent;

  @ViewChild('messageDetailModal', { static: true }) messageDetailModal: ModalDirective;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('drp', { static: false }) dateRangePicker: any;

  dateRange: DateTime[] = null;
  severityFilter = 'ALL';

  notificationSeverity = NotificationSeverity;

  messageDetailString: string;
  messageMaxLength = 50;

  constructor(
    injector: Injector,
    private _notificationServiceProxy: NotificationServiceProxy,
    private _dateTimeService: DateTimeService,
    private _cdr: ChangeDetectorRef
  ) {
    super(injector);
  }

  getPublishedNotifications(event?: LazyLoadEvent) {
    if (this.primengTableHelper.shouldResetPaging(event)) {
      this.paginator.changePage(0);
      if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) {
        return;
      }
    }

    this.primengTableHelper.showLoadingIndicator();

    this._notificationServiceProxy
      .getNotificationsPublishedByUser(
        this.dateRange ? this._dateTimeService.getStartOfDayForDate(this.dateRange[0]) : undefined,
        this.dateRange ? this._dateTimeService.getEndOfDayForDate(this.dateRange[1]) : undefined,
      )
      .subscribe((result) => {
        const filteredNotifications = this.applySeverityFilter(result.items);
        this.primengTableHelper.totalRecordsCount = filteredNotifications.length;
        this.primengTableHelper.records = filteredNotifications;
        this.primengTableHelper.hideLoadingIndicator();
      });
  }

  reloadPage(): void {
    this.paginator.changePage(this.paginator.getPage());
  }

  onDateRangeChange(): void {
    this.getPublishedNotifications();
  }

  onSeverityFilterChange(): void {
    this.getPublishedNotifications();
  }

  resetFilters(): void {
    this.dateRange = null;
    this.severityFilter = 'ALL';
    
    // Use setTimeout to ensure the DOM updates properly
    setTimeout(() => {
      if (this.dateRangePicker && this.dateRangePicker._elementRef) {
        this.dateRangePicker._elementRef.nativeElement.value = '';
      }
      this._cdr.detectChanges();
    }, 0);
    
    this.getPublishedNotifications();
  }

  private applySeverityFilter(notifications: any[]): any[] {
    if (this.severityFilter === 'ALL') {
      return notifications;
    }

    return notifications.filter(notification => {
      const severity = notification.severity;
      switch (this.severityFilter) {
        case 'INFO':
          return severity === NotificationSeverity.Info;
        case 'SUCCESS':
          return severity === NotificationSeverity.Success;
        case 'WARN':
          return severity === NotificationSeverity.Warn;
        case 'ERROR':
          return severity === NotificationSeverity.Error;
        case 'FATAL':
          return severity === NotificationSeverity.Fatal;
        default:
          return true;
      }
    });
  }

  createMassNotification(): void {
    this.createMassNotificationModalComponent.show();
  }

  private getMessageData(message: string): string {
    return JSON.parse(message).Properties['Message'];
  }

  isHTMLMessage(str): boolean {
    var message = this.getMessageData(str);
    let doc = new DOMParser().parseFromString(message, "text/html");
    return [].slice.call(doc.body.childNodes).some(node => node.nodeType === 1);
  }

  getMessageDataString(str): string {
    var message = this.getMessageData(str);
    if (message.length <= this.messageMaxLength) {
      return message;
    }

    return message.substring(0, this.messageMaxLength) + '...';
  }

  shouldAddMessageDetailButton(str): boolean {
    var message = this.getMessageData(str);
    return message.length > this.messageMaxLength
  }

  showMessageDetailModal(str: string): void {
    var message = this.getMessageData(str);
    this.messageDetailString = message;
    this.messageDetailModal.show();
  }

  closeMessageDetailModal(): void {
    this.messageDetailModal.hide();
  }

  getSeverityClass(severity: number): string {
    if (severity == NotificationSeverity.Warn) {
      return "badge badge-warning";
    }

    if (severity == NotificationSeverity.Success) {
      return "badge badge-success";
    }

    if (severity == NotificationSeverity.Error) {
      return "badge badge-danger";
    }

    if (severity == NotificationSeverity.Fatal) {
      return "badge badge-danger";
    }

    return "badge badge-info";
  }
}
