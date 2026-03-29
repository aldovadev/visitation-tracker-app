import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { OptionService } from './option.service';
import { environment } from '../../../environments/environment';

describe('OptionService', () => {
  let service: OptionService;
  let httpSpy: jest.Mocked<Pick<HttpClient, 'get'>>;

  beforeEach(() => {
    httpSpy = {
      get: jest.fn().mockReturnValue(of({})),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: HttpClient, useValue: httpSpy }],
    });
    service = TestBed.inject(OptionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('companyOption', () => {
    it('should GET /option/company', () => {
      const mockRes = { data: [{ id: '1', companyName: 'ACME' }] };
      httpSpy.get.mockReturnValue(of(mockRes));
      service.companyOption().subscribe((res) => {
        expect(res).toEqual(mockRes);
      });
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/option/company`,
      );
    });
  });
});
