import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RoleService } from '../services/auth/role.service';
import { NotificationService } from '../services/notification/notification.service';

export const roleGuard: CanActivateFn = (route) => {
  const roleService = inject(RoleService);
  const router = inject(Router);
  const notify = inject(NotificationService);

  const requiredRole = route.data['role'] as string | string[];
  const userRole = roleService.getUserRole();

  if (roleService.hasRequiredRole(userRole, requiredRole)) {
    return true;
  }

  notify.error('You have no permission!');
  router.navigate(['/dashboard']);
  return false;
};
