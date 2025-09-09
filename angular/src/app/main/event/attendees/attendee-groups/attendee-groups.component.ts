import { Location } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppConsts } from '@shared/AppConsts';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PaymentStatus, GroupRegistrationServiceProxy, GroupRegistrationListDto, GroupRegistrationEditDto } from '@shared/service-proxies/service-proxies';
import { FileDownloadService } from '@shared/utils/file-download.service';
import { LazyLoadEvent } from 'primeng/api';
import { FileUpload } from 'primeng/fileupload';
import { Table } from 'primeng/table';
import { BehaviorSubject, Subscription, Subject } from 'rxjs';
import { finalize, filter, take } from 'rxjs/operators';
import { GroupDetailsComponent } from '../group-details/group-details.component';

import { v4 as uuidv4 } from 'uuid';

@Component({
  selector: 'app-attendee-groups',
  templateUrl: './attendee-groups.component.html',
  styleUrls: ['./attendee-groups.component.css'],
  animations: [appModuleAnimation()]
})
export class AttendeeGroupsComponent extends AppComponentBase implements OnInit, OnDestroy {

  @ViewChild('groupsGrid') groupsGrid: Table;
  rows = 20;
  totalRecords: number;

  groups: GroupRegistrationListDto[];

  selectedGroup: GroupRegistrationListDto;

  private loading = new BehaviorSubject(true);
  loading$ = this.loading.asObservable();

  loadingRegistrant = false;

  subs: Subscription[] = [];

  @ViewChild('groupDetails') groupDetails: GroupDetailsComponent;

  uploadUrl: string;
  @ViewChild('ExcelFileUpload', { static: true }) excelFileUpload: FileUpload;

//   @ViewChild('globalSearch', { static: false }) globalSearch: ElementRef;
//   @ViewChild('firstNameFilter', { static: false }) firstNameFilter: ElementRef;
//   @ViewChild('lastNameFilter', { static: false }) lastNameFilter: ElementRef;
//   @ViewChild('companyNameFilter', { static: false }) companyNameFilter: ElementRef;
//   @ViewChild('confirmationNumberFilter', { static: false }) confirmationNumberFilter: ElementRef;
//   @ViewChild('emailFilter', { static: false }) emailFilter: ElementRef;
//   @ViewChild('clientIdFilter', { static: false }) clientIdFilter: ElementRef;
//   @ViewChild('memberIdFilter', { static: false }) memberIdFilter: ElementRef;
//   @ViewChild('promoCodeFilter', { static: false }) promoCodeFilter: ElementRef;

  lazyRefreshEvent: LazyLoadEvent;

  private filterDebouncer = new Subject<{ value: any, field: string, matchMode: string }>();

  packageIds = this.event.packages.map(x => ({ label: x.name, value: x.id }));
  types = this.event.registrantTypes.map(x => ({ label: x, value: x }));

  registrantPaymentStatusNames = [
      { label: this.l('PaymentStatusUnknown'), value: PaymentStatus.Unknown },
      { label: this.l('PaymentStatusPaidInFull'), value: PaymentStatus.PaidInFull },
      { label: this.l('PaymentStatusBalanceOwed'), value: PaymentStatus.BalanceOwed },
      { label: this.l('PaymentStatusRefundDue'), value: PaymentStatus.RefundDue }
  ];

  ngOnInit() {
      this.subs.push(
          this.route.params.subscribe(params => {
              let groupId = params['groupId'];
              if (groupId) {
                  this.selectGroupById(groupId);
              } else {
                  // No groupId in URL, ensure no group is selected
                  this.clearSelection();
              }
          })
      );
  }

  ngOnDestroy() {
      this.subs.forEach(sub => sub.unsubscribe());
  }

  refresh() {
      if (this.lazyRefreshEvent) {
          this.getgroupsLazy(this.lazyRefreshEvent);
      }
  }

  getgroupsLazy(event: LazyLoadEvent) {
      this.lazyRefreshEvent = event;
      this.loading.next(true);

      let sorting = event.sortField + ' ' + (event.sortOrder === 1 ? 'ASC' : 'DESC');

      this._groupservice.getGroupRegistrations(
          this.event.id,
          event.filters.groupName ? event.filters.groupName.value : undefined,
          event.filters.emailAddress ? event.filters.emailAddress.value : undefined,
          [],
          undefined, undefined,
          sorting,
          event.rows, event.first
      )
          .pipe(finalize(() => this.loading.next(false)))
          .subscribe(result => {
              this.groups = result.items;
              this.totalRecords = result.totalCount;
              
              // Only auto-select if there's exactly one group AND it has been saved (has creationTime)
              if (this.groups.length === 1 && this.groups[0].creationTime) {
                  this.selectedGroup = this.groups[0];
              } else {
                  // Clear selection for all other cases (no groups, multiple groups, or unsaved group)
                  this.clearSelection();
              }
          });
  }

  constructor(
      injector: Injector,
      private _groupservice: GroupRegistrationServiceProxy,
      private _fileDownloadService: FileDownloadService,
      private route: ActivatedRoute,
      private router: Router,
      private location: Location,
      private _httpClient: HttpClient
  ) {
      super(injector);
      this.uploadUrl = AppConsts.remoteServiceBaseUrl + '/groups/ImportFromExcel?eventId=' + this.event.id;
  }

  selectedGroupChange(value: GroupRegistrationListDto) {
      if (value && value.id) {
          this.selectedGroup = value;

          // Only update URL for saved groups (groups with creationTime)
          if (value.creationTime) {
              //update URL for deep linking
              const url = this
                  .router
                  .createUrlTree(['attendee-groups', this.selectedGroup.id], { relativeTo: this.route.parent })
                  .toString();

              this.location.go(url);
          }
      }
  }

  clearUrl() {
      // Clear the URL by navigating to the base attendee-groups route
      const url = this
          .router
          .createUrlTree(['attendee-groups'], { relativeTo: this.route.parent })
          .toString();

      this.location.go(url);
  }

  clearSelection() {
      this.selectedGroup = null;
      if (this.groupsGrid) {
          this.groupsGrid.selection = null;
      }
  }

  selectGroupById(groupId: string) {
      this.loading$ //wait for next time the grid is loaded
          .pipe(
              filter(x => x === false),
              take(1)
          )
          .subscribe(() => {
              let registrantLoaded = this.groups && this.groups.find(x => x.id === groupId);
              if (registrantLoaded) {
                  // Only select if the group has been saved (has creationTime)
                  if (registrantLoaded.creationTime) {
                      this.selectedGroup = registrantLoaded;
                  } else {
                      // If it's an unsaved group, clear selection and URL
                      this.clearSelection();
                      this.clearUrl();
                  }
              } else {
                  //go get him
                  this.loadingRegistrant = true;
                  this._groupservice.getGroupRegistration(this.event.id, groupId)
                      .pipe(finalize(() => this.loadingRegistrant = false))
                      .subscribe(result => {
                          if (result) {
                              let rowItem = GroupRegistrationListDto.fromJS(result);
                              this.groups.unshift(rowItem); //put at beginning of grid
                              this.selectedGroup = rowItem;
                          } else {
                              // Group doesn't exist, clear selection and URL
                              this.clearSelection();
                              this.clearUrl();
                          }
                      }, error => {
                          // Error fetching group, clear selection and URL
                          this.clearSelection();
                          this.clearUrl();
                      });
              }
          });
  }

  addGroup() {
      this.selectedGroup = new GroupRegistrationListDto({
        eventId: this.event.id,
        id: uuidv4(),
        creationTime: undefined,
        lastModificationTime: undefined,
        groupName: '',
        emailAddress: '',
        registrantsCount: 0,
        paymentStatus: 1,
        groupInviteUrl: undefined,
        registrantAllocations: []
      });

      this.groups.unshift(this.selectedGroup);
      this.groupsGrid.selectionChange.emit(this.selectedGroup);

      this.totalRecords++;
  }

  modified(group: GroupRegistrationEditDto) {
      if(this.selectedGroup.creationTime) {
        Object.assign(this.selectedGroup, group);
        this.selectedGroupChange(this.selectedGroup);
        this.groupsGrid.selectionChange.emit(null); //fix for add new group not updating in row
        this.groupsGrid.selectionChange.emit(this.selectedGroup);  
      } else {
          //fix for adding group bugs
          this.refresh();
      }
  }

  onAttendeeChanged() {
      // Update only the selected group's registrants count without deselecting
      if (this.selectedGroup && this.selectedGroup.id) {
          this._groupservice.getGroupRegistration(this.event.id, this.selectedGroup.id)
              .subscribe(result => {
                  if (result) {
                      // Update the registrants count for the selected group in the groups array
                      const groupIndex = this.groups.findIndex(g => g.id === this.selectedGroup.id);
                      if (groupIndex !== -1) {
                          // Create a new object with updated registrantsCount since it's readonly
                          this.groups[groupIndex] = new GroupRegistrationListDto({
                              ...this.groups[groupIndex],
                              registrantsCount: result.registrantsCount
                          });
                      }
                      // Also update the selectedGroup object
                      this.selectedGroup = new GroupRegistrationListDto({
                          ...this.selectedGroup,
                          registrantsCount: result.registrantsCount
                      });
                  }
              });
      }
  }

   reset() {
//       this.firstNameFilter.nativeElement.value = '';
//       this.lastNameFilter.nativeElement.value = '';
//       this.companyNameFilter.nativeElement.value = '';
//       if (this.confirmationNumberFilter) {
//           this.confirmationNumberFilter.nativeElement.value = '';
//       }
//       if (this.emailFilter) {
//           this.emailFilter.nativeElement.value = '';
//       }
//       if (this.clientIdFilter) {
//           this.clientIdFilter.nativeElement.value = '';
//       }
//       if (this.memberIdFilter) {
//           this.memberIdFilter.nativeElement.value = '';
//       }
//       if (this.promoCodeFilter) {
//           this.promoCodeFilter.nativeElement.value = '';
//       }

      this.groupsGrid.filters = {};
      this.lazyRefreshEvent.filters = {};
      this.refresh();
  }

  uploadExcel(data: { files: File }): void {
      const formData: FormData = new FormData();
      const file = data.files[0];
      formData.append('file', file, file.name);

      this._httpClient
          .post<any>(this.uploadUrl, formData)
          .pipe(finalize(() => this.excelFileUpload.clear()))
          .subscribe(response => {
              if (response.success) {
                  this.notify.success(this.l('ImportgroupsProcessStart'));
              } else if (response.error != null) {
                  this.notify.error(this.l('ImportgroupsUploadFailed'));
              }
          });
  }

  onUploadExcelError(): void {
      this.notify.error(this.l('ImportgroupsUploadFailed'));
  }

  exportToExcel(): void {
    this._groupservice.getGroupsToExcel(this.event.id)
        .subscribe(result => {
            this._fileDownloadService.downloadTempFile(result);
        });
  }

}
