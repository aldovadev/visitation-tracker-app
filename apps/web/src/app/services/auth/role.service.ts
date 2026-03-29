import { Injectable } from '@angular/core';
import { DecodedToken, UserInfo } from '../../models/auth.model';

@Injectable({ providedIn: 'root' })
export class RoleService {
  getDecodedToken(): DecodedToken {
    const jwt = localStorage.getItem('token') || '';
    const payload = jwt.split('.')[1];
    return JSON.parse(atob(payload));
  }

  getUserInfo(): UserInfo {
    return this.getDecodedToken().userInfo;
  }

  hasRequiredRole(userRole: string, requiredRole: string | string[]): boolean {
    if (Array.isArray(requiredRole)) {
      return requiredRole.includes(userRole);
    }
    return userRole === requiredRole;
  }

  getUserRole(): string {
    return this.getUserInfo().userRole;
  }

  isAdmin(): boolean {
    return this.getUserRole() === 'Admin';
  }
}
