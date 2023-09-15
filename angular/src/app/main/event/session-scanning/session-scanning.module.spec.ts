import { SessionScanningModule } from './session-scanning.module';

describe('SessionScanningModule', () => {
  let sessionScanningModule: SessionScanningModule;

  beforeEach(() => {
    sessionScanningModule = new SessionScanningModule();
  });

  it('should create an instance', () => {
    expect(sessionScanningModule).toBeTruthy();
  });
});
