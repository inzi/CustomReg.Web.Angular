import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { AppUrlService } from './nav/app-url.service';
import { AppUiCustomizationService } from './ui/app-ui-customization.service';
import { AppSessionService } from './session/app-session.service';
import { CookieConsentService } from './session/cookie-consent.service';

import { TrackingService } from '@shared/common/tracking/tracking.service';
import { SpreedlyExpressService } from '@shared/common/spreedly/spreedly-express-service';
import { UtilsModule } from '@shared/utils/utils.module';
import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@NgModule({
    imports: [CommonModule],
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
            DateTimeService,
            UtilsModule,
            TrackingService,
			SpreedlyExpressService,
            ],
        };
    }
}
