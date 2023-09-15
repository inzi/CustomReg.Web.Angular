import { Injectable } from '@angular/core';

import { Angulartics2 } from 'angulartics2';


@Injectable()
export class TrackingService {

    constructor(
        private angulartics2: Angulartics2
    ) { }

    track(category: string, action: string, label: string = null, gtmCustom?: {}) {
        category = 'customreg-' + category;
        this.angulartics2.eventTrack.next({
            action: action,
            properties: label ?
                { category: category, label: label, gtmCustom: gtmCustom } :
                { category: category, gtmCustom: gtmCustom },
        });
    }

    //Form convenience methods

    formNavigation(stepName: string) {
        this.track('steps', 'navigate', stepName);
    }

    formNavigationMethod(method: string) {
        this.track('steps', 'navigationMethod', method);
    }

}
