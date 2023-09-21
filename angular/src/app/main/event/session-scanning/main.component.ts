import { Component, OnInit, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { SessionScanningServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
  selector: 'app-session-scanning-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
  animations: [appModuleAnimation()]
})
export class SessionScanningMainComponent extends AppComponentBase {

  constructor(
    private _sessionService: SessionScanningServiceProxy,
    injector: Injector
  ) {
    super(injector);
  }


}
