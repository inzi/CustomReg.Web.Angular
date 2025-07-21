import { Component, OnInit, Injector } from '@angular/core';
import { AppConsts } from '@shared/AppConsts';
import { AppComponentBase } from '@shared/common/app-component-base';
import { TicketDto,EventServiceProxy,EventInputListDtoOfProductTicketsListDto } from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';

@Component({
  selector: 'app-design-tickets',
  templateUrl: './design-tickets.component.html',
  styleUrls: ['./design-tickets.component.css']
})
export class DesignTicketsComponent extends AppComponentBase {

  loading = false;

  get ticketTemplates(): TicketDto[] { return this.event.tickets; }

  editingTemplateId = '';
  printingBaseUrl = AppConsts.printingBaseUrl + '/event/' + this.event.id + '/Template/Design/';
  printingTemplateDesignUrl = '';

  ticketDto: TicketDto = new TicketDto();
  constructor(
      injector: Injector,
      private _eventService: EventServiceProxy
  ) {
      super(injector);
  }

  setTicketPrintAsSelection(): void
  {
    this.ticketDto.printAsSelection = !this.ticketDto.printAsSelection;
    this.event.tickets.find(item => item.templateFileId === this.ticketDto.templateFileId).printAsSelection = this.ticketDto.printAsSelection;
    this.loading = true;
    this._eventService.setPrintAsSelection(this.event.id, this.ticketDto)
    .subscribe(()=>{
      this.loading = false;
      this.ticketDto.printAsSelection ? this.notify.success('Print as selection set') : this.notify.success('Print as selection cleared');
    });
  }

  editTemplate(id: string) {
      this.ticketDto = this.ticketTemplates.find(item => item.templateFileId === id);
      this.editingTemplateId = id;
      this.printingTemplateDesignUrl = this.printingBaseUrl + id;
      
      setTimeout(() => {
          const actionsElement = document.getElementById('ticketActions');
          if (actionsElement) {
              actionsElement.scrollIntoView({behavior: 'smooth', block: 'start'})
          }
      }, 100);
  }

}
