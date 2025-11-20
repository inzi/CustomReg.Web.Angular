import { Component, OnInit, Injector, Input, OnChanges, EventEmitter, Output, ViewChild, AfterViewInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { GroupRegistrationServiceProxy, GroupRegistrationDto, JournalEntryListDto, JournalEntryEditDto, GroupRegistrationEditDto, PaymentStatus, NameValueDto, FindRegistrantsInput, CommonLookupServiceProxy, RegistrantListDto } from '@shared/service-proxies/service-proxies';
import { DateTime } from 'luxon';

import { CommonLookupModalComponent } from '@app/shared/common/lookup/common-lookup-modal.component';

import { finalize, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';

import { v4 as uuidv4 } from 'uuid';


@Component({
  selector: 'app-group-details',
  templateUrl: './group-details.component.html',
  styleUrls: ['./group-details.component.css']
})
export class GroupDetailsComponent extends AppComponentBase implements OnChanges, AfterViewInit {

  @Input() groupRegistrationId: string = null;

  @Input() expanded = false;

  @Output() onModified = new EventEmitter<GroupRegistrationEditDto>();
  @Output() onAttendeeChanged = new EventEmitter<void>();

  groupDetails: GroupRegistrationDto = null;

  loading = false;

  paymentStatuses = PaymentStatus;

  @ViewChild('registrantLookupModal', { static: true }) registrantLookupModal: CommonLookupModalComponent;
 
  defaultGroup: GroupRegistrationDto = new GroupRegistrationDto({
    eventId: this.event.id,
    id: uuidv4(),
    creationTime: DateTime.now(),
    lastModificationTime: undefined,
    groupName: '',
    emailAddress: '',
    notes: '',
    registrantsCount: 0,
    totalPaid: 0,
    balanceDue: 0,
    paymentStatus: 1,
    registrants: [],
    allocations: [],
    entries: [],
    emailLogs: [],
    groupInviteUrl: undefined,
    groupPaymentUrl: undefined
  })

  constructor(
    injector: Injector,
    private _groupRegistrationService: GroupRegistrationServiceProxy,
    private _commonLookupService: CommonLookupServiceProxy,
  ) {
    super(injector);
  }

  ngOnChanges() {
    if(this.expanded) {
      this.getGroupDetails();
    }
  }

  toggleExpanded() {
    this.expanded = !this.expanded;

    let loadedAlready = this.groupDetails && this.groupRegistrationId === this.groupDetails.id;
    if (this.expanded && !loadedAlready) {
      this.getGroupDetails();
    }
  }

  getGroupDetails() {
    this.loading = true;
    this._groupRegistrationService.getGroupRegistration(this.event.id, this.groupRegistrationId)
      .pipe(finalize(() => this.loading = false))
      .subscribe((result) => {
        this.groupDetails = result || this.defaultGroup;        
      });
  }

  saveDetails() {
    this.loading = true;
    var editDto = new GroupRegistrationEditDto({
      groupName: this.groupDetails.groupName,
      emailAddress: this.groupDetails.emailAddress,
      notes: this.groupDetails.notes
    });
    this._groupRegistrationService.putGroupRegistration(this.event.id, this.groupRegistrationId, editDto)
      .pipe(finalize(() => this.loading = false))
      .subscribe((result) => {
        this.notify.success(this.l('SavedSuccessfully'));
        this.onModified.emit(editDto);
      });
  }


  //Attendee Management

  ngAfterViewInit(): void {
    this.registrantLookupModal.configure({
      title: 'Add Attendee to Group',
      dataSource: (skipCount: number, maxResultCount: number, filter: string) => {
        const input = new FindRegistrantsInput();
        input.filter = filter;
        input.maxResultCount = maxResultCount;
        input.skipCount = skipCount;
        input.eventId = this.event.id;
        return this._commonLookupService.findRegistrant(input);
      }
    });
  }

  attendeeSearch() {
    this.registrantLookupModal.filterText = '';
    this.registrantLookupModal.show();
  }

  addAttendee(item: NameValueDto): void {
    let registrantId = item.value;

    // Check if attendee is already in the group
    if (this.groupDetails && this.groupDetails.registrants) {
      const isAlreadyInGroup = this.groupDetails.registrants.some(registrant => registrant.id === registrantId);
      if (isAlreadyInGroup) {
        this.notify.error('This attendee is already in the group.');
        return;
      }
    }

    this.loading = true;
    this._groupRegistrationService.addRegistrant(this.groupRegistrationId, registrantId)
      .pipe(finalize(() => this.loading = false))
      .subscribe(() => {
        this.notify.success('Attendee Added to Group');
        this.getGroupDetails();
        this.onAttendeeChanged.emit();
      });
  }

  removeAttendee(registrant: RegistrantListDto) {
    this.message.confirm(
      'Remove ' + registrant.firstName + " " + registrant.lastName + ' from group?','',
      isConfirmed => {
        if (isConfirmed) {
          this.loading = true;
          this._groupRegistrationService.removeRegistrant(this.groupRegistrationId, registrant.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(() => {
              this.notify.success('Attendee Removed from Group');
              this.getGroupDetails();
              this.onAttendeeChanged.emit();
            });
        }
      }
    );
  }


  //END Attendee management

  sendGroupReceiptEmail() {
    let groupEmail = this.groupDetails.emailAddress;

    if (!groupEmail) {
      this.message.error("Group email address required to do this");
    } else {
      this.message.confirm(
        this.l('SendGroupRegistrationReceiptEmailWarningMessage', groupEmail),'',
        isConfirmed => {
          if (isConfirmed) {
            this.loading = true;
            this._groupRegistrationService.sendGroupRegistrationReceiptEmail(this.groupDetails)
              .subscribe((result) => {
                this.notify.success(this.l('GroupRegistrationReceiptEmailSent'));
                this.getGroupDetails();
              });
          }
        }
      );
    }
  }

  //payment

  addPayment(groupRegistration: GroupRegistrationDto): (payment: JournalEntryEditDto, token?: string) => Observable<JournalEntryListDto> {
    if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Add')) {
      return (payment: JournalEntryEditDto, token?: string) => {
        return this._groupRegistrationService.addPayment(groupRegistration.id, token, payment)
          .pipe(tap(() => {
            //this.onModified.emit();
            this.getGroupDetails();
          }));
      };
    } else {
      return undefined;
    }
  }

  editPayment(groupRegistration: GroupRegistrationDto): (id: string, payment: JournalEntryEditDto) => Observable<void> {
    if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
      return (id: string, payment: JournalEntryEditDto) => {
        return this._groupRegistrationService.updatePayment(groupRegistration.id, id, payment)
          .pipe(tap(() => {
            //this.modified.emit();
            this.getGroupDetails();
          }));
      };
    } else {
      return undefined;
    }
  }

  deletePayment(groupRegistration: GroupRegistrationDto): (id: string) => Observable<void> {
    if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
      return (id: string) => {
        return this._groupRegistrationService.deletePayment(groupRegistration.id, id)
          .pipe(tap(() => {
            //this.modified.emit();
            this.getGroupDetails();
          }));
      };
    } else {
      return undefined;
    }
  }

  voidPayment(groupRegistration: GroupRegistrationDto): (id: string) => Observable<JournalEntryListDto> {
    if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
      return (id: string) => {
        return this._groupRegistrationService.voidPayment(groupRegistration.id, id)
          .pipe(tap(() => {
            //this.modified.emit();
            this.getGroupDetails();
          }));
      };
    } else {
      return undefined;
    }
  }

  refundPayment(groupRegistration: GroupRegistrationDto): (id: string) => Observable<JournalEntryListDto> {
    if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
      return (id: string) => {
        return this._groupRegistrationService.refundFullPayment(groupRegistration.id, id)
          .pipe(tap(() => {
            //this.modified.emit();
            this.getGroupDetails();
          }));
      };
    } else {
      return undefined;
    }
  }

  refundPartialPayment(groupRegistration: GroupRegistrationDto): (id: string, amount: number) => Observable<JournalEntryListDto> {
    if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
      return (id: string, amount: number) => {
        return this._groupRegistrationService.refundPartialPayment(groupRegistration.id, id, amount)
          .pipe(tap(() => {
            //this.modified.emit();
            this.getGroupDetails();
          }));
      };
    } else {
      return undefined;
    }
  }

  capturePaymentAuthorization(groupRegistration: GroupRegistrationDto): (id: string) => Observable<JournalEntryListDto> {
    if (this.isGranted('Pages.Tenant.Event.Attendees.Payment.Refund')) {
      return (id: string) => {
        return this._groupRegistrationService.captureAuthorizationFullAmount(groupRegistration.id, id)
          .pipe(tap(() => {
            //this.modified.emit();
            this.getGroupDetails();
          }));
      };
    } else {
      return undefined;
    }
  }

  // Check if attendee email matches group email for bolding
  isAttendeeEmailMatchingGroupEmail(registrant: RegistrantListDto): boolean {
    if (!this.groupDetails || !this.groupDetails.emailAddress || !registrant.emailAddress) {
      return false;
    }
    return this.groupDetails.emailAddress.toLowerCase() === registrant.emailAddress.toLowerCase();
  }

}
