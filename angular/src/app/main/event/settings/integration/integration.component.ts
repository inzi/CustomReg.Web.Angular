import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { EventServiceProxy, IntegrationTypes } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { finalize } from 'rxjs/operators';
import { JsonEditorComponent, JsonEditorOptions } from 'ang-jsoneditor';

@Component({
    selector: 'integration-settings',
    templateUrl: './integration.component.html',
    styleUrls: ['./integration.component.css'],
    animations: [appModuleAnimation()]
})
export class IntegrationSettingsComponent extends AppComponentBase implements OnInit {

    constructor(
        injector: Injector,
        private _eventService: EventServiceProxy
    ) {
        super(injector);
    }

    @ViewChild(JsonEditorComponent, {static: false }) editor: JsonEditorComponent;

    editorOptions: JsonEditorOptions;
    integrationType: IntegrationTypes;
    integrationSettingsJSON: any;
    integrationShowGroupName: string;

    ngOnInit() {
        this.editorOptions = new JsonEditorOptions();
        this.editorOptions.mode = 'tree';
        this.editorOptions.modes = ['code', 'text', 'tree', 'view']; // set all allowed modes
        this.editorOptions.statusBar = false;
        this.integrationType = this.event.settings.integration;
        this.integrationShowGroupName = this.event.settings.integrationShowGroupName;
        this.integrationSettingsJSON = JSON.parse(this.event.settings.integrationSettingsJson);
    }

    saveIntegrationSettings(): void {
        this.event.settings.integration = this.integrationType;
        this.integrationSettingsJSON = this.editor.get();
        this.event.settings.integrationSettingsJson = JSON.stringify(this.integrationSettingsJSON);
        this.event.settings.integrationShowGroupName = this.integrationShowGroupName;

        this.saveSettings();
    }
    saving = false;

    saveSettings() {
        this.saving = true;
        this._eventService.updateAllSettings(this.event.id, this.event.settings)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.success(this.l("SuccessfullySaved"));
                this.eventDataService.refresh();
            },
                () => {
                    this.message.error(this.l("ErrorSaving"));
                });
    }

}
