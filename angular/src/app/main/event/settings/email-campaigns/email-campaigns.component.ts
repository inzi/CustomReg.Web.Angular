import { Component, OnInit, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'app-email-campaigns',
    templateUrl: './email-campaigns.component.html',
    styleUrls: ['./email-campaigns.component.css'],
    animations: [appModuleAnimation()]
})
export class EmailCampaignsComponent extends AppComponentBase implements OnInit {

    constructor(
        injector: Injector
    ) {
        super(injector);
    }

    ngOnInit(): void {
        // Component initialization
    }

}
