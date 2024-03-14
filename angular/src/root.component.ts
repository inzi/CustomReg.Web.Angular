import { Component } from '@angular/core';
import { NgxSpinnerTextService } from '@app/shared/ngx-spinner-text.service';
import { Angulartics2Module } from 'angulartics2';
import { Angulartics2GoogleAnalytics, Angulartics2GoogleTagManager } from 'angulartics2';

@Component({
    selector: 'app-root',
      template: `
        <router-outlet></router-outlet>
        <ngx-spinner size="medium" bdColor="rgba(60, 60, 128, 0.4)">
        <img class="spinner-rotate spinner-img-size-200" src="/assets/common/images/cri-logo-spinner.png" alt="Custom Spinner" />
        </ngx-spinner>
    `,
    

})
export class RootComponent {
    ngxSpinnerText: NgxSpinnerTextService;

    constructor(
    	ngxSpinnerText: NgxSpinnerTextService,
        googleAnalytics: Angulartics2GoogleAnalytics,
        googleTagManager: Angulartics2GoogleTagManager
        ) {
        this.ngxSpinnerText = ngxSpinnerText;

		googleAnalytics.startTracking();
        googleTagManager.startTracking();
    }

    getSpinnerText(): string {
        return this.ngxSpinnerText.getText();
    }
}
