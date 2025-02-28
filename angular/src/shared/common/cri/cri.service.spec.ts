import { TestBed } from '@angular/core/testing';

import { CriService } from './cri.service';

xdescribe('CriService', () => {
    let service: CriService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(CriService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
});
