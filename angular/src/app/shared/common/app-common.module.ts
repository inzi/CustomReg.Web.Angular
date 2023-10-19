// import { AbpModule } from '@abp/abp.module';
import * as ngCommon from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppLocalizationService } from '@app/shared/common/localization/app-localization.service';
import { AppNavigationService } from '@app/shared/layout/nav/app-navigation.service';
import { CustomRegCommonModule } from '@shared/common/common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { CollapseModule } from "ngx-bootstrap/collapse";
import { ModalModule } from "ngx-bootstrap/modal";
import { TabsModule } from "ngx-bootstrap/tabs";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { PopoverModule } from "ngx-bootstrap/popover";
import { TypeaheadModule } from "ngx-bootstrap/typeahead";
import { BsDatepickerConfig, BsDaterangepickerConfig, BsLocaleService } from 'ngx-bootstrap/datepicker';
import { ProgressBarModule } from 'primeng/progressbar';
import { InputMaskModule } from 'primeng/inputmask';
import { EditorModule } from 'primeng/editor';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { PaginatorModule } from 'primeng/paginator';
import { TreeModule } from 'primeng/tree';
import { DragDropModule } from 'primeng/dragdrop';
import { TreeDragDropService } from 'primeng/api';
import { ContextMenuModule } from 'primeng/contextmenu';
import { FileUploadModule, FileUploadModule as PrimeNgFileUploadModule } from 'primeng/fileupload';
// import { PaginatorModule } from 'primeng/primeng';
import { TableModule } from 'primeng/table';
import { AppAuthService } from './auth/app-auth.service';
import { AppRouteGuard } from './auth/auth-route-guard';
import { CommonLookupModalComponent } from './lookup/common-lookup-modal.component';
import { EntityTypeHistoryModalComponent } from './entityHistory/entity-type-history-modal.component';
import { EntityChangeDetailModalComponent } from './entityHistory/entity-change-detail-modal.component';
import { DateRangePickerInitialValueSetterDirective } from './timing/date-range-picker-initial-value.directive';
import { DatePickerInitialValueSetterDirective } from './timing/date-picker-initial-value.directive';
import { DateTimeService } from './timing/date-time.service';
import { TimeZoneComboComponent } from './timing/timezone-combo.component';

import * as wjcCore from '@grapecity/wijmo';
wjcCore.setLicenseKey('Adam.Nagle,919212422526378#B0t22U68WN0ZmZkdWVSljY8oWYRhmUWhldQVVeFBneGlGNsN4ZhdVdxJnTMFDawhHa4AVZZdWe73CO6QmSihzYFNEMPB5dhV6SGpkTGlXMIlUUSh6QHdlcz4Wa8MzTWZVWu3Cd9JUMDRVdPRHM5pnRNVkcHdFW0hENJNETw2WWHNzS5p6d6Nzc4ATYxtSerMUMWhzapRmaFR6U9E5TSNVNhVVVPZGc7RnWphGVHlHO7lHORpWSCZETiBjUqhmdLRFNSZ7dDdFM6wWZPx4cWljdBlHRYV6QoNWOQ54Mvh5TxNXeFpUcqlENPZVe7lmYYFEe9x4Sq9WcqlnWOZGWBhkb5Nle9pmbCBXRPd5LPVEN9tmQ036aCRUZaJ4aHRjYTNTRQpFR9h7UrIlNxJmRCVjY5sCbUVmWGJjZwIHRZFzchFkbXZlS6l5RzxGVZhXeQhWayFnb8MHTIpmI0IyUiwiIxQDO5YUQzUjI0ICSiwCNxQTO8ETN9kTM0IicfJye#4Xfd5nIJBjMSJiOiMkIsIibvl6cuVGd8VEIgQXZlh6U8VGbGBybtpWaXJiOi8kI1xSfiUTSOFlI0IyQiwiIu3Waz9WZ4hXRgAicldXZpZFdy3GclJFIv5mapdlI0IiTisHL3JyS7gDSiojIDJCLi86bpNnblRHeFBCI73mUpRHb55EIv5mapdlI0IiTisHL3JCNGZDRiojIDJCLi86bpNnblRHeFBCIQFETPBCIv5mapdlI0IiTisHL3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTisHL3JSV8cTQiojIDJCLi86bpNnblRHeFBCI4JXYoNEbhl6YuFmbpZEIv5mapdlI0IiTis7W0ICZyBlIsISMzcDM8ADI8EjNwgTMwIjI0ICdyNkIsISZsdWYOBSbhRWQiojIh94QiwiI8czM6ITNyIDNyEjM9ETOiojIklkIs4nIxYHOxAjMiojIyVmdiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRIwII');

// import { FileUploadModule } from 'primeng/primeng';

import { EventDataService } from './event-data.service';
import { DatetimePickerComponent } from './datetime-picker/datetime-picker.component';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { NgxBootstrapDatePickerConfigService } from 'assets/ngx-bootstrap/ngx-bootstrap-datepicker-config.service';
import { CreditCardModalComponent } from './credit-card-modal/credit-card-modal.component';
import { CurrencyPipe } from '@angular/common';
import { AddressDisplayComponent } from './address/address-display/address-display.component';
import { AddressInputComponent } from './address/address-input/address-input.component';
import { PhoneInputComponent } from './phone-input/phone-input.component';
import { WysiwygComponent } from './wysiwyg/wysiwyg.component';
import { FroalaEditorModule, FroalaViewModule } from 'angular-froala-wysiwyg';
import { PrintButtonComponent } from './print-button/print-button.component';
import { EditRegistrantModalComponent } from './edit-registrant-modal/edit-registrant-modal.component';
import { EditRegistrantPhotoModalComponent } from './edit-registrant-photo-modal/edit-registrant-photo-modal.component';
import { EditRegistrantSeatsComponent } from './edit-registrant-seats/edit-registrant-seats.component';
import { SelectedPrinterService } from './select-printer/selected-printer.service';
import { EditDemographicsComponent } from './edit-registrant-modal/edit-demographics/edit-demographics.component';
import { EditDemographicsRadioGridComponent } from './edit-registrant-modal/edit-demographics/edit-demographics-radio-grid/edit-demographics-radio-grid.component';
import { EditDemographicsDropdownComponent } from './edit-registrant-modal/edit-demographics/edit-demographics-dropdown/edit-demographics-dropdown.component';
import { EditDemographicCheckboxComponent } from './edit-registrant-modal/edit-demographics/edit-demographics-checkbox/edit-demographic-checkbox.component';
import { PdfmakeService } from './pdfmake.service';
import { PdfViewerComponent } from './pdf-viewer/pdf-viewer.component';
import { PdfEditorComponent } from './pdf-editor/pdf-editor.component';
import { SelectPrinterComponent } from './select-printer/select-printer.component';
import { NamedPrinterComponent } from './namedprinter/namedprinter.component';
import { PendingChangesGuard } from './pending-changes-guard';
import { ImageCropperModule } from 'ngx-image-cropper';
import { WebcamModule } from 'ngx-webcam';


@NgModule({
    imports: [
        ngCommon.CommonModule,
        FormsModule,
        ReactiveFormsModule,
        ModalModule.forRoot(),
        TooltipModule.forRoot(),
        PopoverModule.forRoot(),
        BsDropdownModule.forRoot(),
        TabsModule.forRoot(),
        TypeaheadModule.forRoot(),
        CollapseModule,
        UtilsModule,
        // AbpModule,
        CustomRegCommonModule,
        TableModule,
        PaginatorModule,
        FileUploadModule,
        FroalaEditorModule.forRoot(),
        FroalaViewModule.forRoot(),
        ImageCropperModule,
        WebcamModule,
        BsDatepickerModule,
    ],
    declarations: [
        TimeZoneComboComponent,
        CommonLookupModalComponent,
        EntityTypeHistoryModalComponent,
        EntityChangeDetailModalComponent,
        DateRangePickerInitialValueSetterDirective,
        DatePickerInitialValueSetterDirective,

        DatetimePickerComponent,
        CreditCardModalComponent,
        AddressDisplayComponent,
        AddressInputComponent,
        PhoneInputComponent,
        WysiwygComponent,
        PrintButtonComponent,
        SelectPrinterComponent,
        EditRegistrantModalComponent,
        EditRegistrantPhotoModalComponent,
        EditRegistrantSeatsComponent,
        EditDemographicsComponent,
        EditDemographicsRadioGridComponent,
        EditDemographicsDropdownComponent,
        EditDemographicCheckboxComponent,
        PdfViewerComponent,
        PdfEditorComponent,
        NamedPrinterComponent,
    ],
    exports: [
        TimeZoneComboComponent,
        CommonLookupModalComponent,
        EntityTypeHistoryModalComponent,
        EntityChangeDetailModalComponent,

        DatetimePickerComponent,
        CreditCardModalComponent,
        AddressDisplayComponent,
        AddressInputComponent,
        PhoneInputComponent,
        WysiwygComponent,
        PdfViewerComponent,
        PdfEditorComponent,
        FroalaViewModule,
        PrintButtonComponent,
        SelectPrinterComponent,
        EditRegistrantModalComponent,
        EditRegistrantPhotoModalComponent,
        EditRegistrantSeatsComponent,
        NamedPrinterComponent,
    ],
    providers: [
        DateTimeService,
        AppLocalizationService,
        AppNavigationService,
        PdfmakeService,
        PendingChangesGuard,
        { provide: BsDatepickerConfig, useFactory: NgxBootstrapDatePickerConfigService.getDatepickerConfig },
        { provide: BsDaterangepickerConfig, useFactory: NgxBootstrapDatePickerConfigService.getDaterangepickerConfig },
        { provide: BsLocaleService, useFactory: NgxBootstrapDatePickerConfigService.getDatepickerLocale },
    ]
})
export class AppCommonModule {
    static forRoot(): ModuleWithProviders<AppCommonModule> {
        return {
            ngModule: AppCommonModule,
            providers: [
                AppAuthService,
                AppRouteGuard,
                EventDataService,
                CurrencyPipe,
                SelectedPrinterService
            ]
        };
    }
}
