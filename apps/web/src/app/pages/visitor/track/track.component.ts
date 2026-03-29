import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch, lucideArrowRight, lucideCircleCheck, lucideClock, lucideCircleX } from '@ng-icons/lucide';
import { VisitorService } from '../../../services/visitor/visitor.service';
import { NotificationService } from '../../../services/notification/notification.service';
import dayjs from 'dayjs';

@Component({
  selector: 'app-track',
  imports: [
    FormsModule,
    ...HlmButtonImports, ...HlmCardImports, HlmInput, HlmBadge, NgIcon,
  ],
  viewProviders: [provideIcons({ lucideSearch, lucideArrowRight, lucideCircleCheck, lucideClock, lucideCircleX })],
  template: `
    <div class="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div class="mb-8 text-center">
        <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">Track Your Visit</h1>
        <p class="mt-1 text-sm text-muted-foreground">Enter your visitor ID to check the current status</p>
      </div>

      <!-- Search -->
      <div class="mx-auto mb-8 flex max-w-md gap-2">
        <input hlmInput class="flex-1" placeholder="Enter Visitor ID" [(ngModel)]="searchId" (keydown.enter)="search()" />
        <button hlmBtn [disabled]="!searchId().trim() || loading()" (click)="search()" class="gap-2">
          <ng-icon name="lucideSearch" class="h-4 w-4"></ng-icon>
          Search
        </button>
      </div>

      @if (loading()) {
        <div class="flex justify-center py-12">
          <div class="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
        </div>
      }

      @if (visitData()) {
        <!-- Visit Info Card -->
        <div hlmCard class="mb-6">
          <div hlmCardHeader>
            <div class="flex items-center justify-between">
              <h3 hlmCardTitle>Visit Information</h3>
              <span hlmBadge [variant]="statusVariant()">{{ visitData()!.status?.statusName }}</span>
            </div>
            <p hlmCardDescription>Visit #{{ visitData()!.visitNumber }}</p>
          </div>
          <div hlmCardContent>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Name</p>
                <p class="text-sm font-medium text-foreground">{{ visitData()!.name }}</p>
              </div>
              <div>
                <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Email</p>
                <p class="text-sm font-medium text-foreground">{{ visitData()!.email }}</p>
              </div>
              <div>
                <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">From</p>
                <p class="text-sm font-medium text-foreground">{{ visitData()!.origin?.companyName || '-' }}</p>
              </div>
              <div>
                <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">To</p>
                <p class="text-sm font-medium text-foreground">{{ visitData()!.destination?.companyName }}</p>
              </div>
              <div>
                <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</p>
                <p class="text-sm font-medium text-foreground">{{ formatDate(visitData()!.startDate) }} - {{ formatTime(visitData()!.endDate) }}</p>
              </div>
              <div>
                <p class="text-xs font-medium uppercase tracking-wider text-muted-foreground">Reason</p>
                <p class="text-sm font-medium text-foreground">{{ visitData()!.visitReason }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Timeline -->
        @if (tracking().length > 0) {
          <div hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>Status Timeline</h3>
            </div>
            <div hlmCardContent>
              <div class="space-y-4">
                @for (entry of tracking(); track $index; let last = $last) {
                  <div class="flex gap-4">
                    <div class="flex flex-col items-center">
                      <div class="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <ng-icon name="lucideCircleCheck" class="h-4 w-4 text-primary"></ng-icon>
                      </div>
                      @if (!last) {
                        <div class="mt-1 h-full w-px bg-border"></div>
                      }
                    </div>
                    <div class="pb-4">
                      <p class="text-sm font-medium text-foreground">
                        {{ entry.from?.statusName }}
                        <ng-icon name="lucideArrowRight" class="inline h-3 w-3 text-muted-foreground"></ng-icon>
                        {{ entry.to?.statusName }}
                      </p>
                      <p class="text-xs text-muted-foreground">{{ formatDateTime(entry.updatedAt) }}</p>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        }
      }

      @if (notFound()) {
        <div class="py-12 text-center">
          <ng-icon name="lucideCircleX" class="mx-auto mb-3 h-12 w-12 text-muted-foreground/50"></ng-icon>
          <p class="text-sm text-muted-foreground">No visit found with that ID</p>
        </div>
      }
    </div>
  `,
})
export class TrackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private visitorService = inject(VisitorService);
  private notify = inject(NotificationService);

  searchId = signal('');
  loading = signal(false);
  visitData = signal<any>(null);
  tracking = signal<any[]>([]);
  notFound = signal(false);

  ngOnInit(): void {
    const id = this.route.snapshot.queryParams['id'];
    if (id) {
      this.searchId.set(id);
      this.search();
    }
  }

  search(): void {
    const id = this.searchId().trim();
    if (!id) return;

    this.loading.set(true);
    this.visitData.set(null);
    this.tracking.set([]);
    this.notFound.set(false);

    this.visitorService.trackVisit(id).subscribe({
      next: (res: any) => {
        this.loading.set(false);
        if (res.data) {
          this.visitData.set(res.data);
          this.tracking.set((res.tracking || []).reverse());
        } else {
          this.notFound.set(true);
        }
      },
      error: () => {
        this.loading.set(false);
        this.notFound.set(true);
      },
    });
  }

  statusVariant(): 'default' | 'secondary' | 'destructive' | 'outline' {
    const status = this.visitData()?.status?.statusName?.toLowerCase();
    if (status === 'accepted' || status === 'finished') return 'default';
    if (status === 'rejected') return 'destructive';
    return 'secondary';
  }

  formatDate(d: string): string { return dayjs(d).format('DD MMM YYYY HH:mm'); }
  formatTime(d: string): string { return dayjs(d).format('HH:mm'); }
  formatDateTime(d: string): string { return dayjs(d).format('DD MMM YYYY HH:mm:ss'); }
}
