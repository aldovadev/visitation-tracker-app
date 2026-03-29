import { TestBed } from '@angular/core/testing';
import { HttpRequest, HttpHandlerFn, HttpResponse, HttpEvent } from '@angular/common/http';
import { of, Observable } from 'rxjs';
import { jwtInterceptor } from './jwt.interceptor';
import { AuthService } from '../services/auth/auth.service';
import { RoleService } from '../services/auth/role.service';

describe('jwtInterceptor', () => {
  let authService: jest.Mocked<Pick<AuthService, 'getToken' | 'setToken' | 'refreshToken'>>;
  let roleService: jest.Mocked<Pick<RoleService, 'getDecodedToken'>>;
  let mockNext: HttpHandlerFn;

  beforeEach(() => {
    authService = {
      getToken: jest.fn(),
      setToken: jest.fn(),
      refreshToken: jest.fn(),
    };
    roleService = { getDecodedToken: jest.fn() };

    mockNext = jest.fn((req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> =>
      of(new HttpResponse({ body: { ok: true } })),
    );

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: RoleService, useValue: roleService },
      ],
    });
  });

  function runInterceptor(req?: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    const request = req || new HttpRequest('GET', '/api/test');
    return TestBed.runInInjectionContext(() => jwtInterceptor(request, mockNext));
  }

  it('should pass through when no token', () => {
    authService.getToken.mockReturnValue(null);
    runInterceptor().subscribe();
    expect(mockNext).toHaveBeenCalled();
  });

  it('should proceed without refresh when token is fresh', () => {
    authService.getToken.mockReturnValue('tok');
    roleService.getDecodedToken.mockReturnValue({
      exp: Date.now() / 1000 + 3600,
      iat: 0,
      userInfo: { companyName: 'X', email: 'x@x', userRole: 'Admin', id: '1' },
    });
    runInterceptor().subscribe();
    expect(authService.refreshToken).not.toHaveBeenCalled();
    expect(mockNext).toHaveBeenCalled();
  });

  it('should refresh token when close to expiry', () => {
    authService.getToken.mockReturnValue('oldtok');
    roleService.getDecodedToken.mockReturnValue({
      exp: Date.now() / 1000 + 300, // 5 min left, below 25min threshold
      iat: 0,
      userInfo: { companyName: 'X', email: 'x@x', userRole: 'Admin', id: '1' },
    });
    authService.refreshToken.mockReturnValue(of({ token: 'newtok' }));

    runInterceptor().subscribe();

    expect(authService.refreshToken).toHaveBeenCalled();
    expect(authService.setToken).toHaveBeenCalledWith('newtok');
    const passedReq = (mockNext as jest.Mock).mock.calls[0][0] as HttpRequest<unknown>;
    expect(passedReq.headers.get('Authorization')).toBe('Bearer newtok');
  });

  it('should handle decode failure gracefully', () => {
    authService.getToken.mockReturnValue('tok');
    roleService.getDecodedToken.mockImplementation(() => {
      throw new Error('bad token');
    });
    runInterceptor().subscribe();
    expect(mockNext).toHaveBeenCalled();
  });
});
