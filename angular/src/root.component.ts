import { Component } from '@angular/core';
import { Angulartics2GoogleAnalytics } from 'angulartics2/ga';
import { Angulartics2GoogleTagManager } from 'angulartics2/gtm';


@Component({
    selector: 'app-root',
    template:  `<router-outlet></router-outlet>`
})
export class RootComponent {

    // initializes the service and starts event subscriptions
    constructor(
        googleAnalytics: Angulartics2GoogleAnalytics,
        googleTagManager: Angulartics2GoogleTagManager,
    ) {
        googleAnalytics.startTracking();
        googleTagManager.startTracking();
    }

}
