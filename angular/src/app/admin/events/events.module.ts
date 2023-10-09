import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { CopyEventComponent } from './copy-event/copy-event.component';
import { EventsRoutingModule } from './events-routing.module';

@NgModule({
    declarations: [CopyEventComponent],
    imports: [AppSharedModule, AdminSharedModule, EventsRoutingModule],
})
export class EventsModule {}
