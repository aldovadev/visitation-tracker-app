import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';
import { NotificationService } from '../services/notification/notification.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotificationService);

  if (authService.isAuthenticated()) {
    return true;
  }

  notify.warning('Please sign in');
  const returnUrl = state.url.split('?')[0] || state.url;
  router.navigate(['/login'], { queryParams: { returnUrl } });
  return false;
};
