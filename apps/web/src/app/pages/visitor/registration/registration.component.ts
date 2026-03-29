import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { BrnSelectImports } from '@spartan-ng/brain/select';
import { HlmFormFieldImports } from '@spartan-ng/helm/form-field';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideArrowRight, lucideCalendar, lucideClock } from '@ng-icons/lucide';
import { VisitorService } from '../../../services/visitor/visitor.service';
import { OptionService } from '../../../services/option/option.service';
import { NotificationService } from '../../../services/notification/notification.service';

interface CompanyOption {
  id: string;
  companyName: string;
}

@Component({
  selector: 'app-registration',
  imports: [
    RouterLink, ReactiveFormsModule,
    ...HlmButtonImports, ...HlmCardImports, HlmInput, HlmLabel,
    ...HlmSelectImports, ...BrnSelectImports, ...HlmFormFieldImports, NgIcon,
  ],
  viewProviders: [provideIcons({ lucideArrowLeft, lucideArrowRight, lucideCalendar, lucideClock })],
  template: `
    <div class="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div class="mb-8">
        <a routerLink="/" hlmBtn variant="ghost" size="sm" class="mb-4 gap-2">
          <ng-icon name="lucideArrowLeft" class="h-4 w-4"></ng-icon>
          Back
        </a>
        <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">Register Your Visit</h1>
        <p class="mt-1 text-sm text-muted-foreground">Fill in your details to schedule a visit</p>
      </div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
        <div hlmCard>
          <div hlmCardHeader>
            <h3 hlmCardTitle>Personal Information</h3>
          </div>
          <div hlmCardContent class="space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <hlm-form-field>
                <label hlmLabel>First Name *</label>
                <input hlmInput formControlName="firstName" placeholder="John" />
              </hlm-form-field>
              <hlm-form-field>
                <label hlmLabel>Last Name</label>
                <input hlmInput formControlName="lastName" placeholder="Doe" />
              </hlm-form-field>
            </div>
            <hlm-form-field>
              <label hlmLabel>Email *</label>
              <input hlmInput formControlName="email" type="email" placeholder="john@example.com" />
            </hlm-form-field>
            <hlm-form-field>
              <label hlmLabel>Phone Number *</label>
              <input hlmInput formControlName="phoneNumber" placeholder="+62 812 3456 7890" />
            </hlm-form-field>
            <hlm-form-field>
              <label hlmLabel>Address *</label>
              <input hlmInput formControlName="address" placeholder="Your address" />
            </hlm-form-field>
            <div class="space-y-2">
              <label hlmLabel>Gender *</label>
              <hlm-select formControlName="gender" placeholder="Select gender">
                <hlm-select-trigger>
                  <hlm-select-value />
                </hlm-select-trigger>
                <hlm-select-content *hlmSelectPortal>
                  <hlm-select-item value="Male">Male</hlm-select-item>
                  <hlm-select-item value="Female">Female</hlm-select-item>
                </hlm-select-content>
              </hlm-select>
            </div>
          </div>
        </div>

        <div hlmCard>
          <div hlmCardHeader>
            <h3 hlmCardTitle>Visit Details</h3>
          </div>
          <div hlmCardContent class="space-y-4">
            <div class="space-y-2">
              <label hlmLabel>Company Origin</label>
              <hlm-select formControlName="companyOrigin" placeholder="Select company (optional)" [itemToString]="companyToString">
                <hlm-select-trigger>
                  <hlm-select-value />
                </hlm-select-trigger>
                <hlm-select-content *hlmSelectPortal>
                  @for (company of companies(); track company.id) {
                    <hlm-select-item [value]="company.id">{{ company.companyName }}</hlm-select-item>
                  }
                </hlm-select-content>
              </hlm-select>
            </div>
            <div class="space-y-2">
              <label hlmLabel>Company Destination *</label>
              <hlm-select formControlName="companyDestination" placeholder="Select destination company" [itemToString]="companyToString">
                <hlm-select-trigger>
                  <hlm-select-value />
                </hlm-select-trigger>
                <hlm-select-content *hlmSelectPortal>
                  @for (company of companies(); track company.id) {
                    <hlm-select-item [value]="company.id">{{ company.companyName }}</hlm-select-item>
                  }
                </hlm-select-content>
              </hlm-select>
            </div>
            <hlm-form-field>
              <label hlmLabel>Visit Reason *</label>
              <textarea hlmInput formControlName="visitReason" rows="3" placeholder="Describe the purpose of your visit"></textarea>
            </hlm-form-field>
            <div class="grid gap-4 sm:grid-cols-3">
              <hlm-form-field>
                <label hlmLabel>Visit Date *</label>
                <input hlmInput formControlName="visitDate" type="date" [min]="minDate" />
              </hlm-form-field>
              <div class="space-y-2">
                <label hlmLabel>Start Time *</label>
                <hlm-select formControlName="visitTime" placeholder="Start" (valueChange)="onStartTimeChange($any($event))">
                  <hlm-select-trigger>
                    <hlm-select-value />
                  </hlm-select-trigger>
                  <hlm-select-content *hlmSelectPortal>
                    @for (time of startTimes; track time) {
                      <hlm-select-item [value]="time">{{ time }}</hlm-select-item>
                    }
                  </hlm-select-content>
                </hlm-select>
              </div>
              <div class="space-y-2">
                <label hlmLabel>End Time *</label>
                <hlm-select formControlName="endVisitTime" placeholder="End">
                  <hlm-select-trigger>
                    <hlm-select-value />
                  </hlm-select-trigger>
                  <hlm-select-content *hlmSelectPortal>
                    @for (time of endTimes(); track time) {
                      <hlm-select-item [value]="time">{{ time }}</hlm-select-item>
                    }
                  </hlm-select-content>
                </hlm-select>
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-end">
          <button hlmBtn type="submit" [disabled]="form.invalid || submitting()" class="gap-2">
            @if (submitting()) {
              Submitting...
            } @else {
              Continue
              <ng-icon name="lucideArrowRight" class="h-4 w-4"></ng-icon>
            }
          </button>
        </div>
      </form>
    </div>
  `,
})
export class RegistrationComponent implements OnInit {
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private visitorService = inject(VisitorService);
  private optionService = inject(OptionService);
  private notify = inject(NotificationService);

  companies = signal<CompanyOption[]>([]);
  submitting = signal(false);

  companyToString = (id: string): string => {
    const company = this.companies().find(c => c.id === id);
    return company?.companyName ?? id;
  };
  endTimes = signal<string[]>([]);
  minDate = new Date().toISOString().split('T')[0];

  startTimes = this.generateTimeSlots('07:00', '16:30', 30);

  form: FormGroup = this.fb.group({
    firstName: ['', Validators.required],
    lastName: [''],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: ['', Validators.required],
    address: ['', Validators.required],
    gender: ['', Validators.required],
    companyOrigin: [''],
    companyDestination: ['', Validators.required],
    visitReason: ['', Validators.required],
    visitDate: ['', Validators.required],
    visitTime: ['', Validators.required],
    endVisitTime: ['', Validators.required],
  });

  ngOnInit(): void {
    this.optionService.companyOption().subscribe({
      next: (res: any) => this.companies.set(res.data ?? []),
    });
  }

  onStartTimeChange(startTime: string): void {
    if (!startTime) return;
    const [h, m] = startTime.split(':').map(Number);
    const slots: string[] = [];
    let minutes = h * 60 + m + 30;
    while (minutes <= 17 * 60) {
      const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
      const mm = String(minutes % 60).padStart(2, '0');
      slots.push(`${hh}:${mm}`);
      minutes += 30;
    }
    this.endTimes.set(slots);
    this.form.patchValue({ endVisitTime: '' });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.submitting.set(true);

    const v = this.form.value;
    const visitDate = v.visitDate;
    const startDate = new Date(`${visitDate}T${v.visitTime}:00`).toISOString();
    const endDate = new Date(`${visitDate}T${v.endVisitTime}:00`).toISOString();

    const payload = {
      name: `${v.firstName} ${v.lastName}`.trim(),
      email: v.email,
      phoneNumber: v.phoneNumber,
      gender: v.gender,
      address: v.address,
      originId: v.companyOrigin || null,
      destinationId: v.companyDestination,
      startDate,
      endDate,
      visitReason: v.visitReason,
    };

    const token = localStorage.getItem('visitToken');
    if (token) {
      this.createVisitor(payload);
    } else {
      localStorage.setItem('visit_detail', JSON.stringify(payload));
      this.visitorService.getOTP(v.email).subscribe({
        next: () => {
          this.notify.success('OTP sent to your email');
          this.router.navigate(['/visitor/otp'], { queryParams: { email: v.email } });
        },
        error: () => {
          this.submitting.set(false);
          this.notify.error('Failed to send OTP');
        },
      });
    }
  }

  private createVisitor(payload: any): void {
    this.visitorService.createVisitor(payload).subscribe({
      next: (res: any) => {
        localStorage.setItem('visitId', res.data?.id);
        this.notify.success('Visit request created');
        this.router.navigate(['/visitor/uploads']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.notify.error(err?.error?.message || 'Failed to create visit');
      },
    });
  }

  private generateTimeSlots(start: string, end: string, step: number): string[] {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);
    const slots: string[] = [];
    let min = sh * 60 + sm;
    const max = eh * 60 + em;
    while (min <= max) {
      const hh = String(Math.floor(min / 60)).padStart(2, '0');
      const mm = String(min % 60).padStart(2, '0');
      slots.push(`${hh}:${mm}`);
      min += step;
    }
    return slots;
  }
}
