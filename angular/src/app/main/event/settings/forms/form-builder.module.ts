import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { CollapseModule } from "ngx-bootstrap/collapse";
import { ButtonsModule } from "ngx-bootstrap/buttons";
import { BsDatepickerModule } from "ngx-bootstrap/datepicker";
import { ModalModule } from "ngx-bootstrap/modal";
import { TabsModule } from "ngx-bootstrap/tabs";
import { TooltipModule } from "ngx-bootstrap/tooltip";
import { BsDropdownModule } from "ngx-bootstrap/dropdown";
import { DragulaModule } from 'ng2-dragula';
import { ClipboardModule } from 'ngx-clipboard';
import { ColorPickerModule } from 'primeng/colorpicker';
import { SubheaderModule } from '@app/shared/common/sub-header/subheader.module';
import { EditorModule } from 'primeng/editor';

import { FormBuilderService } from './form-builder/formbuilder.service';
import { SelectedFieldService } from './form-builder/selected-field.service';

import { FormBuilderRoutingModule } from './form-builder-routing.module';

import { FormRendererModule } from '@app/shared/formrenderer/formrenderer.module';

import { FormManagerComponent } from './form-manager.component';
import { FormDesignerComponent } from './form-designer/form-designer.component';
import { FormBuilderComponent } from './form-builder/form-builder.component';
import { FormPreviewComponent } from './form-preview/form-preview.component';
import { AnalyticsComponent } from './analytics/analytics.component';
import { FormPaymentSettingsComponent } from './form-payment-settings/form-payment-settings.component';
import { FormSocialSettingsComponent } from './form-social-settings/form-social-settings.component';

import { RegistrationStepComponent } from './form-builder/registration-step/registration-step.component';
import { RegistrationStepListComponent } from './form-builder/registration-step-list/registration-step-list.component';

import { RegSettingsComponent } from './form-builder/reg-settings/reg-settings.component';
import { RegPackageGroupSettingsComponent } from './form-builder/reg-package-group-settings/reg-package-group-settings.component';
import { RegSelectionGroupSettingsComponent } from './form-builder/reg-selection-group-settings/reg-selection-group-settings.component';
import { RegValidationsComponent } from './form-builder/reg-validations/reg-validations.component';
import { RegVisibilityComponent } from './form-builder/reg-visibility/reg-visibility.component';
import { FieldStateRuleComponent } from './form-builder/reg-visibility/field-state-rule/field-state-rule.component';

import { RegistrationToolboxComponent } from './form-builder/registration-toolbox/registration-toolbox.component';
import { ToolComponent } from './form-builder/tool/tool.component';
import { MultiToolTypeComponent } from './form-builder/reg-settings/multi-tool-type/multi-tool-type.component';


@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        ModalModule,
        TabsModule,
        TooltipModule,
        BsDatepickerModule,
        ButtonsModule,
        CollapseModule,
        BsDropdownModule,
        AppCommonModule,
        UtilsModule,

        DragulaModule.forRoot(),
        ClipboardModule,
        ColorPickerModule,
        SubheaderModule,

        FormBuilderRoutingModule,

        FormRendererModule,
        EditorModule,
    ],
    declarations: [
        FormManagerComponent,
        FormDesignerComponent,
        FormBuilderComponent,
        FormPreviewComponent,
        AnalyticsComponent,
        FormPaymentSettingsComponent,
        FormSocialSettingsComponent,

        RegistrationStepComponent,
        RegistrationStepListComponent,

        RegSettingsComponent,
        RegPackageGroupSettingsComponent,
        RegSelectionGroupSettingsComponent,
        RegValidationsComponent,
        RegVisibilityComponent,
        FieldStateRuleComponent,

        RegistrationToolboxComponent,
        ToolComponent,
        MultiToolTypeComponent,
    ],
    providers: [FormBuilderService, SelectedFieldService]
})
export class FormBuilderModule { }
