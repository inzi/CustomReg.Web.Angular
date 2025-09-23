import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppLocalizationService } from '@app/shared/common/localization/app-localization.service';
import { AppNavigationService } from '@app/shared/layout/nav/app-navigation.service';
import { CustomRegCommonModule } from '@shared/common/common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { TabsModule } from 'ngx-bootstrap/tabs';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';

import { CollapseModule } from "ngx-bootstrap/collapse";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { PopoverModule } from "ngx-bootstrap/popover";
import { TypeaheadModule } from "ngx-bootstrap/typeahead";
import { ProgressBarModule } from 'primeng/progressbar';
import { InputMaskModule } from 'primeng/inputmask';
import { EditorModule } from 'primeng/editor';
import { TreeModule } from 'primeng/tree';
import { DragDropModule } from 'primeng/dragdrop';
import { TreeDragDropService } from 'primeng/api';
import { ContextMenuModule } from 'primeng/contextmenu';
import { FileUploadModule, FileUploadModule as PrimeNgFileUploadModule } from 'primeng/fileupload';
import {
    BsDatepickerModule,
    BsDatepickerConfig,
    BsDaterangepickerConfig,
    BsLocaleService,
} from 'ngx-bootstrap/datepicker';
import { PaginatorModule } from 'primeng/paginator';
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
import { NgxBootstrapDatePickerConfigService } from 'assets/ngx-bootstrap/ngx-bootstrap-datepicker-config.service';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { CountoModule } from 'angular2-counto';
import { AppBsModalModule } from '@shared/common/appBsModal/app-bs-modal.module';
import { SingleLineStringInputTypeComponent } from './input-types/single-line-string-input-type/single-line-string-input-type.component';
import { ComboboxInputTypeComponent } from './input-types/combobox-input-type/combobox-input-type.component';
import { CheckboxInputTypeComponent } from './input-types/checkbox-input-type/checkbox-input-type.component';
import { MultipleSelectComboboxInputTypeComponent } from './input-types/multiple-select-combobox-input-type/multiple-select-combobox-input-type.component';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { PasswordInputWithShowButtonComponent } from './password-input-with-show-button/password-input-with-show-button.component';
import { KeyValueListManagerComponent } from './key-value-list-manager/key-value-list-manager.component';

import * as wjcCore from '@grapecity/wijmo';
wjcCore.setLicenseKey('Adam.Nagle,919212422526378#B0t22U68WN0ZmZkdWVSljY8oWYRhmUWhldQVVeFBneGlGNsN4ZhdVdxJnTMFDawhHa4AVZZdWe73CO6QmSihzYFNEMPB5dhV6SGpkTGlXMIlUUSh6QHdlcz4Wa8MzTWZVWu3Cd9JUMDRVdPRHM5pnRNVkcHdFW0hENJNETw2WWHNzS5p6d6Nzc4ATYxtSerMUMWhzapRmaFR6U9E5TSNVNhVVVPZGc7RnWphGVHlHO7lHORpWSCZETiBjUqhmdLRFNSZ7dDdFM6wWZPx4cWljdBlHRYV6QoNWOQ54Mvh5TxNXeFpUcqlENPZVe7lmYYFEe9x4Sq9WcqlnWOZGWBhkb5Nle9pmbCBXRPd5LPVEN9tmQ036aCRUZaJ4aHRjYTNTRQpFR9h7UrIlNxJmRCVjY5sCbUVmWGJjZwIHRZFzchFkbXZlS6l5RzxGVZhXeQhWayFnb8MHTIpmI0IyUiwiIxQDO5YUQzUjI0ICSiwCNxQTO8ETN9kTM0IicfJye#4Xfd5nIJBjMSJiOiMkIsIibvl6cuVGd8VEIgQXZlh6U8VGbGBybtpWaXJiOi8kI1xSfiUTSOFlI0IyQiwiIu3Waz9WZ4hXRgAicldXZpZFdy3GclJFIv5mapdlI0IiTisHL3JyS7gDSiojIDJCLi86bpNnblRHeFBCI73mUpRHb55EIv5mapdlI0IiTisHL3JCNGZDRiojIDJCLi86bpNnblRHeFBCIQFETPBCIv5mapdlI0IiTisHL3JyMDBjQiojIDJCLiUmcvNEIv5mapdlI0IiTisHL3JSV8cTQiojIDJCLi86bpNnblRHeFBCI4JXYoNEbhl6YuFmbpZEIv5mapdlI0IiTis7W0ICZyBlIsISMzcDM8ADI8EjNwgTMwIjI0ICdyNkIsISZsdWYOBSbhRWQiojIh94QiwiI8czM6ITNyIDNyEjM9ETOiojIklkIs4nIxYHOxAjMiojIyVmdiwSZzxWYmpjIyNHZisnOiwmbBJye0ICRIwII');
import { EventDataService } from './event-data.service';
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
import { QRCodeScannerComponent } from './qrcode-scanner/qrcode-scanner.component';
import { PendingChangesGuard } from './pending-changes-guard';
import { ImageCropperModule } from 'ngx-image-cropper';
import { WebcamModule } from 'ngx-webcam';



@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        ModalModule.forRoot(),
        UtilsModule,
        CustomRegCommonModule,
        TableModule,
        PaginatorModule,
        TabsModule.forRoot(),
        BsDropdownModule.forRoot(),
        BsDatepickerModule.forRoot(),
        PerfectScrollbarModule,
        CountoModule,
        AppBsModalModule,
        AutoCompleteModule,
        
        FileUploadModule,
        FroalaEditorModule.forRoot(),
        FroalaViewModule.forRoot(),
        ImageCropperModule,
        WebcamModule,
        BsDatepickerModule,
        TooltipModule,
        CollapseModule,
        TypeaheadModule
    ],
    declarations: [
        TimeZoneComboComponent,
        CommonLookupModalComponent,
        EntityTypeHistoryModalComponent,
        EntityChangeDetailModalComponent,
        DateRangePickerInitialValueSetterDirective,
        DatePickerInitialValueSetterDirective,
        SingleLineStringInputTypeComponent,
        ComboboxInputTypeComponent,
        CheckboxInputTypeComponent,
        MultipleSelectComboboxInputTypeComponent,
        PasswordInputWithShowButtonComponent,
        KeyValueListManagerComponent,
        
        // DatetimePickerComponent,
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
        QRCodeScannerComponent,        
    ],
    exports: [
        TimeZoneComboComponent,
        CommonLookupModalComponent,
        EntityTypeHistoryModalComponent,
        EntityChangeDetailModalComponent,
        DateRangePickerInitialValueSetterDirective,
        DatePickerInitialValueSetterDirective,
        PasswordInputWithShowButtonComponent,
        KeyValueListManagerComponent,
        
        // DatetimePickerComponent,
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
        QRCodeScannerComponent,
    ],
    providers: [
        DateTimeService,
        AppLocalizationService,
        AppNavigationService,
        { provide: BsDatepickerConfig, useFactory: NgxBootstrapDatePickerConfigService.getDatepickerConfig },
        { provide: BsDaterangepickerConfig, useFactory: NgxBootstrapDatePickerConfigService.getDaterangepickerConfig },
        { provide: BsLocaleService, useFactory: NgxBootstrapDatePickerConfigService.getDatepickerLocale },
        PdfmakeService,
        PendingChangesGuard,        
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
