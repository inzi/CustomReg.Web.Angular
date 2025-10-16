import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CollapseModule } from "ngx-bootstrap/collapse";
import { ButtonsModule } from "ngx-bootstrap/buttons";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { TabsModule } from "ngx-bootstrap/tabs";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { PopoverModule } from "ngx-bootstrap/popover";
import { TypeaheadModule } from "ngx-bootstrap/typeahead";

import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { TableModule } from 'primeng/table';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';

import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { WjGridFilterModule } from '@grapecity/wijmo.angular2.grid.filter';
import { WjGridSheetModule } from '@grapecity/wijmo.angular2.grid.sheet';

import { AngJsoneditorModule } from '@maaxgr/ang-jsoneditor'

import { SettingsRoutingModule } from '@app/main/event/settings/settings-routing.module';

import { GeneralSettingsComponent } from '@app/main/event/settings/general/general.component';
import { PaymentComponent } from '@app/main/event/settings/payment/payment.component';
import { ProductsComponent } from '@app/main/event/settings/products/products.component';
import { InventoryComponent } from '@app/main/event/settings/inventory/inventory.component';
import { PromoCodesComponent } from '@app/main/event/settings/promo-codes/promo-codes.component';
import { MembershipComponent } from '@app/main/event/settings/membership/membership.component';
import { EditMemberModalComponent } from './membership/edit-member-modal/edit-member-modal.component';
import { MembershipFormComponent } from './membership/membership-form/membership-form.component';
import { DemographicsComponent } from '@app/main/event/settings/demographics/demographics.component';
import { EmailsComponent } from '@app/main/event/settings/emails/emails.component';
// import { FileUploadModule } from 'primeng/primeng';
// import { TagInputModule } from 'ngx-chips';
import { PrintingComponent } from '@app/main/event/settings/printing/printing.component';
import { BulkPrintModalComponent } from '@app/main/event/settings/printing/bulk-print-modal/bulk-print-modal.component';
import { ExhibitorPortalSettingsComponent } from './general/exhibitor-portal-settings/exhibitor-portal-settings.component';
import { AttendeePortalSettingsComponent } from './general/attendee-portal-settings/attendee-portal-settings.component';
import { TicketsComponent } from './printing/tickets/tickets.component';
import { AssignTicketsComponent } from './printing/tickets/assign-tickets/assign-tickets.component';
import { DesignTicketsComponent } from './printing/tickets/design-tickets/design-tickets.component';
import { VariablesComponent } from './printing/tickets/variables/variables.component';
import { VariableRuleComponent } from './printing/tickets/variables/variable-rule/variable-rule.component';
import { PricingPeriodsModalComponent } from './products/pricing-periods-modal/pricing-periods-modal.component';
import { EditPromoCodeModalComponent } from './promo-codes/edit-promo-code-modal/edit-promo-code-modal.component';
import { BarcodeSettingsComponent } from './printing/tickets/barcode-settings/barcode-settings.component';
import { ExampleBarcodeComponent } from './printing/tickets/barcode-settings/example-barcode/example-barcode.component';
import { ProductSummaryComponent } from './emails/product-summary/product-summary.component';
import { IntegrationSettingsComponent } from '@app/main/event/settings/integration/integration.component';
import { EmailCampaignComponent } from '@app/main/event/settings/email-campaigns/email-campaigns.component';
import { RecipientFilterModalComponent } from '@app/main/event/texting/recipient-filter-modal/recipient-filter-modal.component';
import { RecipientFilterSharedModule } from '@app/main/event/texting/shared/recipient-filter-shared.module';
import { ResetAbandonmentModalComponent } from './general/reset-abandonment-modal.component';
import { FileUploadModule } from 'primeng/fileupload';
import { EditorModule } from 'primeng/editor';
import { ChipsModule } from 'primeng/chips';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ColorPickerModule } from 'primeng/colorpicker';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';
import { OnsitePortalSettingsComponent } from './general/onsite-portal-settings/onsite-portal-settings.component';
import { PaymentPortalSettingsComponent } from './general/payment-portal-settings/payment-portal-settings.component';
import { WalletSettingsComponent } from './general/wallet-settings/wallet-settings.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ModalModule,
        TooltipModule,
        TabsModule,
        BsDropdownModule,
        TypeaheadModule,
        CollapseModule,
        PopoverModule,
        ButtonsModule,
        BsDatepickerModule,
        AppCommonModule,
        UtilsModule,
        TableModule,
        SubheaderModule,
        WjGridModule,
        WjGridFilterModule,
        WjGridSheetModule,
        FileUploadModule,
        SettingsRoutingModule,
        EditorModule,
        AngJsoneditorModule,
        ChipsModule,
        AutoCompleteModule,
        ColorPickerModule,
        ServiceProxyModule,
        RecipientFilterSharedModule
    ],
    declarations: [
        GeneralSettingsComponent,
        PaymentComponent,
        ProductsComponent,
        InventoryComponent,
        PromoCodesComponent,
        MembershipComponent,
        EditMemberModalComponent,
        MembershipFormComponent,
        DemographicsComponent,
        EmailsComponent,
        PrintingComponent,
        BulkPrintModalComponent,
        ExhibitorPortalSettingsComponent,
        AttendeePortalSettingsComponent,
        TicketsComponent,
        AssignTicketsComponent,
        DesignTicketsComponent,
        VariablesComponent,
        VariableRuleComponent,
        PricingPeriodsModalComponent,
        EditPromoCodeModalComponent,
        BarcodeSettingsComponent,
        ExampleBarcodeComponent,
        ProductSummaryComponent,
        IntegrationSettingsComponent,
        EmailCampaignComponent,
        RecipientFilterModalComponent,
        ResetAbandonmentModalComponent,
        OnsitePortalSettingsComponent,
        PaymentPortalSettingsComponent,
        WalletSettingsComponent,
    ]
})
export class SettingsModule { }
