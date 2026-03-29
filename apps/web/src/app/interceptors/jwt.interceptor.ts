import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { switchMap, catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth/auth.service';
import { RoleService } from '../services/auth/role.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const roleService = inject(RoleService);

  const token = authService.getToken();
  if (!token) return next(req);

  try {
    const decoded = roleService.getDecodedToken();
    const now = Date.now() / 1000;
    const threshold = 25 * 60;

    if (decoded.exp - now < threshold) {
      return authService.refreshToken().pipe(
        switchMap((response: unknown) => {
          const newToken = (response as { token: string }).token;
          if (newToken) authService.setToken(newToken);
          const authReq = req.clone({
            setHeaders: { Authorization: `Bearer ${newToken || token}` },
          });
          return next(authReq);
        }),
        catchError((error) => throwError(() => error)),
      );
    }
  } catch {
    // token decode failed, proceed without refresh
  }

  return next(req);
};
