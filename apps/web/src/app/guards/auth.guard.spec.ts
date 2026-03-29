import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth/auth.service';
import { NotificationService } from '../services/notification/notification.service';

describe('authGuard', () => {
  let authService: jest.Mocked<Pick<AuthService, 'isAuthenticated' | 'getToken' | 'setToken' | 'login' | 'refreshToken' | 'logout'>>;
  let router: jest.Mocked<Pick<Router, 'navigate'>>;
  let notify: jest.Mocked<Pick<NotificationService, 'warning' | 'error' | 'success' | 'info' | 'show'>>;

  function runGuard(url = '/dashboard'): boolean {
    const route = {} as ActivatedRouteSnapshot;
    const state = { url } as RouterStateSnapshot;
    return TestBed.runInInjectionContext(() => authGuard(route, state)) as boolean;
  }

  beforeEach(() => {
    authService = {
      isAuthenticated: jest.fn(),
      getToken: jest.fn(),
      setToken: jest.fn(),
      login: jest.fn(),
      refreshToken: jest.fn(),
      logout: jest.fn(),
    } as any;
    router = { navigate: jest.fn() } as any;
    notify = { warning: jest.fn(), error: jest.fn(), success: jest.fn(), info: jest.fn(), show: jest.fn() } as any;

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
        { provide: NotificationService, useValue: notify },
      ],
    });
  });

  it('should allow access when authenticated', () => {
    authService.isAuthenticated.mockReturnValue(true);
    expect(runGuard()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should deny access and redirect to login when not authenticated', () => {
    authService.isAuthenticated.mockReturnValue(false);
    expect(runGuard('/dashboard')).toBe(false);
    expect(notify.warning).toHaveBeenCalledWith('Please sign in');
    expect(router.navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/dashboard' },
    });
  });

  it('should strip query params from returnUrl', () => {
    authService.isAuthenticated.mockReturnValue(false);
    runGuard('/dashboard?tab=stats');
    expect(router.navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: '/dashboard' },
    });
  });
});
