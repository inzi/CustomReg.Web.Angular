import { AfterViewInit, ChangeDetectionStrategy, Component, forwardRef, Injector, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild, ViewEncapsulation } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ProductSaleEditDto, RegistrantSeatsDto, SeatingServiceProxy } from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import * as $ from 'jquery';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { finalize } from 'rxjs/operators';

// adapted from https://github.com/mateuszmarkowski/jQuery-Seat-Charts
require('assets/jQuery-Seat-Charts/jquery.seat-charts-1.1.5.min.js');


@Component({
  selector: 'edit-registrant-seats-modal',
  templateUrl: './edit-registrant-seats.component.html',
  styleUrls: ['./edit-registrant-seats.component.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Default, //for modal active flag
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => EditRegistrantSeatsComponent),
      multi: true,
    }
  ]
})
export class EditRegistrantSeatsComponent extends AppComponentBase implements ControlValueAccessor, OnDestroy {

  @Input() title = 'Choose Seat';
  @Input() body = '';

  @Input() eventId = 0;
  @Input() quantityAllowed: number = 1;
  @Input() sectionName = 'default';

  @Input() seatMap: string = `aaaaaaaa_aaaaaaaa
  aaaaaaaa_aaaaaaaa
  aaaaaaaa_aaaaaaaa
  aaaaaaaa_aaaaaaaa`;

  @ViewChild('seatSelectionModal', { static: true }) modal: ModalDirective;

  public active = false;
  loading = false;

  valid = false;

  timer: NodeJS.Timeout;

  sc: any;

  selectedSeats = [];

  constructor(
    injector: Injector,
    private appService: SeatingServiceProxy
  ) {
    super(injector);
  }

  onChange;
  onTouched;

  writeValue(value: string): void {
    if(value) {
      let keys = value.split(',').map(str => this.keyMinusSectionName(str));
      this.selectedSeats = keys;    
      keys.forEach(key => {
        this.sc.status(key, 'selected');
        this.checkQuantity();
      });
      this.emit();
    } else {
      this.selectedSeats = [];
      this.checkQuantity();
    }
  }
  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    //nothing
  }


  initializeModal(): void {
    this.active = true;
    this.loading = true;
  }

  show(): void {
    this.initializeModal();
    this.modal.show();

    this.getOccupiedSeats();
    this.timer = setInterval(() => {
      this.getOccupiedSeats();
    }, 10000); //every 10 seconds
  }

  close(): void {
    this.active = false;
    this.modal.hide();
    this.onTouched();
    clearInterval(this.timer);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }

  keyMinusSectionName(str: string){ return str.split('_').splice(1).join('_'); }

  processSeatChart(rows: string[]) {
    var component = this;
    return $('#seat-map').seatCharts({
      map: rows,
      seats: {
        a: {
          price: 99.99,
          classes: 'front-seat' //your custom CSS class
        }
      },
      click: function () {
        if (this.status() == 'available') {
          //do some stuff, i.e. add to the cart
          //this.data() gets access to properties configured above
          if(component.selectedSeats.length < component.quantityAllowed) {
            component.selectedSeats.push(this.settings.id);
            component.checkQuantity();
            component.emit();
            return 'selected';
          } else {
            return 'available';
          }
        } else if (this.status() == 'selected') {
          //seat has been vacated
          _.pull(component.selectedSeats, this.settings.id);
          component.checkQuantity();
          component.emit();
          return 'available';
        } else if (this.status() == 'unavailable') {
          //seat has been already booked
          return 'unavailable';
        } else {
          return this.style();
        }
      }
    });

  }

  getOccupiedSeats() {
    this.appService.getOccupiedSeats(this.eventId, this.sectionName)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => {
        if(!this.sc) {
          let rows = this.seatMap.split(/\r?\n/);
          this.sc = this.processSeatChart(rows);      
        }

        result.forEach(seat => {
          let key = this.keyMinusSectionName(seat.key);
          this.sc.status(key, 'unavailable');
          _.pull(this.selectedSeats, key);
          this.checkQuantity();
          this.emit();
        });
      });
  }

  checkQuantity() {
    this.valid = this.selectedSeats.length == this.quantityAllowed;
  }

  emit() {
    if(this.valid) {
      let keys = this.selectedSeats.map(key => this.sectionName + '_' + key);
      let str = keys.join(',');
      this.onChange(str);
    } else {
      this.onChange(null);
    }
  }

  submit() {
    this.close();
  }
  
}
