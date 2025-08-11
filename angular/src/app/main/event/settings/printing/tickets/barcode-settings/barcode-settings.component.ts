import { Component, OnInit, Injector, OnDestroy } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EventServiceProxy, DemographicsEmbeddedInBarcode } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'printing-barcode-settings',
  templateUrl: './barcode-settings.component.html',
  styleUrls: ['./barcode-settings.component.css']
})
export class BarcodeSettingsComponent extends AppComponentBase implements OnInit, OnDestroy {

  savingSelections = false;
  savingDemographics = false;

  demos: { id: string }[] = [];

  loadingDemoExport = false;
  demoExport: DemographicsEmbeddedInBarcode[] = [];

  exampleBarcodes = [];

  constructor(
    private _eventService: EventServiceProxy,
    injector: Injector
  ) {
    super(injector);
  }


  ngOnInit() {
    this.demos = this.event.demographicItems
      .filter(d => d.encodeInBarcodeOrder > 0)
      .sort((a, b) => a.encodeInBarcodeOrder - b.encodeInBarcodeOrder)
      .map(d => ({ id: d.id }));
  }

  ngOnDestroy() {
    this.eventDataService.refresh(); //in case they didnt hit save
  }

  saveSelections() {
    this.savingSelections = true;
    this._eventService.putSelectionsEmbeddedInBarcode(this.event.id, this.event.selections.filter(s => s.encodeInBarcode).map(s => s.id))
      .pipe(finalize(() => this.savingSelections = false))
      .subscribe(() => this.notify.success(this.l('SavedSuccessfully')));
  }

  saveDemographics() {
    // Check for blank demographic rows before saving
    const blankRows = this.demos.filter(demo => !demo.id || demo.id.trim() === '');
    
    if (blankRows.length > 0) {
      this.message.error('Please fill in or remove any blank demographic rows before saving.');
      return;
    }

    this.savingDemographics = true;
    this._eventService.putDemogrpahicsEmbeddedInBarcode(this.event.id, this.demos.map(d => d.id))
      .pipe(finalize(() => this.savingDemographics = false))
      .subscribe(() => this.notify.success(this.l('SavedSuccessfully')));
  }

  getDemoExport() {
    this.loadingDemoExport = true;
    this._eventService.exportDemographicsEmbeddedInBarcode(this.event.id)
      .pipe(finalize(() => this.loadingDemoExport = false))
      .subscribe(result => this.demoExport = result);
  }
}
