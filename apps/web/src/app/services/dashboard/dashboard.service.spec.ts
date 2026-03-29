import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { DashboardService } from './dashboard.service';
import { environment } from '../../../environments/environment';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpSpy: jest.Mocked<Pick<HttpClient, 'get' | 'post'>>;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('token', 'authtoken');
    httpSpy = {
      get: jest.fn().mockReturnValue(of({})),
      post: jest.fn().mockReturnValue(of({})),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: HttpClient, useValue: httpSpy }],
    });
    service = TestBed.inject(DashboardService);
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('addCompany', () => {
    it('should POST to /user', () => {
      const payload = {
        companyName: 'ACME', email: 'a@a.com', password: 'pass',
        phoneNumber: '123', address: 'Addr', serviceId: 1,
        status: 'active', userRole: 'Admin',
      };
      service.addCompany(payload).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/user`,
        payload,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('getCompany', () => {
    it('should GET /user', () => {
      httpSpy.get.mockReturnValue(of({ data: [] }));
      service.getCompany().subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/user`,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });
});
