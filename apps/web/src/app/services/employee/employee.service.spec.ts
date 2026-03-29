import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { EmployeeService } from './employee.service';
import { environment } from '../../../environments/environment';

describe('EmployeeService', () => {
  let service: EmployeeService;
  let httpSpy: jest.Mocked<Pick<HttpClient, 'get' | 'post' | 'delete' | 'patch'>>;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('token', 'authtoken');
    httpSpy = {
      get: jest.fn().mockReturnValue(of({})),
      post: jest.fn().mockReturnValue(of({})),
      delete: jest.fn().mockReturnValue(of({})),
      patch: jest.fn().mockReturnValue(of({})),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: HttpClient, useValue: httpSpy }],
    });
    service = TestBed.inject(EmployeeService);
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getEmployee', () => {
    it('should GET /employee/:companyId', () => {
      httpSpy.get.mockReturnValue(of({ data: [] }));
      service.getEmployee('c1').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/employee/c1`,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('getEmployeeProfile', () => {
    it('should GET /employee/profile/:id', () => {
      httpSpy.get.mockReturnValue(of({ data: {} }));
      service.getEmployeeProfile('e1').subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/employee/profile/e1`,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('createEmployee', () => {
    it('should POST to /employee', () => {
      const payload = {
        name: 'Jane', email: 'j@e.com', phoneNumber: '123',
        gender: 'Female', position: 'Dev', address: 'Addr',
        companyId: 'c1', employeeId: 'emp1',
      };
      service.createEmployee(payload).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/employee`,
        payload,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('deleteEmployee', () => {
    it('should DELETE /employee/:id', () => {
      service.deleteEmployee('e1').subscribe();
      expect(httpSpy.delete).toHaveBeenCalledWith(
        `${environment.baseURL}/employee/e1`,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('editEmployee', () => {
    it('should PATCH /employee/:id', () => {
      const payload = {
        name: 'Jane', email: 'j@e.com', phoneNumber: '123',
        gender: 'Female', position: 'Dev', address: 'Addr',
        companyId: 'c1', employeeId: 'emp1',
      };
      service.editEmployee('e1', payload).subscribe();
      expect(httpSpy.patch).toHaveBeenCalledWith(
        `${environment.baseURL}/employee/e1`,
        payload,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('uploadImage', () => {
    it('should POST FormData to /employee/upload/:id', () => {
      const formData = new FormData();
      service.uploadImage('e1', formData).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/employee/upload/e1`,
        formData,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });
});
