import { Component } from '@angular/core';
import { NgxSpinnerTextService } from '@app/shared/ngx-spinner-text.service';
import { Angulartics2Module } from 'angulartics2';
import { Angulartics2GoogleAnalytics, Angulartics2GoogleTagManager } from 'angulartics2';

@Component({
    selector: 'app-root',
    template: `
        <router-outlet></router-outlet>
        <ngx-spinner bdColor = "rgba(0, 0, 0, 0.8)" size = "large" color = "#fff" type = "ball-clip-rotate-multiple" [fullScreen] = "true">
            <p style="color: white" *ngIf="ngxSpinnerText">{{ getSpinnerText() }}</p>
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
