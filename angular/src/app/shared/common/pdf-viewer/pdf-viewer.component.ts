import { Component, Input, Injector, OnChanges, OnInit } from '@angular/core';
import { PdfmakeService } from '../pdfmake.service';
import { AppComponentBase } from '@shared/common/app-component-base';

@Component({
  selector: 'app-pdf-viewer',
  templateUrl: './pdf-viewer.component.html',
  styleUrls: ['./pdf-viewer.component.css']
})
export class PdfViewerComponent extends AppComponentBase implements OnInit, OnChanges {

  @Input() definition: string;
  @Input() title: string;
  @Input() description: string;

  valid = false;
  dataUrl = 'data:text/html;charset=utf-8,%3Chtml%3E%3Cbody%3ELoading...%3C/body%3E%3C/html%3E';

  private invalidJson = 'data:text/html;charset=utf-8,%3Chtml%3E%3Cbody%3EInvalid JSON%3C/body%3E%3C/html%3E';

  fullFeatured = false;

  constructor(
    private injector: Injector,
    private pdfService: PdfmakeService) {
    super(injector);
  }

  sayswho() {
    //from https://stackoverflow.com/questions/2400935/browser-detection-in-javascript
    let ua = navigator.userAgent, tem,
      M = ua.match(/(opera|chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i) || [];
    if (/trident/i.test(M[1])) {
      tem = /\brv[ :]+(\d+)/g.exec(ua) || [];
      return 'IE ' + (tem[1] || '');
    }
    if (M[1] === 'Chrome') {
      tem = ua.match(/\b(OPR|Edge)\/(\d+)/);
      if (tem != null) { return tem.slice(1).join(' ').replace('OPR', 'Opera'); }
    }
    M = M[2] ? [M[1], M[2]] : [navigator.appName, navigator.appVersion, '-?'];
    if ((tem = ua.match(/version\/(\d+)/i)) != null) { M.splice(1, 1, tem[1]); }
    return M.join(' ');
  }

  ngOnInit() {
    //https://pdfmake.github.io/docs/getting-started/client-side/supported-browsers/
    //https://github.com/bpampuch/pdfmake/issues/800

    let browser = this.sayswho();
    this.fullFeatured = browser.indexOf('Opera') >= 0 ||
      browser.indexOf('Firefox') >= 0 ||
      browser.indexOf('Chrome') >= 0;
  }

  ngOnChanges() {
    let pdfDoc = null;
    try {
      pdfDoc = this.createPdf();
      this.valid = true;
      pdfDoc.getDataUrl((dataUrl) => {
        this.dataUrl = dataUrl;
      });
    } catch (e) {
      this.valid = false;
      this.dataUrl = this.invalidJson;
    }
  }

  createPdf() {
    let obj = JSON.parse(this.definition);
    return this.pdfService.pdfMake.createPdf(obj);
  }

  open() {
    this.createPdf().open();
  }

  print() {
    this.createPdf().print();
  }

  download() {
    this.createPdf().download((this.title || 'document') + '.pdf');
  }

}
