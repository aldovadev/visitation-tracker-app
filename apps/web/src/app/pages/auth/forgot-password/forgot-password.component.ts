import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideMail } from '@ng-icons/lucide';
import { NotificationService } from '../../../services/notification/notification.service';

@Component({
  selector: 'app-forgot-password',
  imports: [
    RouterLink, ReactiveFormsModule,
    ...HlmButtonImports, ...HlmCardImports, HlmInput, HlmLabel, NgIcon,
  ],
  viewProviders: [provideIcons({ lucideArrowLeft, lucideMail })],
  template: `
    <div class="mx-auto flex min-h-[70vh] max-w-sm items-center justify-center px-4 py-12 sm:px-6">
      <div class="w-full">
        <div class="mb-8 text-center">
          <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <ng-icon name="lucideMail" class="h-7 w-7 text-primary"></ng-icon>
          </div>
          <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">Reset Password</h1>
          <p class="mt-1 text-sm text-muted-foreground">Enter your email and we will send reset instructions</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div hlmCard>
            <div hlmCardContent class="space-y-4 pt-6">
              <div>
                <label hlmLabel for="email">Email</label>
                <input hlmInput id="email" formControlName="email" type="email" placeholder="you@company.com" class="mt-1.5" />
              </div>
            </div>
            <div hlmCardFooter class="flex-col gap-3">
              <button hlmBtn type="submit" class="w-full" [disabled]="form.invalid">
                Send Reset Link
              </button>
              <a routerLink="/login" hlmBtn variant="ghost" class="w-full gap-2">
                <ng-icon name="lucideArrowLeft" class="h-4 w-4"></ng-icon>
                Back to Login
              </a>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ForgotPasswordComponent {
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private notify = inject(NotificationService);

  form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.notify.info('Password reset is not yet available. Please contact your administrator.');
    this.router.navigate(['/login']);
  }
}
