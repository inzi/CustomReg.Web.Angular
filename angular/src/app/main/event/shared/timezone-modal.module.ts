import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalModule } from 'ngx-bootstrap/modal';
import { UtilsModule } from '@shared/utils/utils.module';
import { TimezoneModalComponent } from './timezone-modal/timezone-modal.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        ModalModule.forRoot(),
        UtilsModule,
    ],
    declarations: [
        TimezoneModalComponent,
    ],
    entryComponents: [
        TimezoneModalComponent,
    ],
    exports: [
        TimezoneModalComponent,
    ],
})
export class TimezoneModalModule {}

