import { Injectable } from '@angular/core';

import { EventServiceProxy, FormDefinitionDto, StepDto, FieldDto, PutFormDefinitionInputDto } from '@shared/service-proxies/service-proxies';
import { ProductListDto, DemographicItemListDto } from '@shared/service-proxies/service-proxies';

import { Observable } from 'rxjs';
import { BehaviorSubject } from 'rxjs';
import { ReplaySubject } from 'rxjs';
import * as _ from 'lodash';
import { tap, map } from 'rxjs/operators';


@Injectable()
export class FormBuilderService {

    private formDefinitionSub = new ReplaySubject<FormDefinitionDto>();
    formDefinition$ = this.formDefinitionSub.asObservable();

    //private fields

    private eventId: number;
    private formId: string;

    public formName: string;
    public formDefinition: FormDefinitionDto;

    private allToolboxFields: FieldDto[] = [];
    public visibleToolboxFields: FieldDto[] = [];

    //main method to get and initial form builder
    getFormDefinition(eventId: number, formId: string): void {
        this.eventId = eventId;
        this.formId = formId;

        this._eventSvc.getForms(eventId).subscribe(result => {
            let thisForm = result.items.find(x => x.id === formId);
            this.formName = thisForm && thisForm.name;
        });

        this._eventSvc.getFormDefinition(eventId, formId)
            .subscribe(form => {
                this.formDefinition = form;
                this.formDefinitionSub.next(form);
            });

        this._eventSvc.getFormFields(eventId)
            .subscribe(result => {
                this.allToolboxFields = result;
                this.calculateToolboxFields();
            });
    }

    constructor(private _eventSvc: EventServiceProxy) {

    }

    get activeFormFields(): FieldDto[] {
        return this.formDefinition && this.formDefinition.steps ?
            this.formDefinition.steps
                .map(x => x.fields)
                .reduce((a, b) => a.concat(b), []) :
            [];
    }

    //we need to do this because sometimes fieldDTOs get serialized as a string somehow.
    // related to this: https://github.com/valor-software/ng2-dragula/pull/704
    private allStepsToObject(steps) {
        if (steps) {
            steps.forEach((itm, index) => {
                if (itm.fields) {
                    itm.fields.forEach((item, indx) => {
                        if (typeof item === 'string') {
                            steps[index].fields[indx] = FieldDto.fromJS(JSON.parse(item));
                        } else if (!item.toJSON) { //is not FieldDto
                            steps[index].fields[indx] = FieldDto.fromJS(item);
                        }
                    });
                }
            });
        }
    }

    saveFormDefinition(): Observable<void> {
        this.allStepsToObject(this.formDefinition.steps);

        return this._eventSvc.putFormDefinition(new PutFormDefinitionInputDto({
            eventId: this.eventId,
            formId: this.formId,
            formDefinition: this.formDefinition
        }));
    }

    calculateToolboxFields(): void {
        this.visibleToolboxFields = this.allToolboxFields
            .filter(tool => !tool.unique || //Include multiple use form fields
                !this.activeFormFields.some(x => _.isEqualWith(x, tool, fieldsAreEqual))); //filter out active form fields.

        function fieldsAreEqual(objValue: FieldDto, othValue: FieldDto) {
            return objValue.name === othValue.name;
        }
    }

    get demographics(): FieldDto[] {
        if (this.activeFormFields) {
            return this.activeFormFields.filter(f => f.demographicItemId);
        } else {
            return [];
        }
    }

    protected throwException(message: string, status: number, response: string, result?: any): any {
        if (result !== null && result !== undefined) {
            throw result;
        } else {
            console.log('test exception');
            throw undefined;
        }
    }
}


