import { Component, AfterViewInit, Injector, ViewChild } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';

import { EventServiceProxy, DemographicItemListDto, DemographicItemOptionListDto, EventInputListDtoOfDemographicItemEditDto } from '@shared/service-proxies/service-proxies';

import { DateTime } from 'luxon';
import * as _ from 'lodash';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'app-demographics',
    templateUrl: './demographics.component.html',
    styleUrls: ['./demographics.component.css'],
    animations: [appModuleAnimation()]
})
export class DemographicsComponent extends AppComponentBase implements AfterViewInit {

    constructor(
        private _eventService: EventServiceProxy,
        injector: Injector
    ) {
        super(injector);
    }

    editEnabled = false;
    loadingDemographics = true;

    demographicQuestions: DemographicItemListDto[];

    @ViewChild('demographicsForm') demographicsForm: NgForm;

    ngAfterViewInit() {
        this.getDemographics();
    }

    getDemographics() {
        this.loadingDemographics = true;
        this._eventService.getDemographics(this.event.id, undefined)
            .pipe(finalize(() => this.loadingDemographics = false))
            .subscribe((result) => {
                this.demographicQuestions = result.items;
                // Add unique IDs to existing options for form tracking
                this.demographicQuestions.forEach(question => {
                    question.options.forEach(option => {
                        if (!(option as any).uniqueId) {
                            (option as any).uniqueId = this.generateUniqueId();
                        }
                    });
                });
            });

        //reset ui
        this.editEnabled = false;
    }

    saveChanges() {
        this.loadingDemographics = true;
        this._eventService.putDemographics(new EventInputListDtoOfDemographicItemEditDto({
            eventId: this.event.id,
            items: this.demographicQuestions
        }))
            .pipe(finalize(() => this.loadingDemographics = false))
            .subscribe((result) => {
                this.notify.success(this.l('SuccessfullySaved'));
                this.eventDataService.refresh();
                this.getDemographics();
            });
    }

    cancelEdit() {
        let action = () => {
            this.editEnabled = false;
            this.getDemographics();
        };

        if (this.demographicsForm.touched) {
            this.message.confirm('','',
                (result) => {
                    if (result) {
                        action();
                    }
                });
        } else {
            action();
        }
    }

    hasOtherOption(demographicQuestion): boolean {
        return demographicQuestion.options.some(op => op.isOther);
    }

    moveUp(demographicQuestion, option): void {
        let currentIndex = demographicQuestion.options.indexOf(option);
        demographicQuestion.options.splice(currentIndex, 1);
        demographicQuestion.options.splice(currentIndex - 1, 0, option);
        this.demographicsForm.form.markAsTouched();
    }

    moveDown(demographicQuestion, option): void {
        let currentIndex = demographicQuestion.options.indexOf(option);
        demographicQuestion.options.splice(currentIndex, 1);
        demographicQuestion.options.splice(currentIndex + 1, 0, option);
        this.demographicsForm.form.markAsTouched();
    }

    addDemographicItem(): void {
        this.editEnabled = true;
        this.demographicQuestions.push(DemographicItemListDto.fromJS({
            prompt: '',
            type: 'demographics-dropdown',
            options: []
        }));
    }

    deleteDemographicItem(demographicQuestion): void {
        _.pull(this.demographicQuestions, demographicQuestion);
        this.demographicsForm.form.markAsTouched();
    }

    addOption(demographicQuestion): void {
        demographicQuestion.options.push(DemographicItemOptionListDto.fromJS({
            value: '',
            isOther: false
        }));
    }

    addOtherOption(demographicQuestion): void {
        demographicQuestion.options.push(DemographicItemOptionListDto.fromJS({
            value: this.l('Other'),
            isOther: true
        }));
    }

    private generateUniqueId(): string {
        return 'opt_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    }

    deleteOption(demographicQuestion, option): void {
        this.message.confirm(
            '','',
            isConfirmed => {
                if (isConfirmed) {
                    _.pull(demographicQuestion.options, option);
                }
            }
        );
    }

    sortAToZ(demographicQuestion): void {
        demographicQuestion.options = demographicQuestion.options.sort((a, b) => {
            if (a.isOther) { return 1; } //other option always at the bottom
            if (b.isOther) { return -1; }
            return a.value.localeCompare(b.value);
        });
    }

}
