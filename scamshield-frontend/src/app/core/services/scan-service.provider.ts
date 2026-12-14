import { Provider } from '@angular/core';
import { SCAN_SERVICE } from './scan.service';
import { MockScanService } from './mock-scan.service';
import { ApiScanService } from './api-scan.service';
import { environment } from '../../../environments/environment';

export const scanServiceProvider: Provider = {
  provide: SCAN_SERVICE,
  useClass: environment.useMockApi ? MockScanService : ApiScanService,
};
