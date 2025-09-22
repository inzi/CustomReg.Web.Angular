import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeneralSettingsComponent } from '@app/main/event/settings/general/general.component';
import { RouterModule } from '@angular/router';
import { PaymentComponent } from '@app/main/event/settings/payment/payment.component';
import { ProductsComponent } from '@app/main/event/settings/products/products.component';
import { InventoryComponent } from '@app/main/event/settings/inventory/inventory.component';
import { PromoCodesComponent } from '@app/main/event/settings/promo-codes/promo-codes.component';
import { MembershipComponent } from '@app/main/event/settings/membership/membership.component';
import { DemographicsComponent } from '@app/main/event/settings/demographics/demographics.component';
import { EmailsComponent } from '@app/main/event/settings/emails/emails.component';
import { PrintingComponent } from '@app/main/event/settings/printing/printing.component';
import { ProductSummaryComponent } from './emails/product-summary/product-summary.component';
import { IntegrationSettingsComponent } from '@app/main/event/settings/integration/integration.component';
import { EmailCampaignsComponent } from '@app/main/event/settings/email-campaigns/email-campaigns.component';

@NgModule({
  imports: [
      RouterModule.forChild([
          {
              path: '',
              children: [
                  { path: '', redirectTo: 'general', pathMatch: 'full' },
                  { path: 'general', component: GeneralSettingsComponent, data: { permission: 'Pages.Tenant.Event.Settings.General' } },
                  { path: 'payment', component: PaymentComponent, data: { permission: 'Pages.Tenant.Event.Settings.Payment' } },
                  { path: 'products', component: ProductsComponent, data: { permission: 'Pages.Tenant.Event.Settings.Products' } },
                  { path: 'inventory', component: InventoryComponent, data: { permission: 'Pages.Tenant.Event.Settings.Inventory' } },
                  { path: 'promo-codes', component: PromoCodesComponent, data: { permission: 'Pages.Tenant.Event.Settings.PromoCodes' } },
                  { path: 'membership', component: MembershipComponent, data: { permission: 'Pages.Tenant.Event.Settings.Membership' } },
                  { path: 'demographics', component: DemographicsComponent, data: { permission: 'Pages.Tenant.Event.Settings.Demographics' } },
                  {
                      path: 'forms',
                      loadChildren: () => import('./forms/form-builder.module').then(m => m.FormBuilderModule), //Lazy load
                      data: { preload: true, permission: 'Pages.Tenant.Event.Settings.FormManagement' }
                  },
                  { path: 'emails', component: EmailsComponent, data: { permission: 'Pages.Tenant.Event.Settings.Emails' } },
                  { path: 'product-summary', component: ProductSummaryComponent, data: { permission: 'Pages.Tenant.Event.Settings.Emails' } },
                  { path: 'printing', component: PrintingComponent, data: { permission: 'Pages.Tenant.Event.Settings.Printing' } },
                  { path: 'email-campaign', component: EmailCampaignsComponent, data: { permission: 'Pages.Tenant.Event.Settings.EmailCampaigns' } },
                  { path: 'integration', component: IntegrationSettingsComponent, data: { permission: 'Pages.Tenant.Event.Settings.General' } },
              ]
          }
      ])
  ],
  exports: [RouterModule]
})
export class SettingsRoutingModule { }
