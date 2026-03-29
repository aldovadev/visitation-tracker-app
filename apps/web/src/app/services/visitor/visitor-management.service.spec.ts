import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { VisitorManagementService } from './visitor-management.service';
import { environment } from '../../../environments/environment';

describe('VisitorManagementService', () => {
  let service: VisitorManagementService;
  let httpSpy: jest.Mocked<Pick<HttpClient, 'get' | 'put' | 'delete' | 'patch'>>;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('token', 'authtoken');
    httpSpy = {
      get: jest.fn().mockReturnValue(of({})),
      put: jest.fn().mockReturnValue(of({})),
      delete: jest.fn().mockReturnValue(of({})),
      patch: jest.fn().mockReturnValue(of({})),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: HttpClient, useValue: httpSpy }],
    });
    service = TestBed.inject(VisitorManagementService);
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getVisitor', () => {
    it('should GET visitors by status', () => {
      httpSpy.get.mockReturnValue(of({ data: [] }));
      service.getVisitor('Incoming').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/visitor?status=Incoming`,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('visitorStatus', () => {
    it('should PUT to /visitor/status', () => {
      const payload = { id: 'v1', statusId: 1 };
      service.visitorStatus(payload).subscribe();
      expect(httpSpy.put).toHaveBeenCalledWith(
        `${environment.baseURL}/visitor/status`,
        payload,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('deleteVisitor', () => {
    it('should DELETE /visitor/:id', () => {
      service.deleteVisitor('v1').subscribe();
      expect(httpSpy.delete).toHaveBeenCalledWith(
        `${environment.baseURL}/visitor/v1`,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('getStatusId', () => {
    it('should GET /option/visit-status', () => {
      httpSpy.get.mockReturnValue(of({ data: [] }));
      service.getStatusId().subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/option/visit-status`,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('trackVisitorProfile', () => {
    it('should GET /visitor/profile/:id', () => {
      httpSpy.get.mockReturnValue(of({ data: {} }));
      service.getVisitorProfile('v1').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/visitor/profile/v1`,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('getVisitorImage', () => {
    it('should GET image URL as blob', () => {
      const blob = new Blob(['img']);
      httpSpy.get.mockReturnValue(of(blob));
      service.getVisitorImage('http://example.com/img.jpg').subscribe((res) => {
        expect(res).toBeTruthy();
      });
      expect(httpSpy.get).toHaveBeenCalledWith(
        'http://example.com/img.jpg',
        expect.objectContaining({ responseType: 'blob' }),
      );
    });
  });

  describe('updateVisitor', () => {
    it('should PATCH /visitor/detail/:id', () => {
      const payload = {
        name: 'John', email: 'j@e.com', phoneNumber: '123',
        gender: 'Male', address: 'Addr', destinationId: 'd1',
        startDate: '2026-01-01', endDate: '2026-01-02', visitReason: 'Meeting',
      };
      service.updateVisitor(payload, 'v1').subscribe();
      expect(httpSpy.patch).toHaveBeenCalledWith(
        `${environment.baseURL}/visitor/detail/v1`,
        payload,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });
});
