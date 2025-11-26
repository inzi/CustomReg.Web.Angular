import { Component, OnInit, Injector, ViewChild, AfterViewInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    ShowAppShowInfoDto,
    ShowAppServiceProxy,
    ShowAppSocialMediaInfoDto,
    FileParameter,
    FormType,
    SmsCampaignsServiceProxy,
    ValidateEventTimezoneOutput,
} from '@shared/service-proxies/service-proxies';
import { TimezoneModalComponent } from '@app/main/event/shared/timezone-modal/timezone-modal.component';
import { finalize } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { IAjaxResponse } from 'abp-ng2-module';
import { TokenService } from 'abp-ng2-module';
import { AppConsts } from '@shared/AppConsts';
import { FileUploader, FileUploaderOptions } from '@node_modules/ng2-file-upload';

@Component({
    selector: 'show-app-settings',
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.css'],
    animations: [appModuleAnimation()],
})
export class SettingsComponent extends AppComponentBase implements OnInit, AfterViewInit {
    @ViewChild('timezoneModal', { static: false }) timezoneModal: TimezoneModalComponent;

    tenantId: number = abp.session.tenantId;
    showInfo: ShowAppShowInfoDto;
    floorMapFile: File = null;
    socialMediaLink: ShowAppSocialMediaInfoDto;
    loading = false;
    saving = false;
    pdfUploader: FileUploader;
    logoUploader: FileUploader;
    validatingTimezone = false;

    constructor(
        injector: Injector,
        private _showAppServiceProxy: ShowAppServiceProxy,
        private _tokenService: TokenService,
        private _smsCampaignService: SmsCampaignsServiceProxy
    ) {
        super(injector);

        this.initPDFUploader();
        this.initLogoUploader();
    }

    ngOnInit() {
        this.showInfo = new ShowAppShowInfoDto();
        this.showInfo.init({
            id: uuidv4(),
            partitionKey: this.tenantId + '-' + this.event.id,
            tenantId: this.tenantId,
            eventId: this.event.id,
            showName: this.event.name,
            registrationURL: '',
            webSiteURL: '',
            floorMapURL: '',
            aboutText: '',
            venueName: '',
            venueAddress: '',
            venueAboutText: '',
            appleAppStoreURL: '',
            googlePlayStoreURL: '',
            appName: '',
            launchSiteImageURL: '',
            launchSiteText: '',
            socialMediaAccounts: [],
        });

        this.validateEventTimezone();
        this.loadShowInfo();
    }

    ngAfterViewInit() {}

    validateEventTimezone(): void {
        this.validatingTimezone = true;
        this._smsCampaignService.validateEventTimezone(this.event.id)
            .pipe(finalize(() => this.validatingTimezone = false))
            .subscribe((result: ValidateEventTimezoneOutput) => {
                if (!result.hasTimezone) {
                    this.message.error(this.l('EventTimeZoneRequiredMessage'), this.l('TimeZoneRequired'))
                        .then(() => {
                            // Show timezone setting modal
                            this.showTimezoneModal();
                        });
                }
            });
    }

    showTimezoneModal(): void {
        if (this.timezoneModal) {
            this.timezoneModal.show(this.event.id);
        } else {
            this.message.error(this.l('PleaseSetEventTimeZoneInSettings'));
        }
    }

    private createFileParameter(file: File, fileName: string): FileParameter {
        return { data: file, fileName: fileName };
    }

    onFloorMapFileChange(event) {
        this.floorMapFile = event.target.files[0];
    }

    initPDFUploader(): void {
        this.pdfUploader = new FileUploader({
            url:
                AppConsts.remoteServiceBaseUrl +
                '/api/services/app/ShowApp/UploadShowFloorMap?&tenantId=' +
                this.appSession.tenantId +
                '&eventId=' +
                this.event.id,
            itemAlias: 'floormap', // Set form field name to match backend parameter
            allowedFileType: ['pdf'],
        });

        this.pdfUploader.onAfterAddingFile = (file) => {
            file.withCredentials = false;
        };

        this.pdfUploader.onWhenAddingFileFailed = (item, filter, options) => {
            if (filter.name === 'fileType') {
                this.message.error('Only image files are allowed');
            }
        };

        this.pdfUploader.onSuccessItem = (item, response, status) => {
            const ajaxResponse = <IAjaxResponse>JSON.parse(response);
            if (ajaxResponse.success) {
                this.notify.info(this.l('SavedSuccessfully'));
                // Update the floorMapURL with the returned URL
                if (ajaxResponse.result) {
                    this.showInfo.floorMapURL = ajaxResponse.result;
                    this.saveShowInfo();
                }
            } else {
                this.message.error(ajaxResponse.error.message);
            }
        };

        const uploaderOptions: FileUploaderOptions = {};
        uploaderOptions.authToken = 'Bearer ' + this._tokenService.getToken();
        uploaderOptions.removeAfterUpload = true;
        this.pdfUploader.setOptions(uploaderOptions);
    }

    onUploadFloorMap(): void {
        if (this.pdfUploader.queue.length === 0) {
            this.message.warn(this.l('PleaseSelectAFile'));
            return;
        }

        const fileItem = this.pdfUploader.queue[0];
        const file = fileItem._file;

        // Check file type
        if (file.type !== 'application/pdf') {
            this.message.error('File must be a PDF file');
            this.pdfUploader.clearQueue();
            return;
        }

        // Validate image dimensions and DPI
        const reader = new FileReader();
        reader.onload = (e: any) => {
            this.pdfUploader.uploadAll();
        };
        reader.readAsDataURL(file);
    }

    initLogoUploader(): void {
        this.logoUploader = new FileUploader({
            url:
                AppConsts.remoteServiceBaseUrl +
                '/api/services/app/ShowApp/UploadLaunchSiteLogo?tenantId=' +
                this.appSession.tenantId +
                '&eventId=' +
                this.event.id,
            itemAlias: 'image', // Set form field name to match backend parameter
            allowedFileType: ['image'],
        });

        this.logoUploader.onAfterAddingFile = (file) => {
            file.withCredentials = false;
        };

        this.logoUploader.onWhenAddingFileFailed = (item, filter, options) => {
            if (filter.name === 'fileType') {
                this.message.error('Only image files are allowed');
            }
        };

        this.logoUploader.onSuccessItem = (item, response, status) => {
            const ajaxResponse = <IAjaxResponse>JSON.parse(response);
            if (ajaxResponse.success) {
                this.notify.info(this.l('SavedSuccessfully'));
                // Update the logoURL with the returned URL
                if (ajaxResponse.result) {
                    this.showInfo.launchSiteImageURL = ajaxResponse.result;
                    this.saveShowInfo();
                }
            } else {
                this.message.error(ajaxResponse.error.message);
            }
        };

        const uploaderOptions: FileUploaderOptions = {};
        uploaderOptions.authToken = 'Bearer ' + this._tokenService.getToken();
        uploaderOptions.removeAfterUpload = true;
        this.logoUploader.setOptions(uploaderOptions);
    }

    uploadLogo(): void {
        if (this.logoUploader.queue.length === 0) {
            this.message.warn(this.l('PleaseSelectAFile'));
            return;
        }

        const fileItem = this.logoUploader.queue[0];
        const file = fileItem._file;

        // Check file type
        if (file.type !== 'image/png') {
            this.message.error('File must be a PNG image');
            this.logoUploader.clearQueue();
            return;
        }

        // Validate image dimensions and DPI
        const reader = new FileReader();
        reader.onload = (e: any) => {
            const img = new Image();
            img.onload = () => {
                // Check dimensions
                if (img.width !== 400 || img.height !== 400) {
                    this.message.error(
                        'Image must be exactly 400x400 pixels. Current dimensions: ' + img.width + 'x' + img.height
                    );
                    this.logoUploader.clearQueue();
                    return;
                }

                // Check DPI by reading file metadata
                this.checkImageDPI(file)
                    .then((dpi) => {
                        if (dpi && dpi !== 72) {
                            this.message.error('Image must have 72 DPI. Current DPI: ' + dpi);
                            this.logoUploader.clearQueue();
                            return;
                        }

                        // All validations passed, proceed with upload
                        this.logoUploader.uploadAll();
                    })
                    .catch(() => {
                        // If we can't read DPI, show a warning but allow upload
                        this.message.warn('Could not verify DPI. Please ensure the image has 72 DPI.');
                        this.logoUploader.uploadAll();
                    });
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }

    private checkImageDPI(file: File): Promise<number> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e: any) => {
                const arrayBuffer = e.target.result;
                const view = new DataView(arrayBuffer);

                try {
                    // PNG file structure: check for pHYs chunk which contains DPI info
                    let offset = 8; // Skip PNG signature

                    while (offset < view.byteLength) {
                        const chunkLength = view.getUint32(offset);
                        const chunkType = String.fromCharCode(
                            view.getUint8(offset + 4),
                            view.getUint8(offset + 5),
                            view.getUint8(offset + 6),
                            view.getUint8(offset + 7)
                        );

                        if (chunkType === 'pHYs') {
                            // Found physical pixel dimensions chunk
                            const pixelsPerUnitX = view.getUint32(offset + 8);
                            const pixelsPerUnitY = view.getUint32(offset + 12);
                            const unit = view.getUint8(offset + 16);

                            if (unit === 1) {
                                // Unit is meters, convert to DPI
                                const dpi = Math.round(pixelsPerUnitX * 0.0254);
                                resolve(dpi);
                                return;
                            }
                        }

                        if (chunkType === 'IDAT') {
                            // Reached image data, no pHYs chunk found
                            resolve(null);
                            return;
                        }

                        // Move to next chunk
                        offset += 12 + chunkLength;
                    }

                    // No pHYs chunk found
                    resolve(null);
                } catch (error) {
                    reject(error);
                }
            };
            reader.readAsArrayBuffer(file);
        });
    }

    loadShowInfo() {
        this.loading = true;
        let forms = this.event.forms.find((f) => f.type === FormType.Public && f.isActive);
        this._showAppServiceProxy.getShowInfo(this.tenantId, this.event.id).subscribe((result) => {
            if (result !== null && result.id !== undefined) {
                this.showInfo = result;

                if (forms !== undefined) {
                    this.showInfo.registrationURL = forms.url;
                }
            }
            this.loading = false;
        });
    }

    saveShowInfo() {
        this.loading = true;
        this._showAppServiceProxy.updateShowInfo(this.showInfo).subscribe(
            (result) => {
                this.loading = false;
                if (result === true) {
                    this.notify.success(this.l('SuccessfullySaved'));
                } else {
                    this.message.error(this.l('ErrorSaving'));
                }
            },
            () => {
                this.message.error(this.l('ErrorSaving'));
            }
        );
    }

    isEditingSocialMediaLink(): boolean {
        if (!this.socialMediaLink || !this.showInfo.socialMediaAccounts) {
            return false;
        }
        return this.socialMediaLink.id !== undefined && 
               this.showInfo.socialMediaAccounts.some((account) => account.id === this.socialMediaLink.id);
    }

    addSocialMediaLink(): void {
        this.socialMediaLink = ShowAppSocialMediaInfoDto.fromJS({
            id: uuidv4(),
            socialMediaType: 'Facebook',
            socialMediaHandle: '',
            socialMediaUrl: '',
        });
    }

    editSocialMediaLink(id: string): void {
        const existingAccount = this.showInfo.socialMediaAccounts.find((a) => a.id === id);
        if (existingAccount) {
            // Create a copy to prevent live updates to the table
            this.socialMediaLink = ShowAppSocialMediaInfoDto.fromJS({
                id: existingAccount.id,
                socialMediaType: existingAccount.socialMediaType,
                socialMediaHandle: existingAccount.socialMediaHandle,
                socialMediaUrl: existingAccount.socialMediaUrl
            });
        }
    }

    deleteSocialMediaLink(id: string): void {
        let index = this.showInfo.socialMediaAccounts.findIndex((a) => a.id === id);
        this.showInfo.socialMediaAccounts.splice(index, 1);
    }

    onSocialMediaTypeChange(event: any) {
        this.socialMediaLink.socialMediaType = event.target.value;
    }

    closeAddSocialMediaModal(): void {
        this.socialMediaLink = null;
    }

    saveSocialMedia(socialMediaLink: ShowAppSocialMediaInfoDto): void {
        let account = this.showInfo.socialMediaAccounts.find((a) => a.id === socialMediaLink.id);
        if (account == undefined) {
            // Adding a new account
            this.showInfo.socialMediaAccounts.push(socialMediaLink);
        } else {
            // Updating an existing account
            account.socialMediaType = socialMediaLink.socialMediaType;
            account.socialMediaHandle = socialMediaLink.socialMediaHandle;
            account.socialMediaUrl = socialMediaLink.socialMediaUrl;
        }
        this.socialMediaLink = null;
    }
}
