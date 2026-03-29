import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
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
    service = TestBed.inject(AuthService);
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('login', () => {
    it('should POST to /auth/login', () => {
      const payload = { email: 'test@test.com', password: 'pass123' };
      httpSpy.post.mockReturnValue(of({ token: 'abc' }));
      service.login(payload).subscribe((res) => {
        expect(res).toEqual({ token: 'abc' });
      });
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/auth/login`,
        payload,
      );
    });
  });

  describe('refreshToken', () => {
    it('should GET /auth/refresh with auth header', () => {
      localStorage.setItem('token', 'mytoken');
      httpSpy.get.mockReturnValue(of({}));
      service.refreshToken().subscribe();
      expect(httpSpy.get).toHaveBeenCalledWith(
        `${environment.baseURL}/auth/refresh`,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('token management', () => {
    it('should set and get token', () => {
      service.setToken('tok123');
      expect(service.getToken()).toBe('tok123');
    });

    it('should return null when no token', () => {
      expect(service.getToken()).toBeNull();
    });

    it('should remove token on logout', () => {
      service.setToken('tok123');
      service.logout();
      expect(service.getToken()).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return false when no token', () => {
      expect(service.isAuthenticated()).toBe(false);
    });

    it('should return true for valid non-expired token', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) + 3600, userInfo: {} };
      const token = `header.${btoa(JSON.stringify(payload))}.signature`;
      service.setToken(token);
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should return false for expired token', () => {
      const payload = { exp: Math.floor(Date.now() / 1000) - 100, userInfo: {} };
      const token = `header.${btoa(JSON.stringify(payload))}.signature`;
      service.setToken(token);
      expect(service.isAuthenticated()).toBe(false);
    });

    it('should return false for malformed token', () => {
      service.setToken('not-a-jwt');
      expect(service.isAuthenticated()).toBe(false);
    });
  });
});
