import { Component, OnInit, Injector, AfterViewInit } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ReportsServiceProxy, GeographicReportDto, RegistrantStatus } from '@shared/service-proxies/service-proxies';

import { countries, Country, State } from 'typed-countries';

require('jqvmap/dist/jquery.vmap.min.js');
require('jqvmap/dist/maps/jquery.vmap.world.js');
require('jqvmap/dist/maps/jquery.vmap.usa.js');

import { DateTime, Interval } from 'luxon';
import * as _ from 'lodash';
// import * as $ from 'jquery';
import { finalize } from 'rxjs/operators';

declare let $: any;

@Component({
    selector: 'report-geographic',
    templateUrl: './geographic.component.html',
    styleUrls: ['./geographic.component.css'],
    animations: [appModuleAnimation()]
})
export class GeographicComponent extends AppComponentBase implements OnInit, AfterViewInit {

    data: GeographicReportDto[];
    dataFiltered: GeographicReportDto[];
    countries: { name: string; iso2: string; count: number }[] = [];
    usStates: { name: string; count: number }[] = [];

    //cols
    countryCols = [
        { field: 'name', header: 'Country' },
        { field: 'count', header: 'Registrants' }
    ];
    countryExportFileName = "geographic_countries";
    // Version of file name export that includes event name and date
    // countryExportFileName = this.event.name + '-GeographicReport-Countries-' + DateTime.now().toFormat('M-D');

    usStatesCols = [
        { field: 'name', header: 'State' },
        { field: 'count', header: 'Registrants' }
    ];
    usStatesExportFileName = "geographic_us_states";
    // Version of file name export that includes event name and date
    // usStatesExportFileName = this.event.name + '-GeographicReport-States-' + DateTime.now().toFormat('M-D');

    // Filters
    selectedDateRange: Date[] = undefined;

    registrantTypes = this.event.registrantTypes;
    registrantType = '';
    status: RegistrantStatus;
    loading = false;

    constructor(
        injector: Injector,
        private reportsService: ReportsServiceProxy,
    ) {
        super(injector);
    }


    ngOnInit() {
        this.loading = true;
        this.reportsService.getGeographicReport(this.event.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.data = result;
                this.dataFiltered = this.data;
                this.resetFilters();
            });
    }

    ngAfterViewInit() {

    }

    resetFilters() {
        this.selectedDateRange = undefined;
        this.registrantType = '';
        this.status = undefined;
        this.filter();
    }

    filter() {
        this.dataFiltered = this.data;

        if (this.selectedDateRange) {
            this.dataFiltered = this.dataFiltered.filter(x =>
                Interval.fromDateTimes(this.selectedDateRange[0], this.selectedDateRange[1]).contains(x.creationTime)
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

        let countryGrouping = _.groupBy(this.dataFiltered, x => x.addressCountry);
        this.countries = _.map(countryGrouping, (value, key) => {
            let firstCountryWithIso2 = value.find(x => !!x.addressTwoLetterISORegionName);
            let iso2 = firstCountryWithIso2 && firstCountryWithIso2.addressTwoLetterISORegionName;
            return {
                name: key !== 'null' ? key : 'Unknown',
                iso2: iso2,
                count: value.length
            };
        })
            .sort((a, b) => a.name.localeCompare(b.name));

        let usData = this.dataFiltered.filter(x => x.addressTwoLetterISORegionName && x.addressTwoLetterISORegionName === 'US');
        let statesGrouping = _.groupBy(usData, x => x.addressAdministrativeDivision);
        this.usStates = _.map(statesGrouping, (value, key) => ({
            name: key !== 'null' ? key : 'Unknown',
            count: value.length
        }))
            .sort((a, b) => a.name.localeCompare(b.name));

        this.loadMaps();
    }

    // END Filters

    loadMaps() {
        let worldCounts = _.fromPairs(
            this.countries
                .filter(x => x.iso2)
                .map(x => [x.iso2.toLowerCase(), x.count])
        );

        $('#worldMap').replaceWith('<div id="worldMap" class="mb-5" style="height: 500px; width: 100%;"></div>');
        // #TODO: This is failing with .vectorMap is not a function. Need to look at alternate change
        $('#worldMap').vectorMap({
            map: 'world_en',
            backgroundColor: 'transparent',
            color: '#ffffff',
            hoverOpacity: 0.7,
            selectedColor: '#666666',
            enableZoom: false,
            showTooltip: true,
            values: worldCounts,
            scaleColors: ['#D5DAFC', '#5867dd'],
            normalizeFunction: 'polynomial',
            onLabelShow: function (event, label, code) {
                if (worldCounts[code] > 0) {
                    label.append(': ' + worldCounts[code] + ' Attendees');
                }
            }
        });

        let usa: Country = countries.find(c => c.iso === 'US');

        let usStatesCounts = _.fromPairs(
            usa.states.map((s: State) => {
                let count = this.dataFiltered.filter(item => item.addressTwoLetterISORegionName && item.addressTwoLetterISORegionName === 'US' &&
                    item.addressAdministrativeDivision && item.addressAdministrativeDivision.localeCompare(s.name) === 0).length;
                return [s.iso.toLowerCase(), count];
            }).filter((x: any) => x[1] > 0) //filter out zeros
        );

        $('#usMap').replaceWith('<div id="usMap" class="mb-5" style="height: 500px; width: 100%;"></div>');
        $('#usMap').vectorMap({
            map: 'usa_en',
            backgroundColor: 'transparent',
            color: '#ffffff',
            hoverOpacity: 0.7,
            selectedColor: '#666666',
            enableZoom: false,
            showTooltip: true,
            values: usStatesCounts,
            scaleColors: ['#D5DAFC', '#5867dd'],
            normalizeFunction: 'polynomial',
            onLabelShow: function (event, label, code) {
                if (usStatesCounts[code] > 0) {
                    label.append(': ' + usStatesCounts[code] + ' Attendees');
                }
            }
        });
    }

}
