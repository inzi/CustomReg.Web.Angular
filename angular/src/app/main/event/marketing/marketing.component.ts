import { Component, OnInit, Injector } from '@angular/core';
import { EventServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-marketing',
  templateUrl: './marketing.component.html',
  styleUrls: ['./marketing.component.css']
})
export class MarketingComponent extends AppComponentBase implements OnInit {

    constructor(
        injector: Injector,
        private eventService: EventServiceProxy
    ) {
        super(injector);
    }

    loading = false;
    marketingUrl = '';
    
    get isDarkMode(): boolean {
        return this.appSession.theme.baseSettings.layout.darkMode;
    }

    ngOnInit() {
        this.loading = true;
        this.eventService.getEmailMarketingUrl(this.event.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => this.marketingUrl = result);
    }

}
