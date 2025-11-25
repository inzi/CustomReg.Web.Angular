import { NotifyService } from 'abp-ng2-module';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NotifyServiceExtended extends NotifyService{
    info(message: string, title?: string, options?: any): void {
        options = this.alterOptions('pw-notify-info pw-notify-ok',options);
        super.info(message, title, options);
      }
    
      success(message: string, title?: string, options?: any): void {
        options = this.alterOptions('pw-notify-success pw-notify-ok',options);
        super.success(message, title, options);
      }
    
      warn(message: string, title?: string, options?: any): void {
        options = this.alterOptions('pw-notify-warn pw-notify-ok',options);
        super.warn(message, title, options);
      }
    
      error(message: string, title?: string, options?: any): void {
        options = this.alterOptions('pw-notify-error pw-notify-error',options);
        super.error(message, title, options);
      }
    private alterOptions(cssClass: string, options?: any): any {
        // alter the options here
        // abp.notify.success('test','',{"timer": 90000, "customClass": {container: 'pw-alert-success'}})
        // this is just an example, replace with your actual code
        options = options || {};
        var customClass = options.customClass || { container: ''};
        if(customClass.container == ''){
          customClass.container += ' ' + cssClass;
        }
        else
        {
            if (customClass.container.indexOf(cssClass) < 0)
                customClass.container += ' ' + cssClass;
        }
        //options.timer = 90000; // enable this line to make the alert sit there for 90 seconds
        //options.timer =3500;
        options.customClass = customClass;
        return options;
      }
}

export default NotifyServiceExtended;