import { Injectable } from '@angular/core';
import { ReplaySubject, Subject } from 'rxjs';

import { RenderedForm } from './rendered-form';

import { PermissionCheckerService } from '@abp/auth/permission-checker.service';

import * as _ from 'lodash';
import { ScrollToService, ScrollToConfigOptions } from '@nicky-lenaers/ngx-scroll-to';
import { RenderedStep } from '@app/shared/formrenderer/controls/rendered-step';
import { FormRendererService } from '@app/shared/formrenderer/form-renderer.service';

@Injectable()
export class NavigationService {

    allSteps: RenderedStep[] = [];
    currentStep: RenderedStep;

    // Navigation fields
    // (This should really be done with routing or some other way)
    onSummary = false;

    doneSub = new Subject<boolean>();
    done$ = this.doneSub.asObservable();

    private stepNav: ReplaySubject<RenderedStep> = new ReplaySubject<RenderedStep>();
    step$ = this.stepNav.asObservable();

    summary$ = new Subject();

    initialize(form: RenderedForm) {
        this.allSteps = form.steps;
        if (this.allSteps.length) {
            this.currentStep = this.allSteps[0];
            this.stepNav.next(this.currentStep);
        } else {
            throw new Error('NavigationService init - Steps cannot be empty');
        }
    }

    reset() {
        this.onSummary = false;
        this.doneSub.next(false);
        this.navigateToFirstStep();
    }

    //convenience methods
    get indexOfCurrentStep() { return this.allSteps.indexOf(this.currentStep); }
    get isFirstStep(): boolean { return this.indexOfCurrentStep === 0; }
    get isLastStep(): boolean { return this.indexOfCurrentStep === this.allSteps.length - 1; }

    // Service message commands
    navigateToStep(step: RenderedStep) {
        if (!this.canNavigateToStep(step)) {
            return false;
        }

        this.currentStep = step;

        this.stepNav.next(step);
    }

    constructor(
        private formRendererService: FormRendererService,
        private permission: PermissionCheckerService,
        private _scrollToService: ScrollToService
    ) {
        this.formRendererService.renderedForm$.subscribe(form => this.initialize(form));
    }

    navigateToPreviousStep() {
        let nextStep = this.allSteps[this.indexOfCurrentStep - 1];
        this.navigateToStep(nextStep);
        this.scrollToTop();
    }

    navigateToNextStep() {
        let nextStep = this.allSteps[this.indexOfCurrentStep + 1];
        this.navigateToStep(nextStep);
        this.scrollToTop();
    }

    navigateToFirstStep() {
        this.navigateToStep(this.allSteps[0]);
        this.scrollToTop();
    }

    public scrollToTop() {
        const config: ScrollToConfigOptions = {
          target: 'steps',
          easing: 'easeOutQuart'
        };
        this._scrollToService.scrollTo(config);
      }

    //validation

    get canNavigateToNextStep(): boolean {
        let nextStep = this.allSteps[this.indexOfCurrentStep + 1];
        return this.canNavigateToStep(nextStep);
    }

    canNavigateToStep(targetStep: RenderedStep): boolean {

        if (this.allSteps && this.currentStep && targetStep) {
            let indexOfTargetStep = this.allSteps.indexOf(targetStep);

            //can always go backwards
            if (indexOfTargetStep <= this.indexOfCurrentStep) {
                return true;
            }

            //can advance one step if current is valid
            if (this.currentStep &&
                (this.currentStep.disabled || //if all fields are disabled, this step can be considered valid
                (this.currentStep.valid &&
                indexOfTargetStep === this.indexOfCurrentStep + 1))) {
                return true;
            }

            //ignore validation if in preview / backend
            let isFormPreviewOnBackend = this.permission.isGranted('Pages.Tenant.Event.Settings.FormManagement.Build') || this.permission.isGranted('Pages.Tenant.Event.Settings.FormManagement.Design');
            if (isFormPreviewOnBackend) {
                return true;
            }
        }

        if (this.isLastStep && !targetStep) { //if last step and target is summary step
            //can advance to summary step if current is valid
            if (this.currentStep &&
                (this.currentStep.disabled || //if all fields are disabled, this step can be considered valid
                (this.currentStep.valid))) {
                return true;
            }
        }

        return false;
    }

    done() {
        this.doneSub.next(true);
    }

}
