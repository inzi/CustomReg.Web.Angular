import { Injectable } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { Observable, combineLatest } from 'rxjs';

import { FormRendererService } from './form-renderer.service';
import { RenderedForm } from './rendered-form';

import * as _ from 'lodash';

@Injectable()
export class TitleAndMetaService {

    constructor(
        private _formRendererService: FormRendererService,
        private titleService: Title,
        private meta: Meta,
        private route: ActivatedRoute
    ) {
        this._formRendererService.renderedForm$
            .subscribe(form => {
                let isFormPreviewOnBackend = this.route.snapshot.url.some(x => x.path === 'preview');
                if (!isFormPreviewOnBackend) {
                    this.setTitle(form.eventName + ' | Registration');
                    this.setMeta();
                }
            });
    }

    setTitle(title: string): void {
        this.titleService.setTitle(title);
        this.meta.updateTag(
            { property: 'og:title', content: title },
            `property='og:title'`
        );
    }
    setMeta(): void {
        let description = 'Event Registration by CustomReg.com';
        this.meta.updateTag(
            { name: 'description', content: description },
            `name='description'`
        );
        this.meta.updateTag(
            { property: 'og:description', content: description },
            `property='og:description'`
        );
    }

}
