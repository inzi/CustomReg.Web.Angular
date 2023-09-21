import { Component, OnInit, Input, ChangeDetectionStrategy } from '@angular/core';
import { AddressDto } from '@shared/service-proxies/service-proxies';


@Component({
    selector: 'app-address-display',
    templateUrl: './address-display.component.html',
    styleUrls: ['./address-display.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddressDisplayComponent {

    @Input() address: AddressDto;

    constructor() { }

}
