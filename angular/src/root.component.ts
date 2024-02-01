import { Component } from '@angular/core';
import { NgxSpinnerTextService } from '@app/shared/ngx-spinner-text.service';
// import { Angulartics2Module } from 'angulartics2';
// import { Angulartics2GoogleAnalytics,Angulartics2GoogleTagManager } from 'angulartics2';

@Component({
    selector: 'app-root',
    template: `
        <router-outlet></router-outlet>
        <ngx-spinner type="ball-clip-rotate" size="medium" color="#5ba7ea">
            <p *ngIf="ngxSpinnerText">{{ getSpinnerText() }}</p>
        </ngx-spinner>
    `,
})
export class RootComponent {
    ngxSpinnerText: NgxSpinnerTextService;

    constructor(
    	ngxSpinnerText: NgxSpinnerTextService,
        // googleAnalytics: Angulartics2GoogleAnalytics,
        // googleTagManager: Angulartics2GoogleTagManager
        ) {
        this.ngxSpinnerText = ngxSpinnerText;
        
		// googleAnalytics.startTracking();
        // googleTagManager.startTracking();
    }

    getSpinnerText(): string {
        return this.ngxSpinnerText.getText();
    }
}
