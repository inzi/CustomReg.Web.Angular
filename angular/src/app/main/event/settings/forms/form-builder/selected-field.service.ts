import { Injectable } from '@angular/core';

import { StepDto, FieldDto } from '@shared/service-proxies/service-proxies';

import { BehaviorSubject } from 'rxjs';

@Injectable()
export class SelectedFieldService {

    constructor() { }

    private selectedField = new BehaviorSubject<FieldDto>(null);

    selectedFieldChanged$ = this.selectedField.asObservable();

    selectField(field: FieldDto) {
        if (this.selectedField.value === field) { //unselect if selected
            this.selectedField.next(null);
        }
        else {
            this.selectedField.next(field);
        }
    }

}
