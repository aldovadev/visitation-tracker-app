import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layouts/public-layout.component').then(m => m.PublicLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
      { path: 'visitor', loadComponent: () => import('./pages/visitor/registration/registration.component').then(m => m.RegistrationComponent) },
      { path: 'visitor/otp', loadComponent: () => import('./pages/visitor/otp/otp.component').then(m => m.OtpComponent) },
      { path: 'visitor/uploads', loadComponent: () => import('./pages/visitor/upload/upload.component').then(m => m.UploadComponent) },
      { path: 'visitor/track', loadComponent: () => import('./pages/visitor/track/track.component').then(m => m.TrackComponent) },
      { path: 'login', loadComponent: () => import('./pages/auth/login/login.component').then(m => m.LoginComponent) },
      { path: 'login/forget-password', loadComponent: () => import('./pages/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },
    ],
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./layouts/operator-layout.component').then(m => m.OperatorLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      {
        path: 'visitor-management',
        loadComponent: () => import('./pages/management/visitors/visitors.component').then(m => m.VisitorsComponent),
        canActivate: [roleGuard],
        data: { role: ['Admin', 'Company'] },
      },
      {
        path: 'employee-management',
        loadComponent: () => import('./pages/management/employees/employees.component').then(m => m.EmployeesComponent),
        canActivate: [roleGuard],
        data: { role: ['Admin', 'Company'] },
      },
      {
        path: 'camera-management',
        loadComponent: () => import('./pages/management/camera/camera.component').then(m => m.CameraComponent),
        canActivate: [roleGuard],
        data: { role: ['Admin', 'Company'] },
      },
      {
        path: 'user-management',
        loadComponent: () => import('./pages/management/users/users.component').then(m => m.UsersComponent),
        canActivate: [roleGuard],
        data: { role: ['Admin'] },
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
