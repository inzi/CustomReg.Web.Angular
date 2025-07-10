import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PaymentComponent } from './payment.component';
import { PaymentMainComponent } from './main/main.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                component: PaymentComponent,
                children: [
                    {
                        path: '',
                        component: PaymentMainComponent,
                    },
                ],
            },
        ]),
    ],
    exports: [RouterModule],
})
export class PaymentRoutingModule {}
