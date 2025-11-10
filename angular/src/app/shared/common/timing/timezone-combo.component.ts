import { Component, ElementRef, EventEmitter, Injector, Input, OnInit, Output, ViewChild, forwardRef } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { SettingScopes, NameValueDto, TimingServiceProxy } from '@shared/service-proxies/service-proxies';
import { ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
    selector: 'timezone-combo',
    template:
    `
    <div class="position-relative">
        <select class="form-control w-100" [formControl]="selectedTimeZone">
            <option [value]="selectOptionValue">{{"SelectTimeZone" | localize}}...</option>
            <option *ngFor="let timeZone of timeZones" [value]="timeZone.value">{{timeZone.name}}</option>
        </select>
        <div class="position-absolute" style="right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none;">
            <i class="la la-angle-down"></i>
        </div>
    </div>`,
    providers: [{
        provide: NG_VALUE_ACCESSOR,
        useExisting: forwardRef(() => TimeZoneComboComponent),
        multi: true,
    }]
})
export class TimeZoneComboComponent extends AppComponentBase implements OnInit, ControlValueAccessor {

    @Input() defaultTimezoneScope: SettingScopes;
    @Input() showBlankOption: boolean = false;

    timeZones: NameValueDto[] = [];
    selectOptionValue = '__SELECT__';
    selectedTimeZone = new FormControl(this.selectOptionValue);

    onTouched: any = () => { };

    constructor(
        private _timingService: TimingServiceProxy,
        injector: Injector) {
        super(injector);
    }

    ngOnInit(): void {
        let self = this;
        self._timingService.getTimezones(self.defaultTimezoneScope).subscribe(result => {
            self.timeZones = result.items;
        });
    }

    writeValue(obj: any): void {
        if (this.selectedTimeZone) {
            if (!obj || obj === '') {
                // If no value is provided, default to "Select Time Zone..." option.
                this.selectedTimeZone.setValue(this.selectOptionValue, { emitEvent: false });
            } else {
                this.selectedTimeZone.setValue(obj, { emitEvent: false });
            }
        }
    }

    registerOnChange(fn: any): void {
        this.selectedTimeZone.valueChanges.subscribe(value => {
            if (value === this.selectOptionValue) {
                // "Select Time Zone..." option selected - pass null to indicate no selection
                fn(null);
            } else if (value === '') {
                // If "Default [UTC]" is selected (empty string), convert it to UTC.
                // Check if empty value corresponds to "Default [UTC]" option.
                const defaultUtcTimezone = this.timeZones.find(tz => 
                    tz.value === '' && tz.name && 
                    tz.name.toLowerCase().includes('default') && 
                    tz.name.toLowerCase().includes('utc')
                );
                
                if (defaultUtcTimezone) {
                    // Find the actual UTC timezone value (not the default one).
                    // Look for UTC timezone that doesn't have "default" in its name.
                    const utcTimezone = this.timeZones.find(tz => 
                        tz.value && tz.value !== '' && tz.name && 
                        (tz.name.toLowerCase() === 'utc' || 
                         (tz.name.toLowerCase().includes('utc') && !tz.name.toLowerCase().includes('default')) ||
                         tz.value.toLowerCase().includes('utc'))
                    );
                    
                    if (utcTimezone) {
                        // Return the actual UTC timezone value instead of empty string.
                        fn(utcTimezone.value);
                    } else {
                        fn(value);
                    }
                } else {
                    fn(value);
                }
            } else {
                fn(value);
            }
        });
    }

    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }

    setDisabledState?(isDisabled: boolean): void {
        if (isDisabled) {
            this.selectedTimeZone.disable();
        } else {
            this.selectedTimeZone.enable();
        }
    }
}
