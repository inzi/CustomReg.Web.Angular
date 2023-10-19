// import { AbpModule } from '@abp/abp.module';

import { ModuleWithProviders, NgModule } from '@angular/core';
import { AppUrlService } from './nav/app-url.service';
import { AppUiCustomizationService } from './ui/app-ui-customization.service';
import { AppSessionService } from './session/app-session.service';
import { CookieConsentService } from './session/cookie-consent.service';

import { TrackingService } from '@shared/common/tracking/tracking.service';
import { SpreedlyExpressService } from '@shared/common/spreedly/spreedly-express-service';
import { CommonModule } from '@angular/common';


@NgModule({
    imports: [
        CommonModule,
        // AbpModule
    ]
})
export class CustomRegCommonModule {
    static forRoot(): ModuleWithProviders<CommonModule> {
        return {
            ngModule: CommonModule,
            providers: [
                AppUiCustomizationService,
                CookieConsentService,
                AppSessionService,
                AppUrlService,

                TrackingService,
                SpreedlyExpressService,

            ]
        };
    }
}
