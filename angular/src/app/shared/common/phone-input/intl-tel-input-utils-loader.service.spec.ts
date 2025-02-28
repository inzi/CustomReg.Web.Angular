import { TestBed } from '@angular/core/testing';

import { IntlTelInputUtilsLoaderService } from './intl-tel-input-utils-loader.service';

xdescribe('IntlTelInputUtilsLoaderService', () => {
    beforeEach(() => TestBed.configureTestingModule({}));

    it('should be created', () => {
        const service: IntlTelInputUtilsLoaderService = TestBed.get(IntlTelInputUtilsLoaderService);
        expect(service).toBeTruthy();
    });
});
