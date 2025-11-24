import { Component, Injector, ViewChild, AfterViewInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { AbandonmentDto, ReportsServiceProxy, FormType } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { FlexGrid } from '@grapecity/wijmo.grid';
import { FlexGridXlsxConverter } from '@grapecity/wijmo.grid.xlsx';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { fadeInOutAnimation } from '@shared/animations/componentTransition';
import * as _ from 'lodash';

@Component({
  selector: 'app-abandonments',
  templateUrl: './abandonments.component.html',
  styleUrls: ['./abandonments.component.css'],
  animations: [appModuleAnimation(), fadeInOutAnimation()]
})
export class AbandonmentsComponent extends AppComponentBase implements AfterViewInit {

  loading = false;
  exporting = false;
  itemsCount: number = null;
  selectedItem: AbandonmentDto = null;
  private selectionListenerSetup = false;

  forms = this.event.forms.filter(f => f.type === FormType.Public);
  selectedFormId: string = undefined;

  @ViewChild('flexGrid') flexGrid: FlexGrid;

  data: AbandonmentDto[] = [];

  columns: any[] = [
    { binding: 'creationTime', header: 'Date', dataType: 'Date' },
    { binding: 'memberId', header: 'Member Number', dataType: 'String' },
    { binding: 'promoCode', header: 'Promo Code', dataType: 'String' },
    { binding: 'emailAddress', header: 'Email', dataType: 'String' },
    { binding: 'firstName', header: 'First Name', dataType: 'String' },
    { binding: 'lastName', header: 'Last Name', dataType: 'String' },
    { binding: 'fullName', header: 'Full Name', dataType: 'String' },
    { binding: 'prefix', header: 'Prefix', dataType: 'String' },
    { binding: 'credentials', header: 'Credentials', dataType: 'String' },
    { binding: 'title', header: 'Title', dataType: 'String' },
    { binding: 'companyName', header: 'Company Name', dataType: 'String' },
    { binding: 'phoneNumber.e164', header: 'Phone (E.164)', dataType: 'String' },
    { binding: 'phoneNumber.dialedFromUS', header: 'Phone (If Dialed from USA)', dataType: 'String' },
    { binding: 'dateOfBirth', header: 'Date of Birth', dataType: 'Date' },
    { binding: 'adaRequirements', header: 'ADA Requirements', dataType: 'String' },
    { binding: 'dietaryRestrictions', header: 'Dietary Restrictions', dataType: 'String' },
    { binding: 'address.line1', header: 'Address Line 1', dataType: 'String' },
    { binding: 'address.line2', header: 'Address Line 2', dataType: 'String' },
    { binding: 'address.city', header: 'Address City', dataType: 'String' },
    { binding: 'address.administrativeDivision', header: 'Address State / Province / Region', dataType: 'String' },
    { binding: 'address.postalCode', header: 'Address Zip / Postal Code', dataType: 'String' },
    { binding: 'address.country', header: 'Address Country', dataType: 'String' },
    { binding: 'marketingConsent.thisEvent', header: 'Consents to Marketing for This Event', dataType: 'Boolean' },
    { binding: 'marketingConsent.futureEvents', header: 'Consents to Marketing for Future Events', dataType: 'Boolean' },
    { binding: 'marketingConsent.otherEventsInMyOrg', header: 'Consents to Marketing for Other Events', dataType: 'Boolean' },
    { binding: 'resumeUrlLink', header: 'Resume Registration Url Link', dataType: 'String' },
  ];

  constructor(
    injector: Injector,
    private _reportsService: ReportsServiceProxy
  ) {
    super(injector);
  }

  getAbandonments(id: string) {
    this.selectedFormId = id;
    this.selectedItem = null;
    if (id) {
      this.loading = true;
      this._reportsService.getAbandonments(this.event.id, id)
        .pipe(finalize(() => {
          this.loading = false;
          // Setup selection listener after data is loaded and grid is rendered
          setTimeout(() => {
            this.setupSelectionListener();
          }, 0);
        }))
        .subscribe(result => {
          this.data = result.items;
          this.itemsCount = this.data ? this.data.length : 0;
        });
    } else {
      this.data = [];
      this.itemsCount = 0;
    }
  }

  ngAfterViewInit() {
    // Setup selection listener when view is initialized
    setTimeout(() => {
      this.setupSelectionListener();
    }, 0);
  }

  private setupSelectionListener() {
    if (this.flexGrid && !this.selectionListenerSetup) {
      this.selectionListenerSetup = true;
      this.flexGrid.selectionChanged.addHandler(() => {
        this.selectedItem = this.flexGrid?.selectedItems?.[0] || null;
      });
      // Initialize selectedItem
      this.selectedItem = this.flexGrid?.selectedItems?.[0] || null;
    }
  }

  get fileName() { return this.event.name + '_Abandonments.xlsx'; }

  export() {
    this.exporting = true;
    let fileName = this.fileName;
    let component = this;
    FlexGridXlsxConverter.saveAsync(this.flexGrid, { includeColumnHeaders: true }, fileName,
      function (base64) {
        component.exporting = false;
      },
      function (reason) {
        component.message.error('Error Exporting');
        component.exporting = false;
      });
  }

  delete(emailAddress: string) {
    this.message.confirm('Delete Abandonment: ' + emailAddress,'', result => {
      if (result) {
        this._reportsService.deleteAbandonment(this.event.id, emailAddress)
          .subscribe(() => {
            this.notify.success(this.l('DeletedSuccessfully'));

            let c = this.flexGrid.rows.find(a => emailAddress.localeCompare(a.dataItem.emailAddress) === 0);
            this.flexGrid.rows.remove(c);
            // Update counts and selection
            this.itemsCount = this.data ? this.data.length : 0;
            this.selectedItem = this.flexGrid?.selectedItems?.[0] || null;
          });
      }
    });
  }

  get isDarkMode(): boolean {
    return this.appSession.theme.baseSettings.layout.darkMode;
  }

}
