import { Component } from '@angular/core';
import { Angulartics2AppInsights } from 'angulartics2/appinsights';
import { Angulartics2GoogleAnalytics } from 'angulartics2/ga';
import { Angulartics2GoogleTagManager } from 'angulartics2/gtm';


@Component({
    selector: 'app-root',
    template:  `<router-outlet></router-outlet>`
})
export class RootComponent {

    // initializes the service and starts event subscriptions
    constructor(
        appInsights: Angulartics2AppInsights, //docs: https://github.com/angulartics/angulartics2/tree/next#installation
        googleAnalytics: Angulartics2GoogleAnalytics,
        googleTagManager: Angulartics2GoogleTagManager,
    ) {
        appInsights.startTracking();
        googleAnalytics.startTracking();
        googleTagManager.startTracking();
    }

}
