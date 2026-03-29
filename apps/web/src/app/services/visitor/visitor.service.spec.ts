import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { VisitorService } from './visitor.service';
import { environment } from '../../../environments/environment';

describe('VisitorService', () => {
  let service: VisitorService;
  let httpSpy: jest.Mocked<Pick<HttpClient, 'get' | 'post'>>;

  beforeEach(() => {
    localStorage.clear();
    httpSpy = {
      get: jest.fn().mockReturnValue(of({})),
      post: jest.fn().mockReturnValue(of({})),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: HttpClient, useValue: httpSpy }],
    });
    service = TestBed.inject(VisitorService);
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('createVisitor', () => {
    it('should POST to /visitor/detail with visitToken', () => {
      localStorage.setItem('visitToken', 'vt123');
      const payload = {
        name: 'John', email: 'j@e.com', phoneNumber: '123',
        gender: 'Male', address: 'Addr', destinationId: 'd1',
        startDate: '2026-01-01', endDate: '2026-01-02', visitReason: 'Meeting',
      };
      service.createVisitor(payload).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/visitor/detail`,
        payload,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('getOTP', () => {
    it('should GET /auth/create/otp/:email', () => {
      service.getOTP('test@test.com').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/auth/create/otp/test@test.com`,
      );
    });
  });

  describe('verifyOTP', () => {
    it('should POST to /auth/verify/otp', () => {
      const payload = { email: 'test@test.com', otpCode: '123456' };
      service.verifyOTP(payload).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/auth/verify/otp`,
        payload,
      );
    });
  });

  describe('uploadPicture', () => {
    it('should POST FormData to /visitor/upload/:id', () => {
      localStorage.setItem('visitToken', 'vt123');
      const formData = new FormData();
      service.uploadPicture(formData, 'v1').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/visitor/upload/v1`,
        formData,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('trackVisit', () => {
    it('should GET /visitor/track/:id', () => {
      service.trackVisit('vid1').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/visitor/track/vid1`,
      );
    });
  });
});
