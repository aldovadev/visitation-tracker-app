import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { BrnSelectImports } from '@spartan-ng/brain/select';
import { HlmFormFieldImports } from '@spartan-ng/helm/form-field';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucidePlus, lucideEye, lucideTrash2, lucideRefreshCw, lucideUpload, lucidePencil,
} from '@ng-icons/lucide';
import { EmployeeService } from '../../../services/employee/employee.service';
import { RoleService } from '../../../services/auth/role.service';
import { NotificationService } from '../../../services/notification/notification.service';

@Component({
  selector: 'app-employees',
  imports: [
    ReactiveFormsModule,
    ...HlmCardImports, ...HlmButtonImports, ...HlmTableImports,
    ...HlmDialogImports, HlmInput, HlmLabel,
    ...HlmSelectImports, ...BrnSelectImports, ...HlmFormFieldImports, NgIcon,
  ],
  viewProviders: [
    provideIcons({ lucidePlus, lucideEye, lucideTrash2, lucideRefreshCw, lucideUpload, lucidePencil }),
  ],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">Employee Directory</h1>
          <p class="text-sm text-muted-foreground">Manage employees enrolled in the recognition system</p>
        </div>
        <div class="flex gap-2">
          <button hlmBtn variant="outline" size="sm" (click)="loadEmployees()" class="gap-2">
            <ng-icon name="lucideRefreshCw" class="h-4 w-4"></ng-icon>
            Refresh
          </button>
          <hlm-dialog>
            <button hlmDialogTrigger hlmBtn size="sm" class="gap-2">
              <ng-icon name="lucidePlus" class="h-4 w-4"></ng-icon>
              Add Employee
            </button>
            <ng-template hlmDialogPortal>
            <hlm-dialog-content class="sm:max-w-lg">
              <hlm-dialog-header>
                <h3 hlmDialogTitle>{{ editMode() ? 'Edit Employee' : 'Add Employee' }}</h3>
                <p hlmDialogDescription>{{ editMode() ? 'Update employee information' : 'Register a new employee for facial recognition' }}</p>
              </hlm-dialog-header>
              <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
                <div class="grid gap-4 sm:grid-cols-2">
                  <hlm-form-field>
                    <label hlmLabel>Full Name *</label>
                    <input hlmInput formControlName="name" placeholder="Employee name" />
                  </hlm-form-field>
                  <hlm-form-field>
                    <label hlmLabel>Employee ID *</label>
                    <input hlmInput formControlName="employeeId" placeholder="EMP-001" />
                  </hlm-form-field>
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <hlm-form-field>
                    <label hlmLabel>Email *</label>
                    <input hlmInput formControlName="email" type="email" />
                  </hlm-form-field>
                  <hlm-form-field>
                    <label hlmLabel>Phone *</label>
                    <input hlmInput formControlName="phoneNumber" />
                  </hlm-form-field>
                </div>
                <div class="grid gap-4 sm:grid-cols-2">
                  <div class="space-y-2">
                    <label hlmLabel>Gender *</label>
                    <hlm-select formControlName="gender" placeholder="Select">
                      <hlm-select-trigger>
                        <hlm-select-value />
                      </hlm-select-trigger>
                      <hlm-select-content *hlmSelectPortal>
                        <hlm-select-item value="Male">Male</hlm-select-item>
                        <hlm-select-item value="Female">Female</hlm-select-item>
                      </hlm-select-content>
                    </hlm-select>
                  </div>
                  <hlm-form-field>
                    <label hlmLabel>Position *</label>
                    <input hlmInput formControlName="position" />
                  </hlm-form-field>
                </div>
                <hlm-form-field>
                  <label hlmLabel>Address *</label>
                  <input hlmInput formControlName="address" />
                </hlm-form-field>
                @if (!editMode()) {
                  <hlm-form-field>
                    <label hlmLabel>Photo</label>
                    <input type="file" accept="image/*" class="text-sm" (change)="onFileSelect($event)" />
                  </hlm-form-field>
                }
                <div hlmDialogFooter>
                  <button hlmBtn variant="outline" hlmDialogClose type="button">Cancel</button>
                  <button hlmBtn type="submit" [disabled]="form.invalid || submitting()">
                    {{ submitting() ? 'Saving...' : (editMode() ? 'Update' : 'Create') }}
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
          @if (employees().length === 0) {
            <div class="flex h-40 items-center justify-center text-sm text-muted-foreground">No employees found</div>
          } @else {
            <table hlmTable class="w-full">
              <thead>
                <tr hlmTrow>
                  <th hlmTh>Name</th>
                  <th hlmTh>Employee ID</th>
                  <th hlmTh>Email</th>
                  <th hlmTh>Position</th>
                  <th hlmTh class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (emp of employees(); track emp.id) {
                  <tr hlmTrow>
                    <td hlmTd class="font-medium">{{ emp.name }}</td>
                    <td hlmTd>{{ emp.employeeId }}</td>
                    <td hlmTd>{{ emp.email }}</td>
                    <td hlmTd>{{ emp.position }}</td>
                    <td hlmTd class="text-right">
                      <div class="flex items-center justify-end gap-1.5">
                        <button hlmBtn variant="ghost" size="icon-sm" class="text-muted-foreground hover:text-primary" (click)="startEdit(emp)">
                          <ng-icon name="lucidePencil" class="h-4 w-4"></ng-icon>
                        </button>
                        <button hlmBtn variant="ghost" size="icon-sm" class="text-rose-600 hover:text-rose-700" (click)="deleteEmployee(emp.id)">
                          <ng-icon name="lucideTrash2" class="h-4 w-4"></ng-icon>
                        </button>
                      </div>
                    </td>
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
export class EmployeesComponent implements OnInit {
  private fb = inject(FormBuilder);
  private employeeService = inject(EmployeeService);
  private roleService = inject(RoleService);
  private notify = inject(NotificationService);

  employees = signal<any[]>([]);
  editMode = signal(false);
  submitting = signal(false);
  selectedFile = signal<File | null>(null);
  editingId = signal('');

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    employeeId: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: ['', Validators.required],
    gender: ['', Validators.required],
    position: ['', Validators.required],
    address: ['', Validators.required],
  });

  ngOnInit(): void {
    this.loadEmployees();
  }

  loadEmployees(): void {
    const companyId = this.roleService.getUserInfo().companyId ?? '';
    this.employeeService.getEmployee(companyId).subscribe({
      next: (res: any) => this.employees.set(res.data || []),
    });
  }

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFile.set(input.files[0]);
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.submitting.set(true);

    const companyId = this.roleService.getUserInfo().companyId ?? '';
    const payload = { ...this.form.value, companyId };

    if (this.editMode()) {
      this.employeeService.editEmployee(this.editingId(), payload).subscribe({
        next: () => {
          this.notify.success('Employee updated');
          this.resetForm();
          this.loadEmployees();
        },
        error: () => {
          this.submitting.set(false);
          this.notify.error('Failed to update employee');
        },
      });
    } else {
      this.employeeService.createEmployee(payload).subscribe({
        next: (res: any) => {
          const file = this.selectedFile();
          if (file && res.data?.id) {
            const fd = new FormData();
            fd.append('images', file);
            this.employeeService.uploadImage(res.data.id, fd).subscribe({
              next: () => {
                this.notify.success('Employee created with photo');
                this.resetForm();
                this.loadEmployees();
              },
            });
          } else {
            this.notify.success('Employee created');
            this.resetForm();
            this.loadEmployees();
          }
        },
        error: () => {
          this.submitting.set(false);
          this.notify.error('Failed to create employee');
        },
      });
    }
  }

  startEdit(emp: any): void {
    this.editMode.set(true);
    this.editingId.set(emp.id);
    this.form.patchValue({
      name: emp.name,
      employeeId: emp.employeeId,
      email: emp.email,
      phoneNumber: emp.phoneNumber,
      gender: emp.gender,
      position: emp.position,
      address: emp.address,
    });
  }

  deleteEmployee(id: string): void {
    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        this.notify.success('Employee deleted');
        this.loadEmployees();
      },
      error: () => this.notify.error('Failed to delete employee'),
    });
  }

  private resetForm(): void {
    this.form.reset();
    this.editMode.set(false);
    this.editingId.set('');
    this.selectedFile.set(null);
    this.submitting.set(false);
  }
}
