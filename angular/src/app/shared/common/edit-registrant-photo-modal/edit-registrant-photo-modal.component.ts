import { IAjaxResponse } from 'abp-ng2-module';
import { TokenService } from 'abp-ng2-module';
import { Component, Injector, ViewChild, ChangeDetectionStrategy, forwardRef } from '@angular/core';
import { AppConsts } from '@shared/AppConsts';
import { AppComponentBase } from '@shared/common/app-component-base';
import { FileUploader, FileUploaderOptions, FileItem } from 'ng2-file-upload';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { WebcamInitError, WebcamImage, WebcamUtil } from 'ngx-webcam';
import { Subject, Observable } from 'rxjs';

@Component({
    selector: 'edit-registrant-photo-modal',
    templateUrl: './edit-registrant-photo-modal.component.html',
    styleUrls: ['./edit-registrant-photo-modal.component.css'],
    changeDetection: ChangeDetectionStrategy.Default, //for modal active flag
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => EditRegistrantPhotoModalComponent),
            multi: true,
        }
    ]
})
export class EditRegistrantPhotoModalComponent extends AppComponentBase implements ControlValueAccessor {

    @ViewChild('changePhotoModal', { static: true }) modal: ModalDirective;

    public active = false;
    public uploader: FileUploader;
    public temporaryPictureUrl: string;
    public saving = false;

    public maxProfilPictureBytesUserFriendlyValue = 5;
    private _uploaderOptions: FileUploaderOptions = {url:''};

    imageChangedEvent: any = '';

    cropping = false;

    constructor(
        injector: Injector,
        private _tokenService: TokenService
    ) {
        super(injector);
    }

    onChange;
    onTouched;

    writeValue(value: string): void {
        //nothing yet
    }
    registerOnChange(fn: any): void {
        this.onChange = fn;
    }
    registerOnTouched(fn: any): void {
        this.onTouched = fn;
    }
    setDisabledState?(isDisabled: boolean): void {
        //nothing
    }


    initializeModal(): void {
        this.active = true;
        this.temporaryPictureUrl = '';
        this.cropping = false;
        this.showWebcam = false;
        this.initFileUploader();
    }

    show(): void {
        this.initializeModal();
        this.modal.show();
    }

    close(): void {
        this.active = false;
        this.imageChangedEvent = '';
        this.uploader.clearQueue();
        this.modal.hide();
        this.onTouched();
    }

    reset() {
        this.imageChangedEvent = null;
        this.webcamImage = null;
        this.cropping = false;
        this.showWebcam = false;
    }

    fileChangeEvent(event: any): void {
        if (event.target.files[0].size > 5242880) { //5MB
            this.message.warn(this.l('ProfilePicture_Warn_SizeLimit', this.maxProfilPictureBytesUserFriendlyValue));
            return;
        }

        this.imageChangedEvent = event;

        this.cropping = true;
    }

    imageCroppedFile(file: File) {
        let files: File[] = [file];
        this.uploader.clearQueue();
        this.uploader.addToQueue(files);
    }

    initFileUploader(): void {
        this.uploader = new FileUploader({ url: AppConsts.remoteServiceBaseUrl + '/RegistrantFileUpload/UploadPhoto' });
        this._uploaderOptions.autoUpload = false;
        this._uploaderOptions.authToken = 'Bearer ' + this._tokenService.getToken();
        this._uploaderOptions.removeAfterUpload = true;
        this.uploader.onAfterAddingFile = (file) => {
            file.withCredentials = false;
        };

        this.uploader.onBuildItemForm = (fileItem: FileItem, form: any) => {
            form.append('FileType', fileItem.file.type);
            form.append('FileName', 'Photo');
        };

        this.uploader.onSuccessItem = (item, response, status) => {
            const resp = <IAjaxResponse>JSON.parse(response);
            if (resp.success) {
                let binaryObjectId = resp.result;
                this.onChange(binaryObjectId.toString());
                this.close();
            } else {
                this.message.error(resp.error.message);
            }
        };

        this.uploader.setOptions(this._uploaderOptions);
    }

    save(): void {
        this.uploader.uploadAll();
    }

    //Webcam
    // from https://www.npmjs.com/package/ngx-webcam
    // adapted from this code https://github.com/basst314/ngx-webcam-demo/blob/master/src/app/app.component.ts

    // toggle webcam on/off 
    public showWebcam = false;
    public allowCameraSwitch = true;
    public multipleWebcamsAvailable = false;
    public deviceId: string;
    public videoOptions: MediaTrackConstraints = {
        // width: {ideal: 1024},
        // height: {ideal: 576}
    };
    public errors: WebcamInitError[] = [];

    // latest snapshot
    public webcamImage: WebcamImage = null;

    // webcam snapshot trigger
    private trigger: Subject<void> = new Subject<void>();
    // switch to next / previous / specific webcam; true/false: forward/backwards, string: deviceId
    private nextWebcam: Subject<boolean | string> = new Subject<boolean | string>();

    public triggerSnapshot(): void {
        this.trigger.next();
    }

    public toggleWebcam(): void {
        if (this.showWebcam) {
            this.showWebcam = false;
        } else {
            WebcamUtil.getAvailableVideoInputs()
                .then((mediaDevices: MediaDeviceInfo[]) => {
                    this.multipleWebcamsAvailable = mediaDevices && mediaDevices.length > 1;
                    this.showWebcam = true;
                });
        }
    }

    public handleInitError(error: WebcamInitError): void {
        this.errors.push(error);
        if (error.mediaStreamError && error.mediaStreamError.name === "NotAllowedError") {
            this.message.warn("Camera access was not allowed by your browser!")
            console.warn("Camera access was not allowed by user!");
        }
    }

    public showNextWebcam(directionOrDeviceId: boolean | string): void {
        // true => move forward through devices
        // false => move backwards through devices
        // string => move to device with given deviceId
        this.nextWebcam.next(directionOrDeviceId);
    }

    public handleImage(webcamImage: WebcamImage): void {
        console.info('received webcam image', webcamImage);
        this.webcamImage = webcamImage;
        this.showWebcam = false;
        this.cropping = true;
    }

    public cameraWasSwitched(deviceId: string): void {
        console.log('active device: ' + deviceId);
        this.deviceId = deviceId;
    }

    public get triggerObservable(): Observable<void> {
        return this.trigger.asObservable();
    }

    public get nextWebcamObservable(): Observable<boolean | string> {
        return this.nextWebcam.asObservable();
    }

}
