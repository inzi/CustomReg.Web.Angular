import { Component, OnInit, Injector } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ReportsServiceProxy, DemographicsReportDto, RegistrantStatus } from '@shared/service-proxies/service-proxies';

import { DateTime , Interval} from 'luxon';
import * as _ from 'lodash';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'report-demographics',
    templateUrl: './demographics.component.html',
    styleUrls: ['./demographics.component.css'],
    animations: [appModuleAnimation()]
})
export class DemographicsComponent extends AppComponentBase implements OnInit {

    data: DemographicsReportDto[];
    dataFiltered: DemographicsReportDto[];

    questions: {
        prompt: string,
        answers: {
            prompt: string,
            count: number,
            isOther: boolean
        }[],
        otherResponsesCount: number,
        total: number,
        collapsed: boolean
    }[] = [];

    // Filters
    selectedDateRange: Date[] = undefined;

    registrantTypes = this.event.registrantTypes;
    registrantType = '';
    status: RegistrantStatus;
    showOtherAnswers = false;

    constructor(
        injector: Injector,
        private reportsService: ReportsServiceProxy,
    ) {
        super(injector);
    }

    loading = false;

    ngOnInit() {
        this.loading = true;
        this.reportsService.getDemographicsReport(this.event.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.data = result;
                this.dataFiltered = this.data;
                this.resetFilters();
            });
    }

    resetFilters() {
        this.selectedDateRange = undefined;
        this.registrantType = '';
        this.status = undefined;
        this.showOtherAnswers = false;
        this.filter();
    }

    filter() {
        this.dataFiltered = this.data;

        if (this.selectedDateRange) {
            this.dataFiltered = this.dataFiltered.filter(x =>
                Interval.fromDateTimes(this.selectedDateRange[0],this.selectedDateRange[1]).contains(x.creationTime)
                // x.creationTime.isBetween(
                //     moment.utc(this.selectedDateRange[0].toDateString()).startOf('day'), //strip timezone info from date. daterangepicker is in local time which gives different data for different users
                //     moment.utc(this.selectedDateRange[1].toDateString()).endOf('day'))
            );
        }

        if (this.registrantType) {
            this.dataFiltered = this.dataFiltered.filter(x => x.type === this.registrantType);
        }
        if (this.status) {
            this.dataFiltered = this.dataFiltered.filter(x => x.status === this.status);
        }

        let questionGrouping = _.groupBy(this.dataFiltered, x => x.question);
        this.questions = _.map(questionGrouping, (value, key) => ({
            prompt: key !== 'null' ? key : 'Unknown',
            answers: _.map(_.groupBy(value, x => x.answer), (value, key) => ({
                prompt: key,
                count: value.length,
                isOther: value[0].isOtherAnswer
            })),
            otherResponsesCount: value.filter(x => x.isOtherAnswer).length,
            total: value.length,
            collapsed: false
        }));

        //sort other answers to bottom
        this.questions.forEach(q => q.answers.sort((a, b) => {
            if (a.isOther && !b.isOther) {
                return 1;
            }
            if (!a.isOther && b.isOther) {
                return -1;
            }
            return a.prompt.localeCompare(b.prompt);
        }));

    }

    //END Filters

    collapseAll() {
        this.questions.forEach(q => q.collapsed = true);
    }

    expandAll(){
        this.questions.forEach(q => q.collapsed = false);
    }


}
