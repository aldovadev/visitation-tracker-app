import { Component, inject, signal, OnInit, ElementRef, viewChildren } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMailCheck, lucideRefreshCw } from '@ng-icons/lucide';
import { VisitorService } from '../../../services/visitor/visitor.service';
import { NotificationService } from '../../../services/notification/notification.service';

@Component({
  selector: 'app-otp',
  imports: [...HlmButtonImports, ...HlmCardImports, HlmInput, NgIcon],
  viewProviders: [provideIcons({ lucideMailCheck, lucideRefreshCw })],
  template: `
    <div class="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4 py-12 sm:px-6">
      <div hlmCard class="w-full">
        <div hlmCardHeader class="text-center">
          <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <ng-icon name="lucideMailCheck" class="h-7 w-7 text-primary"></ng-icon>
          </div>
          <h2 hlmCardTitle>Verify Your Email</h2>
          <p hlmCardDescription>We sent a 6-digit code to <strong>{{ email() }}</strong></p>
        </div>
        <div hlmCardContent>
          <div class="flex justify-center gap-2">
            @for (i of digits; track i; let idx = $index) {
              <input
                hlmInput
                #otpInput
                type="text"
                maxlength="1"
                class="h-12 w-12 text-center text-lg font-semibold"
                [value]="otpValues()[idx]"
                (input)="onInput(idx, $event)"
                (keydown)="onKeydown(idx, $event)"
                (paste)="onPaste($event)" />
            }
          </div>

          @if (errorMsg()) {
            <p class="mt-3 text-center text-sm text-destructive">{{ errorMsg() }}</p>
          }
        </div>
        <div hlmCardFooter class="flex-col gap-3">
          <button hlmBtn class="w-full" [disabled]="verifying()" (click)="verify()">
            @if (verifying()) {
              Verifying...
            } @else {
              Verify
            }
          </button>
          <button hlmBtn variant="ghost" size="sm" [disabled]="countdown() > 0" (click)="resend()" class="gap-2">
            <ng-icon name="lucideRefreshCw" class="h-4 w-4"></ng-icon>
            @if (countdown() > 0) {
              Resend in {{ countdown() }}s
            } @else {
              Resend Code
            }
          </button>
        </div>
      </div>
    </div>
  `,
})
export class OtpComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private visitorService = inject(VisitorService);
  private notify = inject(NotificationService);

  otpInputs = viewChildren<ElementRef>('otpInput');

  digits = [0, 1, 2, 3, 4, 5];
  otpValues = signal<string[]>(['', '', '', '', '', '']);
  email = signal('');
  verifying = signal(false);
  countdown = signal(0);
  errorMsg = signal('');

  private countdownTimer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.email.set(this.route.snapshot.queryParams['email'] || '');
    if (!this.email()) {
      this.router.navigate(['/visitor']);
      return;
    }
    this.startCountdown(60);
  }

  onInput(idx: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '');
    const values = [...this.otpValues()];
    values[idx] = value ? value[0] : '';
    this.otpValues.set(values);
    input.value = values[idx];

    if (value && idx < 5) {
      this.focusInput(idx + 1);
    }
    if (values.every(v => v) && values.join('').length === 6) {
      this.verify();
    }
  }

  onKeydown(idx: number, event: KeyboardEvent): void {
    if (event.key === 'Backspace' && !this.otpValues()[idx] && idx > 0) {
      this.focusInput(idx - 1);
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').substring(0, 6);
    if (pasted.length === 6) {
      this.otpValues.set(pasted.split(''));
      this.focusInput(5);
      this.verify();
    }
  }

  verify(): void {
    const code = this.otpValues().join('');
    if (code.length !== 6) return;

    this.verifying.set(true);
    this.errorMsg.set('');

    this.visitorService.verifyOTP({ otpCode: code, email: this.email() }).subscribe({
      next: (res: any) => {
        localStorage.setItem('visitToken', res.token);
        localStorage.setItem('expired_at', res.expired_at);

        const visitDetail = localStorage.getItem('visit_detail');
        if (visitDetail) {
          const payload = JSON.parse(visitDetail);
          this.visitorService.createVisitor(payload).subscribe({
            next: (vRes: any) => {
              localStorage.setItem('visitId', vRes.data?.id);
              localStorage.removeItem('visit_detail');
              this.notify.success('Visit request created');
              this.router.navigate(['/visitor/uploads']);
            },
            error: () => {
              this.verifying.set(false);
              this.notify.error('Failed to create visit');
            },
          });
        } else {
          this.router.navigate(['/visitor/uploads']);
        }
      },
      error: () => {
        this.verifying.set(false);
        this.errorMsg.set('Invalid OTP code. Please try again.');
      },
    });
  }

  resend(): void {
    this.visitorService.getOTP(this.email()).subscribe({
      next: () => {
        this.notify.success('New OTP sent');
        this.startCountdown(60);
      },
    });
  }

  private focusInput(idx: number): void {
    const inputs = this.otpInputs();
    if (inputs[idx]) {
      inputs[idx].nativeElement.focus();
    }
  }

  private startCountdown(seconds: number): void {
    this.countdown.set(seconds);
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    this.countdownTimer = setInterval(() => {
      const current = this.countdown();
      if (current <= 1) {
        this.countdown.set(0);
        if (this.countdownTimer) clearInterval(this.countdownTimer);
      } else {
        this.countdown.set(current - 1);
      }
    }, 1000);
  }
}
