import { Component, Input, OnInit, OnChanges, SimpleChanges, Injector } from '@angular/core';
import {
    ShowAppExhibitorDto,
} from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { IAjaxResponse } from 'abp-ng2-module';
import { TokenService } from 'abp-ng2-module';
import { AppConsts } from '@shared/AppConsts';
import { FileUploader, FileUploaderOptions } from 'ng2-file-upload';

@Component({
    selector: 'show-app-exhibitor',
    templateUrl: './show-app-exhibitor.component.html',
    styleUrls: ['./show-app-exhibitor.component.css'],
})
export class ShowAppExhibitorComponent extends AppComponentBase implements OnInit, OnChanges {
    @Input() showAppExhibitor: ShowAppExhibitorDto;
    @Input() exhibitorId: string;
    @Input() eventId: number;

    logoUploader: FileUploader;

    constructor(
        injector: Injector,
        private _tokenService: TokenService
    ) {
        super(injector);
    }

    ngOnInit() {
        if (this.exhibitorId && this.eventId) {
            this.initLogoUploader();
        }
    }

    ngOnChanges(changes: SimpleChanges) {
        // Set default isFeatured to false for new companies (when isFeatured is undefined or null)
        if (this.showAppExhibitor && (this.showAppExhibitor.isFeatured === undefined || this.showAppExhibitor.isFeatured === null)) {
            this.showAppExhibitor.isFeatured = false;
        }

        // Reinitialize logo uploader when exhibitorId or eventId changes
        if (this.exhibitorId && this.eventId && !this.logoUploader) {
            this.initLogoUploader();
        } else if (this.logoUploader && this.exhibitorId && this.eventId) {
            // Update URL if it changed
            let url = AppConsts.remoteServiceBaseUrl + '/api/services/app/ShowApp/UploadExhibitorLogo?id=' + this.exhibitorId + '&eventId=' + this.eventId;
            if (this.appSession.tenantId) {
                url += '&tenantId=' + this.appSession.tenantId;
            }
            this.logoUploader.options.url = url;
            
            // Also update auth token if it changed
            const token = this._tokenService.getToken();
            if (token) {
                this.logoUploader.options.authToken = 'Bearer ' + token;
            } else {
                // Remove authToken for unauthenticated users
                delete this.logoUploader.options.authToken;
            }
        }
    }

    initLogoUploader(): void {
        if (!this.exhibitorId || !this.eventId) {
            return;
        }

        // Build URL - only include tenantId if user is authenticated
        let url = AppConsts.remoteServiceBaseUrl + '/api/services/app/ShowApp/UploadExhibitorLogo?id=' + this.exhibitorId + '&eventId=' + this.eventId;
        if (this.appSession.tenantId) {
            url += '&tenantId=' + this.appSession.tenantId;
        }

        this.logoUploader = new FileUploader({
            url: url,
            itemAlias: 'image', // Set form field name to match backend parameter
            allowedFileType: ['image']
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
                if (ajaxResponse.result && this.showAppExhibitor) {
                    // Add cache-busting parameter to force image refresh
                    const timestamp = new Date().getTime();
                    const separator = ajaxResponse.result.includes('?') ? '&' : '?';
                    this.showAppExhibitor.logoURL = ajaxResponse.result + separator + 'v=' + timestamp;
                }
            } else {
                this.message.error(ajaxResponse.error.message);
            }
        };

        const uploaderOptions: FileUploaderOptions = {};
        const token = this._tokenService.getToken();
        // Only set authToken if user is authenticated
        if (token) {
            uploaderOptions.authToken = 'Bearer ' + token;
        }
        uploaderOptions.removeAfterUpload = true;
        this.logoUploader.setOptions(uploaderOptions);
    }

    uploadLogo(): void {
        if (!this.logoUploader || this.logoUploader.queue.length === 0) {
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
                    this.message.error('Image must be exactly 400x400 pixels. Current dimensions: ' + img.width + 'x' + img.height);
                    this.logoUploader.clearQueue();
                    return;
                }

                // Check DPI by reading file metadata
                this.checkImageDPI(file).then(dpi => {
                    if (dpi && dpi !== 72) {
                        this.message.error('Image must have 72 DPI. Current DPI: ' + dpi);
                        this.logoUploader.clearQueue();
                        return;
                    }

                    // All validations passed, proceed with upload
                    this.logoUploader.uploadAll();
                }).catch(() => {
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

    clearLogo(): void {
        this.message.confirm(
            this.l('AreYouSureToClearLogo'),
            this.l('AreYouSure'),
            (isConfirmed) => {
                if (isConfirmed && this.showAppExhibitor) {
                    this.showAppExhibitor.logoURL = null;
                    this.notify.info(this.l('ClearedSuccessfully'));
                }
            }
        );
    }

    canSetFeaturedCompany(): boolean {
        return this.isGranted('Pages.Tenant.Event.ShowApp.FeatureExhibitors');
    }

    canEditShowApp(): boolean {
        return this.isGranted('Pages.Tenant.Event.ShowApp.Edit');
    }
}
