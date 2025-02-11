import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { ProgressbarModule } from 'ngx-bootstrap/progressbar';
import { TooltipModule } from 'ngx-bootstrap/tooltip';

// import { InputMaskModule } from "primeng/primeng";
// import { FileUploadModule as PrimeNgFileUploadModule } from "primeng/primeng";
import { FileUploadModule as PrimeNgFileUploadModule } from 'primeng/fileupload';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { ScrollToModule } from '@nicky-lenaers/ngx-scroll-to';

import { RenderFormComponent } from './render-form/render-form.component';
import { NavbarComponent } from './navbar/navbar.component';
import { ShoppingCartComponent } from './shopping-cart/shopping-cart.component';

import { FormFieldComponent } from './form-field/form-field.component';
import { HtmlContentComponent } from './form-field/html-content/html-content.component';
import { GuestComponent } from './form-field/guest/guest.component';
import { FileUploadComponent } from './form-field/file-upload/file-upload.component';

import { ProductsDropdownComponent } from './form-field/products/products-dropdown/products-dropdown.component';
import { ProductsRadioGridComponent } from './form-field/products/products-radio-grid/products-radio-grid.component';
import { ProductsCheckboxGridComponent } from './form-field/products/products-checkbox-grid/products-checkbox-grid.component';
import { ProductCheckboxComponent } from '@app/shared/formrenderer/form-field/products/products-checkbox-grid/product-checkbox/product-checkbox.component';

import { DemographicsRadioGridComponent } from '@app/shared/formrenderer/form-field/demographics/demographics-radio-grid/demographics-radio-grid.component';
import { DemographicsDropdownComponent } from '@app/shared/formrenderer/form-field/demographics/demographics-dropdown/demographics-dropdown.component';
import { DemographicsCheckboxGridComponent } from '@app/shared/formrenderer/form-field/demographics/demographics-checkbox-grid/demographics-checkbox-grid.component';
import { DemographicCheckboxComponent } from '@app/shared/formrenderer/form-field/demographics/demographics-checkbox-grid/demographics-checkbox/demographic-checkbox.component';

import { SummaryScreenComponent } from './summary-screen/summary-screen.component';
import { ShoppingCartMultiregComponent } from './shopping-cart-multireg/shopping-cart-multireg.component';
import { AlreadyRegisteredComponent } from './already-registered/already-registered.component';
import { FormRendererService } from '@app/shared/formrenderer/form-renderer.service';
import { InventoryService } from '@app/shared/formrenderer/inventory.service';
import { QueryParamsService } from '@app/shared/formrenderer/query-params.service';
import { TitleAndMetaService } from '@app/shared/formrenderer/title-and-meta.service';
import { ExhibitingCompanyService } from '@app/shared/formrenderer/exhibiting-company.service';
import { NavigationService } from '@app/shared/formrenderer/navigation.service';
import { ShoppingCartService } from '@app/shared/formrenderer/shopping-cart.service';
import { AnalyticsService } from '@app/shared/formrenderer/analytics.service';
import { AbandonmentsService } from '@app/shared/formrenderer/abandonments.service';
import { PromoCodeService } from '@app/shared/formrenderer/promo-code.service';
import { PromoCodeDataService } from '@app/shared/formrenderer/promo-code-data.service';
import { MemberNumberService } from '@app/shared/formrenderer/member-number.service';
import { MemberDataService } from '@app/shared/formrenderer/member-data-service';
import { UniqueEmailService } from '@app/shared/formrenderer/unique-email.service';
import { FieldVisibilityService } from '@app/shared/formrenderer/field-visibility-service';
import { TrackingService } from '@shared/common/tracking/tracking.service';
import { GleaninIntegrationService } from './gleanin-integration.service';
import { InputMaskModule } from 'primeng/inputmask';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,

        PopoverModule,
        TypeaheadModule,
        ProgressbarModule,
        TooltipModule.forRoot(),
        InputMaskModule,
        PrimeNgFileUploadModule,

        AppCommonModule,
        UtilsModule,
        ScrollToModule.forRoot(),
    ],
    exports: [RenderFormComponent],
    declarations: [
        RenderFormComponent,
        NavbarComponent,
        ShoppingCartComponent,

        FormFieldComponent,
        HtmlContentComponent,
        GuestComponent,
        FileUploadComponent,

        DemographicsRadioGridComponent,
        DemographicsDropdownComponent,
        DemographicsCheckboxGridComponent,
        DemographicCheckboxComponent,

        ProductsDropdownComponent,
        ProductsRadioGridComponent,
        ProductsCheckboxGridComponent,
        ProductCheckboxComponent,

        SummaryScreenComponent,
        ShoppingCartMultiregComponent,
        AlreadyRegisteredComponent,
    ],
    providers: [
        FormRendererService,
        InventoryService,
        QueryParamsService,
        TitleAndMetaService,
        ExhibitingCompanyService,
        NavigationService,
        ShoppingCartService,
        AnalyticsService,
        AbandonmentsService,
        PromoCodeService,
        PromoCodeDataService,
        MemberNumberService,
        MemberDataService,
        UniqueEmailService,
        FieldVisibilityService,
        GleaninIntegrationService,
        TrackingService,
    ],
})
export class FormRendererModule {}
