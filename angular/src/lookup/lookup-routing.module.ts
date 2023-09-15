import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

import { LookupComponent } from './lookup.component';
import { LookupByPromoCodeComponent } from './lookup-by-promo-code/lookup-by-promo-code.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                component: LookupComponent,
                children: [
                    {
                        path: 'event/:eventId/promo-code/:code', component: LookupByPromoCodeComponent
                    }
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class LookupRoutingModule { }
