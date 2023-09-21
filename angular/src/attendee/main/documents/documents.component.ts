import { Component, OnInit, Injector, Input, OnChanges } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { RegistrantServiceProxy, RegistrantGeneratedDocumentDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'attendee-documents',
  templateUrl: './documents.component.html',
  styleUrls: ['./documents.component.css']
})
export class DocumentsComponent extends AppComponentBase implements OnChanges {

  @Input() id: string;

  documents: RegistrantGeneratedDocumentDto[] = [];

  constructor(
    injector: Injector,
    private _registrantAppService: RegistrantServiceProxy
  ) {
    super(injector);
  }

  ngOnChanges() {
    if (this.id) {
      this._registrantAppService.getGeneratedDocuments(this.id)
        .subscribe((result) => {
          this.documents = result;
        });
    }
  }

}
