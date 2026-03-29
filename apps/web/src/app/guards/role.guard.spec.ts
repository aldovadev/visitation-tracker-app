import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { roleGuard } from './role.guard';
import { RoleService } from '../services/auth/role.service';
import { NotificationService } from '../services/notification/notification.service';

describe('roleGuard', () => {
  let roleService: jest.Mocked<Pick<RoleService, 'getUserRole' | 'hasRequiredRole'>>;
  let router: jest.Mocked<Pick<Router, 'navigate'>>;
  let notify: jest.Mocked<Pick<NotificationService, 'error'>>;

  function runGuard(requiredRole: string | string[]): boolean {
    const route = { data: { role: requiredRole } } as unknown as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => roleGuard(route, {} as any)) as boolean;
  }

  beforeEach(() => {
    roleService = { getUserRole: jest.fn(), hasRequiredRole: jest.fn() };
    router = { navigate: jest.fn() };
    notify = { error: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        { provide: RoleService, useValue: roleService },
        { provide: Router, useValue: router },
        { provide: NotificationService, useValue: notify },
      ],
    });
  });

  it('should allow when user has required role', () => {
    roleService.getUserRole.mockReturnValue('Admin');
    roleService.hasRequiredRole.mockReturnValue(true);
    expect(runGuard('Admin')).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should deny and redirect when user lacks role', () => {
    roleService.getUserRole.mockReturnValue('User');
    roleService.hasRequiredRole.mockReturnValue(false);
    expect(runGuard('Admin')).toBe(false);
    expect(notify.error).toHaveBeenCalledWith('You have no permission!');
    expect(router.navigate).toHaveBeenCalledWith(['/dashboard']);
  });

  it('should work with array of roles', () => {
    roleService.getUserRole.mockReturnValue('Admin');
    roleService.hasRequiredRole.mockReturnValue(true);
    expect(runGuard(['Admin', 'SuperAdmin'])).toBe(true);
  });
});
