import { Component, Injector, OnChanges, Input, ChangeDetectionStrategy } from '@angular/core';

import { NavigationService } from '../navigation.service';

import { AppComponentBase } from '@shared/common/app-component-base';
import { RenderedStep } from '@app/shared/formrenderer/controls/rendered-step';


@Component({
    selector: 'form-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.less'],
    changeDetection: ChangeDetectionStrategy.Default
})
export class NavbarComponent extends AppComponentBase implements OnChanges {

    @Input() steps: RenderedStep[];

    get activeStep(): RenderedStep { return this.navigation.currentStep; }
    get activeStepIndex(): number { return this.navigation.indexOfCurrentStep; }

    flexFix = {};

    constructor(
        injector: Injector,
        private navigation: NavigationService
    ) {
        super(injector);
    }

    ngOnChanges() {
        if (this.steps && this.steps.length) {
            this.flexFix = {
                'flex-basis.%': Math.floor(100 / this.steps.length).toString()
            };
        } else {
            this.flexFix = {};
        }
    }

    canNavigateToStep(step: RenderedStep): boolean {
        return this.navigation.canNavigateToStep(step);
    }

    navigateToStep(step: RenderedStep): void {
        this.navigation.navigateToStep(step);
        this.tracking.formNavigationMethod('navbar');
    }

}
