import { Component, OnInit, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { AppConsts } from '@shared/AppConsts';
import { TokenService } from 'abp-ng2-module';


//This is a wrapper around a specific WSYIWYG implementation (froala as of now).
// some patterns taken from docs: https://github.com/froala/angular-froala-wysiwyg/blob/master/demo/src/app/froala.component.ts

@Component({
    selector: 'app-wysiwyg',
    templateUrl: './wysiwyg.component.html',
    styleUrls: ['./wysiwyg.component.css'],
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => WysiwygComponent),
            multi: true,
        }]
})
export class WysiwygComponent implements ControlValueAccessor, OnInit {

    @Input() options: any = {};
    @Input() isEmail = false;
    @Input() inline = false;
    @Input() placeholder = 'Type something';

    private defaultOptions = {
        key: 'SB3A11B10C7jC5D4H4G4J2A7C8C4B4D2A-9MFIZJNKLDXIREJI==',
        iconsTemplate: 'font_awesome_5',
        toolbarButtons: ['fullscreen', 'bold', 'italic', 'underline', 'strikeThrough', '|', 'fontFamily', 'fontSize', 'color', '|', 'paragraphFormat', 'align', 'formatOL', 'formatUL', '-', 'insertLink', 'insertImage', 'insertVideo', 'embedly', 'insertFile', 'insertTable', '|', 'specialCharacters', 'insertHR', 'clearFormatting', '|', 'print', 'spellChecker', 'help', 'html', '|', 'undo', 'redo'],
        fontFamily: {
            'Arial,Helvetica,sans-serif': 'Arial',
            'Impact,Charcoal,sans-serif': 'Impact',
            'Tahoma,Geneva,sans-serif': 'Tahoma',
            'Poppins,sans-serif': 'Poppins (Default)',
            'Roboto,Poppins,sans-serif': 'Roboto',
            'Verdana,Geneva,sans-serif': 'Verdana'
        },
        colorsStep: 5,
        colorsText: [
            '#34bfa3', '#ffb822', '#f4516c', '#36a3f7', '#5867dd',
            '#000', '#c4c5d6', '#fff', 'REMOVE'
        ],
        colorsBackground: [
            '#34bfa3', '#ffb822', '#f4516c', '#36a3f7', '#5867dd',
            '#000', '#c4c5d6', '#fff', 'REMOVE'
        ],
        tableColors: [
            '#34bfa3', '#ffb822', '#f4516c', '#36a3f7', '#5867dd',
            '#000', '#c4c5d6', '#fff', 'REMOVE'
        ],
        charCounterCount: false
    };

    private fileUploadOptions = {
        requestHeaders: {
            Authorization: 'Bearer ' + this._tokenService.getToken()
        },
        imageUploadURL: AppConsts.remoteServiceBaseUrl + '/FroalaApi/UploadFile',
        fileUploadURL: AppConsts.remoteServiceBaseUrl + '/FroalaApi/UploadFile',
        videoUploadURL: AppConsts.remoteServiceBaseUrl + '/FroalaApi/UploadFile'
    };

    froalaOptions: any = {};

    model: any;

    // Begin ControlValueAccesor methods.
    onChange = (_) => {};
    onTouched = () => {};
    writeValue(content: any): void {
        this.model = content;
        if (content) {
            setTimeout(() => {
                this.onChange(content);
            });
        }
    }
    registerOnChange(fn: (_: any) => void): void { this.onChange = fn; }
    registerOnTouched(fn: () => void): void { this.onTouched = fn; }
    setDisabledState?(isDisabled: boolean): void {
        //not implemented yet
    }
    // End ControlValueAccesor methods.

    constructor(
        private _tokenService: TokenService) { }

    ngOnInit() {
        Object.assign(this.froalaOptions, this.defaultOptions, this.fileUploadOptions, this.options, {
            placeholderText: this.placeholder,
            events: {
                'initialized': () => {
                    // Force a re-render of the model after initialization
                    const currentContent = this.model;
                    this.model = null;
                    setTimeout(() => {
                        this.model = currentContent;
                    });
                }
            }
        });

        if (this.isEmail) {
            Object.assign(this.froalaOptions, {
                useClasses: false,
                fullPage: true
            });
        }

        if (this.inline) {
            Object.assign(this.froalaOptions, {
                toolbarInline: true
            });
        }
    }
}
