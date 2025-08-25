import { Component, Injector, Input } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { findIndex as _findIndex, remove as _remove } from 'lodash-es';

@Component({
    selector: 'key-value-list-manager',
    templateUrl: './key-value-list-manager.component.html',
    styleUrls: ['./key-value-list-manager.component.css'],
})
export class KeyValueListManagerComponent extends AppComponentBase {
    @Input() header: string;
    @Input() keyPlaceHolder: string;
    @Input() valuePlaceHolder: string;
    @Input() items: { key: string; value: string }[];

    addOrEditKey = '';
    addOrEditValue = '';

    isEdit = false;
    // Track the original key being edited
    originalEditKey = ''; 

    constructor(injector: Injector) {
        super(injector);
        if (!this.items) {
            this.items = [];
        }

        if (!this.keyPlaceHolder) {
            this.l('Key');
        }

        if (!this.valuePlaceHolder) {
            this.l('Value');
        }
    }

    onKeyChange() {
        // Only auto-detect edit mode if we're not already in an edit session
        if (!this.isEdit) {
            let itemIndex = _findIndex(this.items, (item) => item.key === this.addOrEditKey);
            this.isEdit = itemIndex !== -1;
            if (this.isEdit) {
                this.originalEditKey = this.addOrEditKey;
                this.addOrEditValue = this.items[itemIndex].value;
            }
        }
    }

    openItemEdit(keyValueItem: { key: string; value: string }) {
        this.addOrEditKey = keyValueItem.key;
        this.addOrEditValue = keyValueItem.value;
        // Store the original key
        this.originalEditKey = keyValueItem.key; 

        this.isEdit = true;
    }

    removeItem(keyValueItem: { key: string; value: string }) {
        _remove(this.items, (item) => item.key === keyValueItem.key);
        
        // If we're removing the item we're currently editing, reset the edit state
        if (this.isEdit && this.originalEditKey === keyValueItem.key) {
            this.addOrEditKey = '';
            this.addOrEditValue = '';
            this.isEdit = false;
            this.originalEditKey = '';
        }
        
        this.onKeyChange();
    }

    addOrEdit() {
        if (!this.addOrEditKey || !this.addOrEditValue) {
            return;
        }

        let newItem = {
            key: this.addOrEditKey,
            value: this.addOrEditValue,
        };

        if (this.isEdit && this.originalEditKey) {
            // Find the item using the original key for editing
            let indexOfItemInArray = _findIndex(this.items, (item) => item.key === this.originalEditKey);
            if (indexOfItemInArray !== -1) {
                // Replace the item at the found index
                this.items.splice(indexOfItemInArray, 1, newItem);
            }
        } else {
            // Check if the key already exists for adding new items
            let indexOfItemInArray = _findIndex(this.items, (item) => item.key === newItem.key);
            if (indexOfItemInArray !== -1) {
                // Edit existing item
                this.items.splice(indexOfItemInArray, 1, newItem);
            } else {
                // Add new item
                this.items.push(newItem);
            }
        }

        // Reset the form
        this.addOrEditKey = '';
        this.addOrEditValue = '';
        this.isEdit = false;
        this.originalEditKey = '';
    }

    cancelEdit() {
        // Reset the form and edit state
        this.addOrEditKey = '';
        this.addOrEditValue = '';
        this.isEdit = false;
        this.originalEditKey = '';
    }

    getItems(): { key: string; value: string }[] {
        return this.items;
    }
}
