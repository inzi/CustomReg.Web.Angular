import { Component, Injector, OnChanges, Input } from '@angular/core';
import { AttendeePortalRegistrantDto, RegistrantServiceProxy, PutAttendeePortalRegistrantDto } from '@shared/service-proxies/service-proxies';
import { ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'attendee-basic-details',
  templateUrl: './basic-details.component.html',
  styleUrls: ['./basic-details.component.css']
})
export class BasicDetailsComponent extends AppComponentBase implements OnChanges {

  @Input() id: string;

  registrant: AttendeePortalRegistrantDto | undefined;

  constructor(
    injector: Injector,
    private _route: ActivatedRoute,
    private _registrantAppService: RegistrantServiceProxy
  ) {
    super(injector);
  }

  loading = false;
  saving = false;

  ngOnChanges() {
    this.load();
  }

  load() {
    if (this.id) {
      this.loading = true;
      this._registrantAppService.getAttendeePortalRegistrant(this.id)
        .pipe(finalize(() => this.loading = false))
        .subscribe((result) => {
          this.registrant = result;
        }, (error) => {
          console.error('Error loading registrant:', error);
          this.notify.error('Failed to load registrant information');
        });
    }
  }

  savePhoto(id: string) {
    this.saving = true;
    let editDto = new PutAttendeePortalRegistrantDto({
      photoId: id,
      emailAddress: undefined,
      firstName: undefined,
      lastName: undefined
    });
    this._registrantAppService.putAttendeePortalRegistrant(this.id, editDto)
      .pipe(finalize(() => this.saving = false))
      .subscribe(() => {
        this.load();
        this.notify.info(this.l('SavedSuccessfully'));
      });
  }

  copiedUrl = false;

  copyUrl() {
    this.copiedUrl = true;
    this.notify.success('Url Copied!');
  }

}
