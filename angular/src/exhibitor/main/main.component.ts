import { Component, OnInit, Injector, Input, AfterViewInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import { EventServiceProxy, ExhibitingCompanyDetailsDto, ExhibitingCompanyServiceProxy } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'exhibitors-main',
    templateUrl: './main.component.html',
    styleUrls: ['./main.component.css']
})
export class ExhibitorMainComponent extends AppComponentBase implements OnInit, AfterViewInit {

    exhibitingCompany: ExhibitingCompanyDetailsDto;


    constructor(
        injector: Injector,
        private _route: ActivatedRoute,
        private _eventAppService: EventServiceProxy,
        private _exhibitingCompanyService: ExhibitingCompanyServiceProxy
    ) {
        super(injector);
    }

    loading = false;

    ngOnInit() {
        this.loading = true;

        this._route
            .params
            .subscribe(params => {
                let id = params['exhibitingCompanyId'];

                this._exhibitingCompanyService.getExhibitingCompany(id)
                    .subscribe((result) => {
                        this.exhibitingCompany = result;
                        this.loading = false;
                    });
            });
    }

    ngAfterViewInit() {
        setTimeout(() => document.body.className = 'kt-page', 1000); //remove other styles from body
    }
}
