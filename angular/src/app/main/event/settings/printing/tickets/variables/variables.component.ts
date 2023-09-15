import { Component, OnInit, Injector } from '@angular/core';
import { EventPrintingVariables, EventServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'printing-variables',
  templateUrl: './variables.component.html',
  styleUrls: ['./variables.component.css']
})
export class VariablesComponent extends AppComponentBase implements OnInit {

  loading = true;

  variables: EventPrintingVariables;

  constructor(
    private injector: Injector,
    private _eventService: EventServiceProxy
  ) {
    super(injector);
  }

  ngOnInit() {
    this.getPrintingVariables();
  }

  getPrintingVariables() {
    this.loading = true;
    this._eventService.getPrintingVariables(this.event.id)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => this.variables = result );
  }

  save() {
    this.loading = true;
    this._eventService.putPrintingVariables(this.event.id, this.variables)
      .pipe(finalize(() => this.loading = false))
      .subscribe(result => {
        this.notify.success(this.l('SavedSuccessfully'));
      } );
  }

}
