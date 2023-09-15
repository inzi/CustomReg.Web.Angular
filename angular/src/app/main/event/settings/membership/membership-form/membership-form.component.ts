import { Component, OnInit, Injector, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { MembershipServiceProxy, EventServiceProxy, FormListDto } from '@shared/service-proxies/service-proxies';
import { Observable, combineLatest } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-membership-form',
  templateUrl: './membership-form.component.html',
  styleUrls: ['./membership-form.component.css']
})
export class MembershipFormComponent extends AppComponentBase implements OnInit {

  @Output() onSave = new EventEmitter();

  readOnly = false;

  loading = false;
  editing = false;

  forms: FormListDto[];
  membershipForm: FormListDto;

  constructor(
    private _eventService: EventServiceProxy,
    private _membershipService: MembershipServiceProxy,
    injector: Injector
  ) {
    super(injector);
  }

  ngOnInit() {
    this.readOnly = !this.isGranted('Pages.Tenant.Event.Settings.FormManagement.Build');
    this.getSettings();
  }

  getSettings() {
    this.loading = true;

    let getThisForm = this._membershipService.getMemberForm(this.event.id);

    if (this.readOnly) {
      getThisForm
        .pipe(finalize(() => this.loading = false))
        .subscribe(value => {
          this.membershipForm = value;
        });
    } else {
      let getForms = this._eventService.getForms(this.event.id);
      combineLatest(getForms, getThisForm)
        .pipe(finalize(() => this.loading = false))
        .subscribe(value => {
          this.forms = value[0].items;
          this.membershipForm = this.forms.find(x => x.id === value[1].id);
        });
    }
  }

  saveSettings() {
    this.loading = true;
    this._membershipService.putMemberForm(this.event.id, this.membershipForm)
      .pipe(finalize(() => this.loading = false))
      .subscribe(() => {
        this.notify.success(this.l('SavedSuccessfully'));
        this.editing = false;
        this.getSettings();
        this.onSave.emit();
      });
  }

  cancelEdit() {
    this.editing = false;
    this.getSettings();
  }

}
