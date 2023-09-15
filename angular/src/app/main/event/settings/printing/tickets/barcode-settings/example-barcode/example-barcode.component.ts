import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RegistrantServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'printing-example-barcode',
  templateUrl: './example-barcode.component.html',
  styleUrls: ['./example-barcode.component.css']
})
export class ExampleBarcodeComponent extends AppComponentBase implements OnInit {

  loading = false;

  url = '';

  constructor(
    private registrantService: RegistrantServiceProxy,
    injector: Injector
  ) {
    super(injector);
  }

  ngOnInit() {
    this.loading = true;
    this.registrantService.getExampleBarcode(this.event.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => this.url = result);
  }

}
