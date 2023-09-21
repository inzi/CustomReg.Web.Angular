import * as ngCommon from '@angular/common';
import { NgModule, APP_INITIALIZER } from '@angular/core';

import { RegisterRoutingModule } from './register-routing.module';

import { RegisterComponent } from './register.component';
import { FormRendererModule } from '@app/shared/formrenderer';

@NgModule({
    imports: [
        ngCommon.CommonModule,

        RegisterRoutingModule,

        FormRendererModule
    ],
    declarations: [
        RegisterComponent
    ],
    providers: [
    ]
})
export class RegisterModule { }
