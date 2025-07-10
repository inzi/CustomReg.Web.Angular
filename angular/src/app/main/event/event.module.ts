import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ProgressbarModule } from "ngx-bootstrap/progressbar";
import { CollapseModule } from "ngx-bootstrap/collapse";
import { ButtonsModule } from "ngx-bootstrap/buttons";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { TabsModule } from "ngx-bootstrap/tabs";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { PopoverModule } from "ngx-bootstrap/popover";
import { AppCommonModule } from "@app/shared/common/app-common.module";
import { UtilsModule } from "@shared/utils/utils.module";
import { CountoModule } from "angular2-counto";
import { NgxChartsModule } from "@swimlane/ngx-charts";
import { TableModule } from "primeng/table";
import { ProgressBarModule } from 'primeng/progressbar';
import { InputMaskModule } from 'primeng/inputmask';
import { EditorModule } from 'primeng/editor';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { PaginatorModule } from 'primeng/paginator';
import { TreeModule } from 'primeng/tree';
import { DragDropModule } from 'primeng/dragdrop';
import { TreeDragDropService } from 'primeng/api';
import { ContextMenuModule } from 'primeng/contextmenu';
import { FileUploadModule } from 'primeng/fileupload';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';


import { WjCoreModule } from "@grapecity/wijmo.angular2.core";
import { WjGridModule } from "@grapecity/wijmo.angular2.grid";
import { WjGridFilterModule } from "@grapecity/wijmo.angular2.grid.filter";

import { EventRoutingModule } from "@app/main/event/event-routing.module";
import { EmailsModule } from "@app/shared/emails/emails.module";

import { EventDashboardComponent } from "./event-dashboard/event-dashboard.component";
import { TopRegistrationsComponent } from "@app/main/event/event-dashboard/top-registrations-component/top-registrations.component";
import { TopPromoCodesComponent } from "@app/main/event/event-dashboard/top-promo-codes-component/top-promo-codes.component";
import { HighLevelComponent } from "@app/main/event/event-dashboard/high-level/high-level.component";
import { RegistrantStatusLabelComponent } from "@app/main/event/attendees/registrant-status-label/registrant-status-label.component";
import { AttendeesComponent } from "@app/main/event/attendees/attendees.component";
import { RegistrantDetailsComponent } from "@app/main/event/attendees/registrant-details-component/registrant-details.component";
import { ManagePaymentsComponent } from "@app/main/event/attendees/manage-payments/manage-payments.component";
import { ManageProductsComponent } from "@app/main/event/attendees/manage-products/manage-products.component";
import { AddProductsModalComponent } from "@app/main/event/attendees/manage-products/add-products-modal/add-products-modal.component";
import { EditProductModalComponent } from "@app/main/event/attendees/manage-products/edit-product-modal/edit-product-modal.component";
import { AddRegistrantModalComponent } from "@app/main/event/attendees/add-registrant-modal/add-registrant-modal.component";
import { AttendeeGroupsComponent } from "./attendees/attendee-groups/attendee-groups.component";
import { AttendeeGroupFormComponent } from "./attendees/attendee-groups/attendee-group-form/attendee-group-form.component";
import { ExhibitorModule } from "exhibitor/exhibitor.module";
import { ExhibitorsComponent } from "@app/main/event/exhibitors/exhibitors.component";
import { ExhibitingCompaniesComponent } from "@app/main/event/exhibitors/exhibiting-companies/exhibiting-companies.component";
import { FormRendererModule } from "@app/shared/formrenderer";
import { GroupDetailsComponent } from "./attendees/group-details/group-details.component";
import { AddOrEditPaymentModalComponent } from "./attendees/manage-payments/add-or-edit-payment-modal/add-or-edit-payment-modal.component";
import { FormsSummaryComponent } from "./event-dashboard/forms-summary/forms-summary.component";
import { ExhibitingCompaniesBulkEditComponent } from "./exhibitors/exhibiting-companies/exhibiting-companies-bulk-edit/exhibiting-companies-bulk-edit.component";
import { RechargePaymentModalComponent } from "./attendees/manage-payments/recharge-payment-modal/recharge-payment-modal.component";
import { RegistrantTypesComponent } from "./event-dashboard/registrant-types/registrant-types.component";
import { VerifiedsByTypeComponent } from "./event-dashboard/verifieds-by-type/verifieds-by-type.component";
import { EventOnboardingComponent } from "./event-dashboard/event-onboarding/event-onboarding.component";
import { RegistrationTrendComponent } from "./event-dashboard/registration-trend/registration-trend.component";
import { MarketingComponent } from "./marketing/marketing.component";
import { SendEmailModalComponent } from '@app/main/event/attendees/send-email-modal/send-email-modal.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ModalModule,
        TooltipModule,
        TabsModule,
        TooltipModule,
        ProgressbarModule,
        BsDropdownModule.forRoot(),
        ButtonsModule.forRoot(),
        CollapseModule.forRoot(),
        PopoverModule.forRoot(),
        BsDatepickerModule.forRoot(),
        AppCommonModule,
        UtilsModule,
        CountoModule,
        NgxChartsModule,
        TableModule,
        MultiSelectModule,
        FileUploadModule,
        SubheaderModule,
        WjCoreModule,
        WjGridModule,
        WjGridFilterModule,
        EventRoutingModule,
        EmailsModule,
        ExhibitorModule,
        FormRendererModule,
    ],
    declarations: [
        EventDashboardComponent,
        TopRegistrationsComponent,
        TopPromoCodesComponent,
        HighLevelComponent,
        RegistrantStatusLabelComponent,
        AttendeesComponent,
        RegistrantDetailsComponent,
        ManagePaymentsComponent,
        ManageProductsComponent,
        AddProductsModalComponent,
        EditProductModalComponent,
        AddRegistrantModalComponent,
        AttendeeGroupsComponent,
        AttendeeGroupFormComponent,
        ExhibitorsComponent,
        ExhibitingCompaniesComponent,
        GroupDetailsComponent,
        AddOrEditPaymentModalComponent,
        FormsSummaryComponent,
        ExhibitingCompaniesBulkEditComponent,
        RechargePaymentModalComponent,
        RegistrantTypesComponent,
        VerifiedsByTypeComponent,
        EventOnboardingComponent,
        RegistrationTrendComponent,
        MarketingComponent,
        SendEmailModalComponent
    ],
})
export class EventModule {}
