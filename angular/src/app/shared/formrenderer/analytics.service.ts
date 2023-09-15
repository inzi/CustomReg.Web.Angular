import { Injectable } from '@angular/core';
import { FormAnalyticsSettings } from '@shared/service-proxies/service-proxies';

import { NavigationService } from './navigation.service';

import { TrackingService } from '@shared/common/tracking/tracking.service';
import { FormRendererService } from '@app/shared/formrenderer/form-renderer.service';
import { AppSessionService } from '@shared/common/session/app-session.service';
import { Subscription } from 'rxjs';

// Provides set up of Analytic Trackers

// Other providers: https://angulartics.github.io/angulartics2/

@Injectable()
export class AnalyticsService {

    subs: Subscription[] = [];

    constructor(
        private tracking: TrackingService,
        private navigation: NavigationService,
        private formRendererService: FormRendererService,
        private appSession: AppSessionService
    ) {
        let isPublicForm = !this.appSession.user;
        if (isPublicForm) {
            this.formRendererService.renderedForm$.subscribe(form => this.initialize(form.analyticsSettings));
        }
    }

    initialize(settings: FormAnalyticsSettings) {

        this.subs.forEach(sub => sub.unsubscribe());
        this.subs = [];

        if (settings && settings.googleAnalyticsTrackingId) {
            this.appendGaTrackingCode(settings.googleAnalyticsTrackingId);
        }
        if (settings && settings.googleTagManagerContainerId) {
            this.appendGoogleTagManagerCode(settings.googleTagManagerContainerId);
        }

        this.subs.push(
            this.navigation.step$.subscribe(step => {
                let stepNamePart = step.description.name ? '-' + step.description.name : '';
                let stepName = (this.navigation.indexOfCurrentStep + 1).toString() + stepNamePart;
                this.tracking.formNavigation(stepName);
            })
        );
    }


    private appendGaTrackingCode(trackingId: string) { // eg UA-117746950-1
        try {
            const script = document.createElement('script');
            script.innerHTML = `
        (function(i,s,o,g,r,a,m){i['GoogleAnalyticsObject']=r;i[r]=i[r]||function(){
        (i[r].q=i[r].q||[]).push(arguments)},i[r].l=1*new Date();a=s.createElement(o),
        m=s.getElementsByTagName(o)[0];a.async=1;a.src=g;m.parentNode.insertBefore(a,m)
        })(window,document,'script','https://www.google-analytics.com/analytics.js','ga');

        ga('create', '` + trackingId + `', 'auto');
      `;
            document.head.appendChild(script);
        } catch (ex) {
            console.error('Error appending google analytics');
            console.error(ex);
        }
    }

    private appendGoogleTagManagerCode(containerID: string) { // eg GTM-NXX87VQ
        try {
            const script = document.createElement('script');
            script.innerHTML = `
               (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
               new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
               j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
               'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
               })(window,document,'script','dataLayer','` + containerID + `');
           `;
            document.head.appendChild(script);

            const noscript = document.createElement('noscript');
            noscript.innerHTML = `
               <iframe src="https://www.googletagmanager.com/ns.html?id=` + containerID + `"
               height="0" width="0" style="display:none;visibility:hidden"></iframe>
           `;
            document.body.appendChild(noscript);
        } catch (ex) {
            console.error('Error appending google analytics');
            console.error(ex);
        }
    }

}
