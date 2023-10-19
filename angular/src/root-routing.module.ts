import { NgModule } from '@angular/core';
import { NavigationEnd, Router, RouterModule, Routes } from '@angular/router';
import { AppUiCustomizationService } from '@shared/common/ui/app-ui-customization.service';

const routes: Routes = [
    { path: '', redirectTo: '/app/main/events', pathMatch: 'full' },
    {
        path: 'account',
        loadChildren: () => import('account/account.module').then(m => m.AccountModule), //Lazy load account module
        data: { preload: true }
    },
    {   //Registration Portal with abadonments
        path: 'resume/:formURLPart/:formURLPart2',
        loadChildren: () => import('register/register.module').then(m => m.RegisterModule), //Lazy load
        data: { preload: false }
    },    
    {   //Registration Portal
        path: 'register/:formURLPart',
        loadChildren: () => import('register/register.module').then(m => m.RegisterModule), //Lazy load
        data: { preload: false }
    },    
    {
        //Attendee Portal
        path: 'attendee/:eventId/:registrantId',
        loadChildren: () => import('attendee/attendee.module').then(m => m.AttendeeModule), //Lazy load
        data: { preload: false }
    },
    {
        //Exhibitor Portal
        path: 'exhibitor/:eventId',
        loadChildren: () => import('exhibitor/exhibitor.module').then(m => m.ExhibitorModule), //Lazy load
        data: { preload: false }
    },
    {
        //Onsite Portal
        path: 'onsite',
        loadChildren: () => import('onsite/onsite.module').then(m => m.OnsiteModule), //Lazy load
        data: { preload: false }
    },
    {
        //NamedPrinting Portal
        path: 'namedprinting',
        loadChildren: () => import('namedprinting/namedprinting.module').then(m => m.NamedPrintingModule), //Lazy load
        data: { preload: false }
    },
    {
        //Lookup Portal
        path: 'lookup',
        loadChildren: () => import('lookup/lookup.module').then(m => m.LookupModule), //Lazy load
        data: { preload: false }
    }
];

@NgModule({
    imports: [RouterModule.forRoot(routes)],
    exports: [RouterModule],
    providers: []
})
export class RootRoutingModule {
    constructor(
        private router: Router,
        private _uiCustomizationService: AppUiCustomizationService) {
        router.events.subscribe((event: NavigationEnd) => {
            setTimeout(() => {
                this.toggleBodyCssClass(event.url);
            }, 0);
        });
    }

    toggleBodyCssClass(url: string): void {
        if (url) {
            if (url === '/') {
                if (abp.session.userId > 0) {
                    this.setAppModuleBodyClassInternal();
                } else {
                    this.setAccountModuleBodyClassInternal();
                }
            }

            if (url.indexOf('/account/') >= 0) {
                this.setAccountModuleBodyClassInternal();
            } else {
                this.setAppModuleBodyClassInternal();
            }
        }
    }

    setAppModuleBodyClassInternal(): void {
        let currentBodyClass = document.body.className;
        let classesToRemember = '';

        if (currentBodyClass.indexOf('m-brand--minimize') >= 0) {
            classesToRemember += ' m-brand--minimize ';
        }

        if (currentBodyClass.indexOf('m-aside-left--minimize') >= 0) {
            classesToRemember += ' m-aside-left--minimize';
        }

        if (currentBodyClass.indexOf('m-brand--hide') >= 0) {
            classesToRemember += ' m-brand--hide';
        }

        if (currentBodyClass.indexOf('m-aside-left--hide') >= 0) {
            classesToRemember += ' m-aside-left--hide';
        }

        if (currentBodyClass.indexOf('swal2-toast-shown') >= 0) {
            classesToRemember += ' swal2-toast-shown';
        }

        document.body.className = this._uiCustomizationService.getAppModuleBodyClass() + ' ' + classesToRemember;
    }

    setAccountModuleBodyClassInternal(): void {
        let currentBodyClass = document.body.className;
        let classesToRemember = '';

        if (currentBodyClass.indexOf('swal2-toast-shown') >= 0) {
            classesToRemember += ' swal2-toast-shown';
        }

        document.body.className = this._uiCustomizationService.getAccountModuleBodyClass() + ' ' + classesToRemember;
    }

    getSetting(key: string): string {
        return abp.setting.get(key);
    }
}
