import { Injectable } from '@angular/core';
import { EventServiceProxy, PutFormCheckpointDto } from '@shared/service-proxies/service-proxies';

import { NavigationService } from './navigation.service';
import { ShoppingCartService } from '@app/shared/formrenderer/shopping-cart.service';
import { filter } from 'rxjs/operators';
import { FormRendererService } from '@app/shared/formrenderer/form-renderer.service';
import { AppSessionService } from '@shared/common/session/app-session.service';
import { Subscription } from 'rxjs';

// Provides set up of Analytic Trackers

// Other providers: https://angulartics.github.io/angulartics2/

@Injectable()
export class AbandonmentsService {

    eventId: number;
    formId: string;

    subs: Subscription[] = [];

    constructor(
        private navigation: NavigationService,
        private eventService: EventServiceProxy,
        private shoppingCart: ShoppingCartService,
        private formRendererService: FormRendererService,
        private appSession: AppSessionService
    ) {
        let isPublicForm = !this.appSession.user;
        if (isPublicForm) {
            this.formRendererService.renderedForm$.subscribe(form => this.initialize(form.eventId, form.formId));
        }
    }

    initialize(eventId: number, formId: string) {
        this.eventId = eventId;
        this.formId = formId;

        this.subs.forEach(sub => sub.unsubscribe());
        this.subs = [];

        this.subs.push(
            this.navigation.step$
                .pipe(filter(() => this.navigation.indexOfCurrentStep > 0))
                .subscribe(value => {
                    this.trackAbandonment();
                })
        );

        this.subs.push(
            this.navigation.summary$
                .subscribe(() => this.trackAbandonment())
        );
    }

    trackAbandonment(): any {
        let submissionDto = this.shoppingCart.getSubmissionDto();
        let strDto = JSON.stringify(submissionDto);
        this.eventService.putFormCheckpoint(this.formId, new PutFormCheckpointDto({
            formSubmission: strDto
        }))
            .subscribe(() => { }); // make hot
    }
}
