import { Component, OnInit, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'app-sms-activity-report',
    templateUrl: './sms-activity-report.component.html',
    styleUrls: ['./sms-activity-report.component.css'],
    animations: [appModuleAnimation()]
})
export class SmsActivityReportComponent extends AppComponentBase implements OnInit {

    loading = false;

    constructor(
        injector: Injector
    ) {
        super(injector);
    }

    ngOnInit() {
        // Placeholder - to be implemented
    }

}
