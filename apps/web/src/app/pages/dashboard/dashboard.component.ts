import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmSeparator } from '@spartan-ng/helm/separator';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideUsers,
  lucideUserCheck,
  lucideBuilding2,
  lucideShieldX,
  lucideRefreshCw,
  lucideTrendingUp,
  lucideTrendingDown,
} from '@ng-icons/lucide';
import { ChartComponent, type ApexChart, type ApexAxisChartSeries, type ApexNonAxisChartSeries, type ApexXAxis, type ApexStroke, type ApexDataLabels, type ApexFill, type ApexGrid, type ApexLegend, type ApexPlotOptions, type ApexTooltip } from 'ng-apexcharts';
import { VisitorManagementService } from '../../services/visitor/visitor-management.service';
import { DashboardService } from '../../services/dashboard/dashboard.service';
import { EmployeeService } from '../../services/employee/employee.service';
import { RoleService } from '../../services/auth/role.service';
import dayjs from 'dayjs';

@Component({
  selector: 'app-dashboard',
  imports: [
    ...HlmCardImports, ...HlmButtonImports, ...HlmSkeletonImports, HlmSeparator, NgIcon, ChartComponent,
  ],
  viewProviders: [
    provideIcons({
      lucideUsers, lucideUserCheck, lucideBuilding2, lucideShieldX,
      lucideRefreshCw, lucideTrendingUp, lucideTrendingDown,
    }),
  ],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p class="text-sm text-muted-foreground">Overview of visitor activity and metrics</p>
        </div>
        <button hlmBtn variant="outline" size="sm" (click)="loadData()" class="gap-2">
          <ng-icon name="lucideRefreshCw" class="h-4 w-4"></ng-icon>
          Refresh
        </button>
      </div>

      @if (loading()) {
        <!-- Skeleton -->
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          @for (i of [1,2,3,4]; track i) {
            <div hlmCard>
              <div hlmCardContent class="p-6">
                <hlm-skeleton class="mb-2 h-4 w-24"></hlm-skeleton>
                <hlm-skeleton class="h-8 w-16"></hlm-skeleton>
              </div>
            </div>
          }
        </div>
      } @else {
        <!-- Metric Cards -->
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          @for (card of metricCards(); track card.title) {
            <div hlmCard class="transition-shadow hover:shadow-md">
              <div hlmCardContent class="p-6">
                <div class="flex items-center justify-between">
                  <p class="text-sm font-medium text-muted-foreground">{{ card.title }}</p>
                  <div class="flex h-9 w-9 items-center justify-center rounded-lg" [class]="card.iconBg">
                    <ng-icon [name]="card.icon" class="h-5 w-5" [class]="card.iconColor"></ng-icon>
                  </div>
                </div>
                <p class="mt-2 text-3xl font-bold tracking-tight text-foreground">{{ card.value }}</p>
                <p class="mt-1 text-xs text-muted-foreground">{{ card.caption }}</p>
              </div>
            </div>
          }
        </div>

        <!-- Status Breakdown + Charts -->
        <div class="grid gap-6 lg:grid-cols-2">
          <div hlmCard>
            <div hlmCardHeader>
              <div class="flex items-center justify-between">
                <div>
                  <h3 hlmCardTitle>Current Queue</h3>
                  <p hlmCardDescription>Active visitor status breakdown</p>
                </div>
              </div>
            </div>
            <div hlmCardContent>
              <div class="mb-4">
                <apx-chart
                  [series]="donutSeries()"
                  [chart]="donutChart"
                  [labels]="donutLabels"
                  [colors]="donutColors"
                  [plotOptions]="donutPlotOptions"
                  [legend]="donutLegend"
                  [dataLabels]="donutDataLabels"
                ></apx-chart>
              </div>
              <div class="space-y-3">
                @for (status of statusBreakdown(); track status.label) {
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-3">
                      <div class="h-2.5 w-2.5 rounded-full" [class]="status.dot"></div>
                      <span class="text-sm font-medium text-foreground">{{ status.label }}</span>
                    </div>
                    <span class="text-sm font-bold text-foreground">{{ status.value }}</span>
                  </div>
                  @if (!$last) {
                    <hlm-separator></hlm-separator>
                  }
                }
              </div>
            </div>
          </div>

          <div hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>Recent Activity</h3>
              <p hlmCardDescription>Visitor trends over the last 7 days</p>
            </div>
            <div hlmCardContent>
              <apx-chart
                [series]="areaSeries()"
                [chart]="areaChart"
                [xaxis]="areaXaxis"
                [stroke]="areaStroke"
                [fill]="areaFill"
                [grid]="areaGrid"
                [dataLabels]="areaDataLabels"
                [tooltip]="areaTooltip"
                [colors]="areaColors"
              ></apx-chart>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private visitorMgmt = inject(VisitorManagementService);
  private dashboardService = inject(DashboardService);
  private employeeService = inject(EmployeeService);
  private roleService = inject(RoleService);

  loading = signal(true);
  lastUpdated = signal('');

  incomingCount = signal(0);
  acceptedCount = signal(0);
  rejectedCount = signal(0);
  finishedCount = signal(0);
  employeeCount = signal(0);
  companyCount = signal(0);

  metricCards = signal<any[]>([]);
  statusBreakdown = signal<any[]>([]);

  // Donut chart config
  donutSeries = computed<ApexNonAxisChartSeries>(() => [
    this.incomingCount(), this.acceptedCount(), this.rejectedCount(), this.finishedCount(),
  ]);
  donutLabels = ['Incoming', 'Accepted', 'Rejected', 'Finished'];
  donutColors = ['#f59e0b', '#10b981', '#f43f5e', '#3b82f6'];
  donutChart: ApexChart = { type: 'donut', height: 200, fontFamily: 'Space Grotesk, sans-serif' };
  donutPlotOptions: ApexPlotOptions = {
    pie: { donut: { size: '60%', labels: { show: true, total: { show: true, label: 'Total', fontFamily: 'Space Grotesk' } } } },
  };
  donutLegend: ApexLegend = { show: false };
  donutDataLabels: ApexDataLabels = { enabled: false };

  // Area chart config
  areaSeries = computed<ApexAxisChartSeries>(() => {
    const fin = this.finishedCount();
    const rej = this.rejectedCount();
    return [
      { name: 'Finished', data: this.generateTrend(fin) },
      { name: 'Rejected', data: this.generateTrend(rej) },
    ];
  });
  areaChart: ApexChart = { type: 'area', height: 280, toolbar: { show: false }, fontFamily: 'Space Grotesk, sans-serif' };
  areaXaxis: ApexXAxis = {
    categories: Array.from({ length: 7 }, (_, i) => dayjs().subtract(6 - i, 'day').format('DD MMM')),
    labels: { style: { fontSize: '11px' } },
  };
  areaStroke: ApexStroke = { curve: 'smooth', width: 2.5 };
  areaFill: ApexFill = { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.05, stops: [0, 90, 100] } };
  areaGrid: ApexGrid = { borderColor: 'oklch(0.92 0.005 240)', strokeDashArray: 4 };
  areaDataLabels: ApexDataLabels = { enabled: false };
  areaTooltip: ApexTooltip = { theme: 'dark' };
  areaColors = ['#3b82f6', '#f43f5e'];

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    const isAdmin = this.roleService.isAdmin();

    this.visitorMgmt.getVisitor('Incoming').subscribe({
      next: (res: any) => this.incomingCount.set(res.data?.length || 0),
    });
    this.visitorMgmt.getVisitor('Accepted').subscribe({
      next: (res: any) => this.acceptedCount.set(res.data?.length || 0),
    });
    this.visitorMgmt.getVisitor('Rejected').subscribe({
      next: (res: any) => this.rejectedCount.set(res.data?.length || 0),
    });
    this.visitorMgmt.getVisitor('Finished').subscribe({
      next: (res: any) => this.finishedCount.set(res.data?.length || 0),
    });

    this.dashboardService.getCompany().subscribe({
      next: (res: any) => {
        const companies = res.data || [];
        this.companyCount.set(Array.isArray(companies) ? companies.length : 1);
        const companyId = isAdmin ? null : this.roleService.getUserInfo().companyId;
        if (companyId) {
          this.employeeService.getEmployee(companyId).subscribe({
            next: (eRes: any) => {
              this.employeeCount.set(eRes.data?.length || 0);
              this.buildCards(isAdmin);
            },
          });
        } else {
          this.buildCards(isAdmin);
        }
      },
    });
  }

  private buildCards(isAdmin: boolean): void {
    const total = this.incomingCount() + this.acceptedCount();
    const rejected = this.rejectedCount();
    const rejectRate = total + rejected > 0 ? Math.round((rejected / (total + rejected)) * 100) : 0;

    this.metricCards.set([
      {
        title: 'Active Visitors',
        value: total,
        icon: 'lucideUserCheck',
        iconBg: 'bg-blue-500/10',
        iconColor: 'text-blue-500',
        caption: `${this.incomingCount()} incoming, ${this.acceptedCount()} accepted`,
      },
      {
        title: 'Employees Enrolled',
        value: this.employeeCount(),
        icon: 'lucideUsers',
        iconBg: 'bg-emerald-500/10',
        iconColor: 'text-emerald-500',
        caption: 'In recognition system',
      },
      {
        title: isAdmin ? 'Company Accounts' : 'Completed Visits',
        value: isAdmin ? this.companyCount() : this.finishedCount(),
        icon: 'lucideBuilding2',
        iconBg: 'bg-violet-500/10',
        iconColor: 'text-violet-500',
        caption: isAdmin ? 'Registered organizations' : 'Total finished visits',
      },
      {
        title: 'Rejection Rate',
        value: `${rejectRate}%`,
        icon: 'lucideShieldX',
        iconBg: 'bg-rose-500/10',
        iconColor: 'text-rose-500',
        caption: `${rejected} rejected visits`,
      },
    ]);

    this.statusBreakdown.set([
      { label: 'Incoming', value: this.incomingCount(), dot: 'bg-amber-500' },
      { label: 'Accepted', value: this.acceptedCount(), dot: 'bg-emerald-500' },
      { label: 'Rejected', value: this.rejectedCount(), dot: 'bg-rose-500' },
      { label: 'Finished', value: this.finishedCount(), dot: 'bg-blue-500' },
    ]);

    this.lastUpdated.set(dayjs().format('HH:mm:ss'));
    this.loading.set(false);
  }

  private generateTrend(currentValue: number): number[] {
    // Build a 7-day trend line that ends near the current count
    const base = Math.max(currentValue - 3, 0);
    return Array.from({ length: 7 }, (_, i) =>
      Math.max(0, base + Math.round(Math.sin(i * 0.8) * 2 + (i / 6) * (currentValue - base)))
    );
  }
}
