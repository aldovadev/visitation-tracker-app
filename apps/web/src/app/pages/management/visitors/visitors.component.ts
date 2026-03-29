import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmTabsImports } from '@spartan-ng/helm/tabs';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideEye, lucideCheck, lucideX,
  lucideRefreshCw, lucideInbox, lucideCheckCircle, lucideXCircle, lucideFlag,
} from '@ng-icons/lucide';
import { VisitorManagementService } from '../../../services/visitor/visitor-management.service';
import { NotificationService } from '../../../services/notification/notification.service';
import dayjs from 'dayjs';

@Component({
  selector: 'app-visitors',
  imports: [
    ...HlmCardImports, ...HlmButtonImports, HlmBadge,
    ...HlmTabsImports, ...HlmTableImports,
    ...HlmDialogImports, NgIcon,
  ],
  viewProviders: [
    provideIcons({ lucideEye, lucideCheck, lucideX, lucideRefreshCw, lucideInbox, lucideCheckCircle, lucideXCircle, lucideFlag }),
  ],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">Visitor Queue</h1>
          <p class="text-sm text-muted-foreground">Review and manage visitor requests</p>
        </div>
        <button hlmBtn variant="outline" size="sm" (click)="loadAll()" class="gap-2">
          <ng-icon name="lucideRefreshCw" class="h-4 w-4"></ng-icon>
          Refresh
        </button>
      </div>

      <hlm-tabs tab="incoming" class="w-full">
        <hlm-tabs-list class="grid w-full grid-cols-4">
          <button hlmTabsTrigger="incoming" class="gap-2">
            <ng-icon name="lucideInbox" class="h-4 w-4"></ng-icon>
            Incoming
            @if (incoming().length > 0) {
              <span hlmBadge variant="default" class="ml-1 h-5 min-w-5 rounded-full px-1.5 text-[10px]">{{ incoming().length }}</span>
            }
          </button>
          <button hlmTabsTrigger="accepted" class="gap-2">
            <ng-icon name="lucideCheckCircle" class="h-4 w-4"></ng-icon>
            Accepted
          </button>
          <button hlmTabsTrigger="rejected" class="gap-2">
            <ng-icon name="lucideXCircle" class="h-4 w-4"></ng-icon>
            Rejected
          </button>
          <button hlmTabsTrigger="finished" class="gap-2">
            <ng-icon name="lucideFlag" class="h-4 w-4"></ng-icon>
            Finished
          </button>
        </hlm-tabs-list>

        <!-- Incoming Tab -->
        <div hlmTabsContent="incoming">
          <div hlmCard class="mt-4">
            <div hlmCardContent class="p-0">
              @if (incoming().length === 0) {
                <div class="flex h-40 items-center justify-center text-sm text-muted-foreground">
                  No incoming visitors
                </div>
              } @else {
                <table hlmTable class="w-full">
                  <thead>
                    <tr hlmTrow>
                      <th hlmTh>Name</th>
                      <th hlmTh>Email</th>
                      <th hlmTh>Destination</th>
                      <th hlmTh>Date</th>
                      <th hlmTh class="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (v of incoming(); track v.id) {
                      <tr hlmTrow>
                        <td hlmTd class="font-medium">{{ v.name }}</td>
                        <td hlmTd>{{ v.email }}</td>
                        <td hlmTd>{{ v.destination?.companyName }}</td>
                        <td hlmTd>{{ formatDate(v.startDate) }}</td>
                        <td hlmTd class="text-right">
                          <div class="flex items-center justify-end gap-1.5">
                            <hlm-dialog>
                              <button hlmDialogTrigger hlmBtn variant="ghost" size="icon-sm">
                                <ng-icon name="lucideEye" class="h-4 w-4"></ng-icon>
                              </button>
                              <ng-template hlmDialogPortal>
                              <hlm-dialog-content class="sm:max-w-lg">
                                <hlm-dialog-header>
                                  <h3 hlmDialogTitle>Visitor Details</h3>
                                </hlm-dialog-header>
                                <div class="grid gap-3 py-4 text-sm sm:grid-cols-2">
                                  <div><span class="text-muted-foreground">Name:</span> {{ v.name }}</div>
                                  <div><span class="text-muted-foreground">Email:</span> {{ v.email }}</div>
                                  <div><span class="text-muted-foreground">Phone:</span> {{ v.phoneNumber }}</div>
                                  <div><span class="text-muted-foreground">Gender:</span> {{ v.gender }}</div>
                                  <div><span class="text-muted-foreground">From:</span> {{ v.origin?.companyName || '-' }}</div>
                                  <div><span class="text-muted-foreground">To:</span> {{ v.destination?.companyName }}</div>
                                  <div class="sm:col-span-2"><span class="text-muted-foreground">Reason:</span> {{ v.visitReason }}</div>
                                  <div><span class="text-muted-foreground">Start:</span> {{ formatDateTime(v.startDate) }}</div>
                                  <div><span class="text-muted-foreground">End:</span> {{ formatDateTime(v.endDate) }}</div>
                                </div>
                              </hlm-dialog-content>
                              </ng-template>
                            </hlm-dialog>
                            <button hlmBtn variant="ghost" size="icon-sm" class="text-emerald-600 hover:text-emerald-700" (click)="updateStatus(v.id, 'Accepted')">
                              <ng-icon name="lucideCheck" class="h-4 w-4"></ng-icon>
                            </button>
                            <button hlmBtn variant="ghost" size="icon-sm" class="text-rose-600 hover:text-rose-700" (click)="updateStatus(v.id, 'Rejected')">
                              <ng-icon name="lucideX" class="h-4 w-4"></ng-icon>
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

        <!-- Accepted Tab -->
        <div hlmTabsContent="accepted">
          <div hlmCard class="mt-4">
            <div hlmCardContent class="p-0">
              @if (accepted().length === 0) {
                <div class="flex h-40 items-center justify-center text-sm text-muted-foreground">No accepted visitors</div>
              } @else {
                <table hlmTable class="w-full">
                  <thead>
                    <tr hlmTrow>
                      <th hlmTh>Name</th>
                      <th hlmTh>Email</th>
                      <th hlmTh>Destination</th>
                      <th hlmTh>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (v of accepted(); track v.id) {
                      <tr hlmTrow>
                        <td hlmTd class="font-medium">{{ v.name }}</td>
                        <td hlmTd>{{ v.email }}</td>
                        <td hlmTd>{{ v.destination?.companyName }}</td>
                        <td hlmTd>{{ formatDate(v.startDate) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              }
            </div>
          </div>
        </div>

        <!-- Rejected Tab -->
        <div hlmTabsContent="rejected">
          <div hlmCard class="mt-4">
            <div hlmCardContent class="p-0">
              @if (rejected().length === 0) {
                <div class="flex h-40 items-center justify-center text-sm text-muted-foreground">No rejected visitors</div>
              } @else {
                <table hlmTable class="w-full">
                  <thead>
                    <tr hlmTrow>
                      <th hlmTh>Name</th>
                      <th hlmTh>Email</th>
                      <th hlmTh>Destination</th>
                      <th hlmTh>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (v of rejected(); track v.id) {
                      <tr hlmTrow>
                        <td hlmTd class="font-medium">{{ v.name }}</td>
                        <td hlmTd>{{ v.email }}</td>
                        <td hlmTd>{{ v.destination?.companyName }}</td>
                        <td hlmTd>{{ formatDate(v.startDate) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              }
            </div>
          </div>
        </div>

        <!-- Finished Tab -->
        <div hlmTabsContent="finished">
          <div hlmCard class="mt-4">
            <div hlmCardContent class="p-0">
              @if (finished().length === 0) {
                <div class="flex h-40 items-center justify-center text-sm text-muted-foreground">No finished visitors</div>
              } @else {
                <table hlmTable class="w-full">
                  <thead>
                    <tr hlmTrow>
                      <th hlmTh>Name</th>
                      <th hlmTh>Email</th>
                      <th hlmTh>Destination</th>
                      <th hlmTh>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (v of finished(); track v.id) {
                      <tr hlmTrow>
                        <td hlmTd class="font-medium">{{ v.name }}</td>
                        <td hlmTd>{{ v.email }}</td>
                        <td hlmTd>{{ v.destination?.companyName }}</td>
                        <td hlmTd>{{ formatDate(v.startDate) }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              }
            </div>
          </div>
        </div>
      </hlm-tabs>
    </div>
  `,
})
export class VisitorsComponent implements OnInit, OnDestroy {
  private visitorMgmt = inject(VisitorManagementService);
  private notify = inject(NotificationService);

  incoming = signal<any[]>([]);
  accepted = signal<any[]>([]);
  rejected = signal<any[]>([]);
  finished = signal<any[]>([]);
  statusIds = signal<any[]>([]);

  private refreshTimer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.visitorMgmt.getStatusId().subscribe({
      next: (res: any) => this.statusIds.set(res.data || []),
    });
    this.loadAll();
    this.refreshTimer = setInterval(() => this.loadIncoming(), 20000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) clearInterval(this.refreshTimer);
  }

  loadAll(): void {
    this.loadIncoming();
    this.visitorMgmt.getVisitor('Accepted').subscribe({ next: (r: any) => this.accepted.set(r.data || []) });
    this.visitorMgmt.getVisitor('Rejected').subscribe({ next: (r: any) => this.rejected.set(r.data || []) });
    this.visitorMgmt.getVisitor('Finished').subscribe({ next: (r: any) => this.finished.set(r.data || []) });
  }

  loadIncoming(): void {
    this.visitorMgmt.getVisitor('Incoming').subscribe({ next: (r: any) => this.incoming.set(r.data || []) });
  }

  updateStatus(visitorId: string, statusName: string): void {
    const status = this.statusIds().find((s: any) => s.statusName === statusName);
    if (!status) return;

    this.visitorMgmt.visitorStatus({ id: visitorId, statusId: status.statusId }).subscribe({
      next: () => {
        this.notify.success(`Visitor ${statusName.toLowerCase()}`);
        this.loadAll();
      },
      error: () => this.notify.error('Failed to update status'),
    });
  }

  formatDate(d: string): string { return dayjs(d).format('DD MMM YYYY'); }
  formatDateTime(d: string): string { return dayjs(d).format('DD MMM YYYY HH:mm'); }
}
