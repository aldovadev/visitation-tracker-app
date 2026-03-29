import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmFormFieldImports } from '@spartan-ng/helm/form-field';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideRefreshCw, lucideEye, lucideEyeOff } from '@ng-icons/lucide';
import { DashboardService } from '../../../services/dashboard/dashboard.service';
import { NotificationService } from '../../../services/notification/notification.service';
import dayjs from 'dayjs';

@Component({
  selector: 'app-users',
  imports: [
    ReactiveFormsModule,
    ...HlmCardImports, ...HlmButtonImports, ...HlmTableImports,
    ...HlmDialogImports, HlmInput, HlmLabel,
    ...HlmFormFieldImports, HlmBadge, NgIcon,
  ],
  viewProviders: [provideIcons({ lucidePlus, lucideRefreshCw, lucideEye, lucideEyeOff })],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">Company Accounts</h1>
          <p class="text-sm text-muted-foreground">Manage operator accounts for each company</p>
        </div>
        <div class="flex gap-2">
          <button hlmBtn variant="outline" size="sm" (click)="loadCompanies()" class="gap-2">
            <ng-icon name="lucideRefreshCw" class="h-4 w-4"></ng-icon>
            Refresh
          </button>
          <hlm-dialog>
            <button hlmDialogTrigger hlmBtn size="sm" class="gap-2">
              <ng-icon name="lucidePlus" class="h-4 w-4"></ng-icon>
              Add Company
            </button>
            <ng-template hlmDialogPortal>
            <hlm-dialog-content class="sm:max-w-lg">
              <hlm-dialog-header>
                <h3 hlmDialogTitle>Add Company Account</h3>
                <p hlmDialogDescription>Create a new operator account for a company</p>
              </hlm-dialog-header>
              <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
                <hlm-form-field>
                  <label hlmLabel>Company Name *</label>
                  <input hlmInput formControlName="companyName" placeholder="Company name" />
                </hlm-form-field>
                <div class="grid gap-4 sm:grid-cols-2">
                  <hlm-form-field>
                    <label hlmLabel>Email *</label>
                    <input hlmInput formControlName="email" type="email" />
                  </hlm-form-field>
                  <hlm-form-field>
                    <label hlmLabel>Password *</label>
                    <div class="relative">
                      <input hlmInput formControlName="password"
                        [type]="showPassword() ? 'text' : 'password'" class="w-full pr-10" />
                      <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        (click)="showPassword.set(!showPassword())">
                        <ng-icon [name]="showPassword() ? 'lucideEyeOff' : 'lucideEye'" class="h-4 w-4"></ng-icon>
                      </button>
                    </div>
                  </hlm-form-field>
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <hlm-form-field>
                    <label hlmLabel>Phone *</label>
                    <input hlmInput formControlName="phoneNumber" />
                  </hlm-form-field>
                  <hlm-form-field>
                    <label hlmLabel>Service ID *</label>
                    <input hlmInput formControlName="serviceId" />
                  </hlm-form-field>
                </div>
                <hlm-form-field>
                  <label hlmLabel>Address *</label>
                  <input hlmInput formControlName="address" />
                </hlm-form-field>
                <div hlmDialogFooter>
                  <button hlmBtn variant="outline" hlmDialogClose type="button">Cancel</button>
                  <button hlmBtn type="submit" [disabled]="form.invalid || submitting()">
                    {{ submitting() ? 'Creating...' : 'Create Account' }}
                  </button>
                </div>
              </form>
            </hlm-dialog-content>
            </ng-template>
          </hlm-dialog>
        </div>
      </div>

      <div hlmCard>
        <div hlmCardContent class="p-0">
          @if (companies().length === 0) {
            <div class="flex h-40 items-center justify-center text-sm text-muted-foreground">No companies found</div>
          } @else {
            <table hlmTable class="w-full">
              <thead>
                <tr hlmTrow>
                  <th hlmTh>Company</th>
                  <th hlmTh>Email</th>
                  <th hlmTh>Phone</th>
                  <th hlmTh>Status</th>
                  <th hlmTh>Created</th>
                </tr>
              </thead>
              <tbody>
                @for (c of companies(); track c.id) {
                  <tr hlmTrow>
                    <td hlmTd class="font-medium">{{ c.companyName }}</td>
                    <td hlmTd>{{ c.email }}</td>
                    <td hlmTd>{{ c.phoneNumber }}</td>
                    <td hlmTd>
                      <span hlmBadge variant="outline" [class]="c.status === 'active' ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-400' : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-400'">{{ c.status }}</span>
                    </td>
                    <td hlmTd>{{ formatDate(c.createdAt) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      </div>
    </div>
  `,
})
export class UsersComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dashboardService = inject(DashboardService);
  private notify = inject(NotificationService);

  companies = signal<any[]>([]);
  submitting = signal(false);
  showPassword = signal(false);

  form: FormGroup = this.fb.group({
    companyName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    phoneNumber: ['', Validators.required],
    address: ['', Validators.required],
    serviceId: ['', Validators.required],
  });

  ngOnInit(): void {
    this.loadCompanies();
  }

  loadCompanies(): void {
    this.dashboardService.getCompany().subscribe({
      next: (res: any) => this.companies.set(res.data || []),
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.submitting.set(true);

    const payload = {
      ...this.form.value,
      status: 'active',
      userRole: 'Company',
    };

    this.dashboardService.addCompany(payload).subscribe({
      next: () => {
        this.notify.success('Company account created');
        this.form.reset();
        this.submitting.set(false);
        this.loadCompanies();
      },
      error: () => {
        this.submitting.set(false);
        this.notify.error('Failed to create account');
      },
    });
  }

  formatDate(d: string): string { return dayjs(d).format('DD MMM YYYY'); }
}
