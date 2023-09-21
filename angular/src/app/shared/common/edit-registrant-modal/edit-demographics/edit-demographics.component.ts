import { Component, OnInit, Injector, Input, OnChanges, OnDestroy, forwardRef } from '@angular/core';
import { ControlValueAccessor, FormGroup, AbstractControl, FormArray, FormControl, NG_VALUE_ACCESSOR } from '@angular/forms';
import { RegistrantDto, DemographicItemAnswerInRegistrantDto, DemographicItemListDto, RegistrantServiceProxy, EventServiceProxy, DemographicItemOptionListDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { combineLatest, Subject, Subscription } from 'rxjs';
import * as _ from 'lodash';

@Component({
    selector: 'app-edit-demographics',
    templateUrl: './edit-demographics.component.html',
    styleUrls: ['./edit-demographics.component.css'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => EditDemographicsComponent),
            multi: true,
        }
    ]
})
export class EditDemographicsComponent extends AppComponentBase implements OnChanges, OnDestroy, ControlValueAccessor {

    @Input() formId: string | null | undefined;

    private answers$ = new Subject<DemographicItemAnswerInRegistrantDto[]>();

    private subs: Subscription[] = [];

    questions: DemographicQuestion[] = [];

    onChange;
    onTouched;

    writeValue(obj: DemographicItemAnswerInRegistrantDto[]): void {
        this.answers$.next(obj || []);
    }
    registerOnChange(fn: any): void {
        this.onChange = fn;
    }
    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }
    setDisabledState?(isDisabled: boolean): void {
        if (isDisabled) {
            this.questions.forEach(q => q.control.disable());
        } else {
            this.questions.forEach(q => q.control.enable());
        }
    }

    constructor(
        injector: Injector,
        private eventService: EventServiceProxy) {
        super(injector);
        this.answers$.subscribe(answers => {
            let questions = this.event.demographicItems;
            this.combineQuestionsAndAnswers(questions, answers);
            this.subs.push(...this.questions.map(q =>
                q.control.valueChanges.subscribe(value => {
                    let allAnswers = [];

                    let singleSelectAnswers = this.questions
                        .filter(q => !q.children.length)
                        .filter(q => q.control.value)
                        .map(q => q.control.value);

                    allAnswers.push(...singleSelectAnswers);

                    let checkboxAnswers = _.flatMap(this.questions.filter(q => q.children.length), q => q.children)
                        .filter(child => child.control.value)
                        .map(child => child.control.value);

                    allAnswers.push(...checkboxAnswers);

                    this.onChange(allAnswers);
                })
            ));
        });
    }

    ngOnChanges() {
    }

    ngOnDestroy() {
        this.answers$.unsubscribe();
        if (this.subs) {
            this.subs.forEach(sub => sub.unsubscribe());
        }
    }

    combineQuestionsAndAnswers(demographicItems: DemographicItemListDto[], answers: DemographicItemAnswerInRegistrantDto[]) {
        this.questions = [];

        //TODO when we find an answer without a question option, add the option to the question

        demographicItems.forEach(question => {
            let control = null;
            let children = new Array<DemographicQuestion>();

            switch (question.type) {
                case 'demographics-radio':
                case 'demographics-dropdown':
                    let answer = answers.find(a =>
                        a.demographicItemId === question.id &&
                        a.demographicItemAnswer.prompt === question.prompt);
                    control = new FormControl(answer);
                    break;
                case 'demographics-checkbox':
                    control = new FormArray(
                        question.options.map(option => {
                            let answer = answers.find(a =>
                                a.demographicItemId === question.id &&
                                a.demographicItemAnswer.value === option.value);
                            let checkboxControl = new FormControl(answer);

                            children.push({
                                demographicItem: question,
                                control: checkboxControl,
                                children: [],
                                demographicItemOption: option
                            });

                            return checkboxControl;
                        })
                    );
                    break;
            }

            this.questions.push({
                demographicItem: question,
                control: control,
                children: children,
                demographicItemOption: null
            });
        });

    }

}

class DemographicQuestion {
    demographicItem: DemographicItemListDto;
    control: AbstractControl;
    children: DemographicQuestion[];

    demographicItemOption: DemographicItemOptionListDto;
}
