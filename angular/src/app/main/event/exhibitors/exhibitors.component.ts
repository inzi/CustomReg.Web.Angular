import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ExhibitingCompaniesComponent } from './exhibiting-companies/exhibiting-companies.component';
import { ExhibitingCompanyDetailsComponent } from 'exhibitor/exhibiting-company-details/exhibiting-company-details.component';
import { ExhibitingCompanyMembersComponent } from 'exhibitor/exhibiting-company-members/exhibiting-company-members.component';
import { ShowAppExhibitorDetailsComponent } from 'exhibitor/show-app-exhibitor-details/show-app-exhibitor-details.component';
import { ExhibitingCompanyListDto } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'app-exhibitors',
    templateUrl: './exhibitors.component.html',
    styleUrls: ['./exhibitors.component.css'],
    animations: [appModuleAnimation()]
})
export class ExhibitorsComponent extends AppComponentBase implements OnInit {

    @ViewChild('exhibitingCompanies') exhibitingCompanies: ExhibitingCompaniesComponent;
    @ViewChild('exhibitingCompanyDetails') exhibitingCompanyDetails: ExhibitingCompanyDetailsComponent;
    @ViewChild('exhibitingCompanyMembers') exhibitingCompanyMembers: ExhibitingCompanyMembersComponent;
    @ViewChild('showAppExhibitorDetails') showAppExhibitorDetails: ShowAppExhibitorDetailsComponent;

    constructor(
        injector: Injector
    ) {
        super(injector);
    }

    ngOnInit() {
    }

}
