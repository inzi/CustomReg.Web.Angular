import { IFormVisibility } from '@app/shared/formrenderer/controls/IFormVisibility';
import { IFormField } from '@app/shared/formrenderer/controls/IFormField';
import { AbstractControl } from '@angular/forms';
import { FieldDto } from '@shared/service-proxies/service-proxies';

export abstract class VisibleFormControl implements IFormField {

    description: FieldDto;
    binding?: string;
    abstract control: AbstractControl;

    children?: VisibleFormControl[];


    //Angular reactive forms works great with disabled states.
    //  If a control is disabled, angular ignores validation and handles the UI for us.
    //  We are hijacking this behavior to do the same with our custom visibility requirements.

    hidden = false;
    visible = true;

    get enabled() { return this.control.enabled; }
    get disabled() { return this.control.disabled; }

    private _disabledValueBeforeHiding = false; //used to revert disabled state

    //mark as not inheriting parent rules
    hideSticky = false;
    disableSticky = false;

    name() { return this.description.label || this.description.text || this.description.placeholder; }

    hide() {
        //hidden state
        this.hidden = true;
        this.visible = false;
        //disabled state
        if (this.control.enabled) {
            this._disabledValueBeforeHiding = this.control.disabled;
            this.control.disable();
            this.control.reset(); //important.  if something gets hidden, we want to remove it from shopping cart, etc.
        }
    }
    show() {
        //hidden state
        this.hidden = false;
        this.visible = true;
        //disabled state
        let parentIsEnabled = (!this.control.parent || this.control.parent.enabled);  //important check so that checkboxes do not enable their parents if they get triggered by a vis rule
        if (this.control.disabled && !this._disabledValueBeforeHiding && parentIsEnabled) {
            this.control.enable();
        }
        //sticky children states
        if (this.children) {
            this.children.filter(c => c.hideSticky).forEach(c => c.hide());
            this.children.filter(c => c.disableSticky).forEach(c => c.disable());
        }
    }

    enable() {
        this.control.enable();
        //sticky children states
        if (this.children) {
            this.children.filter(c => c.disableSticky).forEach(c => c.disable());
        }
    }
    disable() {
        this.control.disable();
    }

    constructor(field: FieldDto, binding?: string) {
        this.description = field;
        this.binding = binding;
        if (field.hidden) {
            this.hidden = true;
            this.visible = false;
        }
    }
}
