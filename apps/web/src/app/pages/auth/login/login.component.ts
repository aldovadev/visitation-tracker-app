import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmCheckboxImports } from '@spartan-ng/helm/checkbox';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff, lucideLogIn, lucideShield, lucideLayoutDashboard, lucideCamera, lucideBuilding2 } from '@ng-icons/lucide';
import { AuthService } from '../../../services/auth/auth.service';
import { NotificationService } from '../../../services/notification/notification.service';
import { LogoComponent } from '../../../components/shared/logo.component';

@Component({
  selector: 'app-login',
  imports: [
    RouterLink, ReactiveFormsModule,
    ...HlmButtonImports, ...HlmCardImports, HlmInput, HlmLabel,
    ...HlmCheckboxImports, NgIcon, LogoComponent,
  ],
  viewProviders: [provideIcons({ lucideEye, lucideEyeOff, lucideLogIn, lucideShield, lucideLayoutDashboard, lucideCamera, lucideBuilding2 })],
  template: `
    <div class="mx-auto flex min-h-[80vh] max-w-md items-center justify-center px-4 py-12 sm:px-6">
      <div class="w-full">
        <!-- Branded Header -->
        <div class="mb-10 text-center">
          <div class="mb-4 flex justify-center">
            <app-logo [size]="56" />
          </div>
          <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">Welcome to VISITRACK</h1>
          <p class="mt-2 text-sm leading-relaxed text-muted-foreground">
            Secure operator portal for visitor management,<br>identity verification, and real-time tracking.
          </p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div hlmCard>
            <div hlmCardContent class="space-y-4 pt-6">
              <div>
                <label hlmLabel for="email">Email</label>
                <input hlmInput id="email" formControlName="email" type="email" placeholder="you@company.com" class="mt-1.5" />
              </div>
              <div>
                <label hlmLabel for="password">Password</label>
                <div class="relative mt-1.5">
                  <input hlmInput id="password" formControlName="password"
                    [type]="showPassword() ? 'text' : 'password'" placeholder="Enter your password" class="w-full pr-10" />
                  <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    (click)="showPassword.set(!showPassword())">
                    <ng-icon [name]="showPassword() ? 'lucideEyeOff' : 'lucideEye'" class="h-4 w-4"></ng-icon>
                  </button>
                </div>
              </div>
              <div class="flex items-center justify-between">
                <label class="flex items-center gap-2 text-sm">
                  <hlm-checkbox formControlName="remember"></hlm-checkbox>
                  Remember me
                </label>
                <a routerLink="/login/forget-password" class="text-sm text-primary hover:underline">Forgot password?</a>
              </div>
            </div>
            <div hlmCardFooter class="flex-col gap-3">
              <button hlmBtn type="submit" class="w-full gap-2" [disabled]="form.invalid || submitting()">
                @if (submitting()) {
                  Signing in...
                } @else {
                  <ng-icon name="lucideLogIn" class="h-4 w-4"></ng-icon>
                  Sign In
                }
              </button>
            </div>
          </div>
        </form>

        <!-- Feature Highlights -->
        <div class="mt-8 grid grid-cols-3 gap-4">
          <div class="flex flex-col items-center gap-1.5 text-center">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <ng-icon name="lucideLayoutDashboard" class="h-4 w-4 text-primary"></ng-icon>
            </div>
            <span class="text-xs text-muted-foreground">Live Dashboard</span>
          </div>
          <div class="flex flex-col items-center gap-1.5 text-center">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <ng-icon name="lucideCamera" class="h-4 w-4 text-primary"></ng-icon>
            </div>
            <span class="text-xs text-muted-foreground">Face Recognition</span>
          </div>
          <div class="flex flex-col items-center gap-1.5 text-center">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <ng-icon name="lucideBuilding2" class="h-4 w-4 text-primary"></ng-icon>
            </div>
            <span class="text-xs text-muted-foreground">Multi-Company</span>
          </div>
        </div>

        <!-- Trust + Links -->
        <div class="mt-6 space-y-3 text-center">
          <div class="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <ng-icon name="lucideShield" class="h-3.5 w-3.5"></ng-icon>
            Secured with end-to-end encryption
          </div>
          <p class="text-sm text-muted-foreground">
            Need to register a visit?
            <a routerLink="/visitor" class="font-medium text-primary hover:underline">Register here</a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notify = inject(NotificationService);

  showPassword = signal(false);
  submitting = signal(false);

  form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    remember: [false],
  });

  constructor() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.submitting.set(true);

    const { email, password, remember } = this.form.value;
    this.authService.login({ email, password }).subscribe({
      next: (res: any) => {
        this.authService.setToken(res.accessToken);
        if (remember) {
          localStorage.setItem('remember', 'true');
        }
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.submitting.set(false);
        this.notify.error('Invalid email or password');
      },
    });
  }
}
