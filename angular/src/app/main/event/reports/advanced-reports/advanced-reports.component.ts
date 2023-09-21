import { Component, Injector, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
  selector: 'app-advanced-reports',
  templateUrl: './advanced-reports.component.html',
  styleUrls: ['./advanced-reports.component.css']
})
export class AdvancedReportsComponent extends AppComponentBase implements OnInit {

  loading = false;

  constructor(
    injector: Injector
  ) { 
    super(injector);
  }

  ngOnInit() {
  }

}
