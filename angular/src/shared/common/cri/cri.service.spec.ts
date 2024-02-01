import { TestBed } from '@angular/core/testing';

import { CriService } from './cri.service';

describe('CriService', () => {
  let service: CriService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CriService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
