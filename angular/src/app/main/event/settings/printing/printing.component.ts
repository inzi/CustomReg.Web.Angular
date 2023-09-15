import { Component, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';


@Component({
    selector: 'app-printing',
    templateUrl: './printing.component.html',
    styleUrls: ['./printing.component.css'],
    animations: [appModuleAnimation()]
})
export class PrintingComponent extends AppComponentBase {

    constructor(
        injector: Injector,
    ) {
        super(injector);
    }
}
