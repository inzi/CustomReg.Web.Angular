import { Component, OnInit, Input, Injector } from '@angular/core';
import { FieldDto } from '@shared/service-proxies/service-proxies';
import { SelectedFieldService } from '../selected-field.service';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
    selector: 'form-builder-tool',
    templateUrl: './tool.component.html',
    styleUrls: ['./tool.component.less']
})
export class ToolComponent extends AppComponentBase implements OnInit {

    @Input() field: FieldDto;

    @Input() selectable = true;

    selectedField: FieldDto = null;

    get isRequired(): boolean { return this.field && this.field.validations && this.field.validations.some(v => v.type === 'required' && v.enabled); }

    constructor(
        private injector: Injector,
        private _selectedFieldService: SelectedFieldService) {
            super(injector);
    }

    ngOnInit() {
        this._selectedFieldService.selectedFieldChanged$.subscribe(field => {
            this.selectedField = field;
        });
    }

    selectField(field: FieldDto) {
        if (this.selectable) {
            this._selectedFieldService.selectField(field);
        }
    }

    name(field: FieldDto) {
        return field.label || field.text || field.placeholder || field.tooltip || field.afterText;
    }

    productName(child: FieldDto) {
        if (child.packageId) {
            return this.event.packages.find(p => p.id === child.packageId).name;
        } else if (child.selectionId) {
            return this.event.selections.find(p => p.id === child.selectionId).name;
        } else {
            return null;
        }
    }
}
