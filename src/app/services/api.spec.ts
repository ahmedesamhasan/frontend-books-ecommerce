
import { ApiService } from './api';

describe('ApiService', () => {
  let service: ApiService;

  beforeEach(() => {
    service = new ApiService(null as any);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
