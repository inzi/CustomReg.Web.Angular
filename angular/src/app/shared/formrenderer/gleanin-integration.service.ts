import { Injectable } from '@angular/core';
import { EventServiceProxy, PutFormCheckpointDto } from '@shared/service-proxies/service-proxies';

import { NavigationService } from './navigation.service';
import { ShoppingCartService } from '@app/shared/formrenderer/shopping-cart.service';
import { filter } from 'rxjs/operators';
import { FormRendererService } from '@app/shared/formrenderer/form-renderer.service';
import { AppSessionService } from '@shared/common/session/app-session.service';
import { Subscription } from 'rxjs';


// docs: https://app.webreg.me/integrations/inline_form_buttons?event_token=6f52d3d05ce3

@Injectable()
export class GleaninIntegrationService {

    constructor(
        private navigation: NavigationService,
        private shoppingCart: ShoppingCartService,
        private formRendererService: FormRendererService
    ) {
        this.formRendererService.renderedForm$.subscribe(form => {
            if (form.gleaninEventToken) {
                this.initialize(form.gleaninEventToken);
            }
        });
    }

    initialize(gleaninEventToken: string) {
        this.appendPart1(gleaninEventToken);

        this.navigation.done$.subscribe(done => {
            this.appendPart2(gleaninEventToken);
        });
    }

    private appendPart1(gleaninEventToken: string) { // eg 6f52d3d05ce3
        const script = document.createElement('script');
        script.innerHTML = `
        var webRegMeClientData = {
            firstNameId: "first-name",
            lastNameId: "last-name",
            emailAddressId: "email",
            companyNameId: "company-name",
            jobTitleId: "title",
          };
        `;
        document.body.appendChild(script);

        const script2 = document.createElement('script');
        script2.src = 'https://app.webreg.me/communities/' + gleaninEventToken + '/social_links_form.js';
        document.body.appendChild(script2);
    }

    private appendPart2(gleaninEventToken: string) { // eg 6f52d3d05ce3
        const script = document.createElement('script');
        script.innerHTML = `
        var webRegMeClientData = {
            emailAddress: "` + this.shoppingCart.registrants[0].registrant.emailAddress + `",
            badgeNumber: "` + this.shoppingCart.registrants[0].registrant.emailAddress + `",
            firstName: "` + this.shoppingCart.registrants[0].registrant.firstName + `",
            lastName: "` + this.shoppingCart.registrants[0].registrant.lastName + `",
            companyName: "` + this.shoppingCart.registrants[0].registrant.companyName + `",
            jobTitle: "` + this.shoppingCart.registrants[0].registrant.title + `"
          };
        `;
        document.body.appendChild(script);

        const script2 = document.createElement('script');
        script2.src = 'https://app.webreg.me/communities/' + gleaninEventToken + '/dashboard.js';
        document.body.appendChild(script2);
    }
}
