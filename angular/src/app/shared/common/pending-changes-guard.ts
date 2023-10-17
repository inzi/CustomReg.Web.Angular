import { CanDeactivate } from '@angular/router';
import { Observable, of } from 'rxjs';
import { Injectable } from "@angular/core";

@Injectable()
export class PendingChangesGuard implements CanDeactivate<ComponentCanDeactivate> {

    canDeactivate(component: ComponentCanDeactivate): boolean | Observable<boolean> {
        if (component.canDeactivate()) {
            return true;
        } else {
            let conf = confirm('You have unsaved changes. Press Cancel to go back and save these changes, or OK to lose these changes.');
            return of(conf);
        }
    }
}

export interface ComponentCanDeactivate {
    canDeactivate: () => boolean | Observable<boolean>;
}
