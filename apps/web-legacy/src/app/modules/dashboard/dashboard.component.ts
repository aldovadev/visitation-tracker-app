import { Component, ViewChild, OnInit } from '@angular/core';
import {
  ChartComponent,
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexDataLabels,
  ApexTooltip,
  ApexStroke,
  ApexFill,
  ApexGrid,
  ApexLegend,
  ApexPlotOptions,
} from 'ng-apexcharts';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

import { company } from 'src/app/models/company.model';
import { visitorData, visitorResponse } from 'src/app/models/visitor.model';
import { RoleGuardService } from 'src/app/shared/service/auth/role-guard.service';
import { DashboardService } from 'src/app/shared/service/dashboard/dashboard.service';
import { EmployeeService } from 'src/app/shared/service/employee/employee.service';
import { VisitorManagementService } from 'src/app/shared/service/visitor/visitor-management.service';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  stroke: ApexStroke;
  tooltip: ApexTooltip;
  dataLabels: ApexDataLabels;
  fill: ApexFill;
  grid: ApexGrid;
  legend: ApexLegend;
  colors: string[];
};

export type barOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  xaxis: ApexXAxis;
  colors: string[];
  grid: ApexGrid;
};

type DashboardMetricCard = {
  title: string;
  value: number;
  icon: string;
  tone: 'cyan' | 'ocean' | 'mint' | 'ink';
  caption: string;
};

type DashboardVisitorSnapshot = {
  Incoming: visitorData[];
  Accepted: visitorData[];
  Rejected: visitorData[];
  Finished: visitorData[];
};

type DashboardData = {
  visitorsByStatus: DashboardVisitorSnapshot;
  companyCount: number;
  employeeCount: number;
};

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  @ViewChild('chart') chart!: ChartComponent;
  public chartOptions: ChartOptions = {
    series: [
      {
        name: 'Finished',
        data: [],
      },
      {
        name: 'Rejected',
        data: [],
      },
    ],
    chart: {
      height: 360,
      type: 'area',
      toolbar: {
        show: false,
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      curve: 'smooth',
      width: 3,
    },
    xaxis: {
      categories: [],
    },
    tooltip: {
      x: {
        format: 'MMM yyyy',
      },
    },
    fill: {
      type: 'gradient',
      gradient: {
        opacityFrom: 0.34,
        opacityTo: 0.04,
      },
    },
    grid: {
      borderColor: 'rgba(11, 31, 51, 0.08)',
      strokeDashArray: 4,
    },
    legend: {
      position: 'top',
      horizontalAlign: 'left',
    },
    colors: ['#19a7ce', '#ff6b6b'],
  };

  public barOptions: barOptions = {
    series: [
      {
        name: 'Visitors',
        data: [0, 0, 0, 0],
      },
    ],
    chart: {
      type: 'bar',
      height: 360,
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        borderRadius: 10,
        barHeight: '48%',
      },
    },
    dataLabels: {
      enabled: false,
    },
    xaxis: {
      categories: ['Incoming', 'Accepted', 'Rejected', 'Finished'],
    },
    colors: ['#0f4c81'],
    grid: {
      borderColor: 'rgba(11, 31, 51, 0.08)',
      strokeDashArray: 4,
    },
  };

  metrics: DashboardMetricCard[] = [];
  statusBreakdown = [
    { label: 'Incoming', value: 0, accent: 'cyan' },
    { label: 'Accepted', value: 0, accent: 'ocean' },
    { label: 'Rejected', value: 0, accent: 'mint' },
    { label: 'Finished', value: 0, accent: 'ink' },
  ];
  isLoading = true;
  lastUpdatedLabel = 'Loading...';

  private readonly statusOrder: Array<keyof DashboardVisitorSnapshot> = [
    'Incoming',
    'Accepted',
    'Rejected',
    'Finished',
  ];

  constructor(
    private roleService: RoleGuardService,
    private dashboardService: DashboardService,
    private visitorManagementService: VisitorManagementService,
    private employeeService: EmployeeService
  ) { }

  ngOnInit(): void {
    this.loadDashboard();
  }

  refreshDashboard(): void {
    this.loadDashboard();
  }

  private loadDashboard(): void {
    this.isLoading = true;

    this.getDashboardData().subscribe((snapshot) => {
      this.applyDashboardSnapshot(snapshot);
      this.isLoading = false;
      this.lastUpdatedLabel = new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    });
  }

  private getDashboardData(): Observable<DashboardData> {
    const visitorRequests = this.statusOrder.reduce((requests, status) => {
      requests[status] = this.visitorManagementService.getVisitor(status).pipe(
        map((res: visitorResponse) => res.data),
        catchError(() => of([]))
      );

      return requests;
    }, {} as Record<keyof DashboardVisitorSnapshot, Observable<visitorData[]>>);

    return forkJoin(visitorRequests).pipe(
      switchMap((visitorsByStatus) => {
        const userInfo = this.roleService.getUserInfo();
        const isAdmin = userInfo.userRole === 'Admin';
        const companyRequest = isAdmin
          ? this.dashboardService.getCompany().pipe(
            map((res: { data: company[] }) =>
              res.data.filter((item) => item.userRole === 'Company')
            ),
            catchError(() => of([] as company[]))
          )
          : of([
            {
              id: Number(userInfo.id),
              companyName: userInfo.companyName,
              email: userInfo.email,
              phoneNumber: '',
              address: '',
              serviceId: 0,
              password: '',
              userRole: userInfo.userRole,
              status: 'Active',
              createdAt: '',
              updatedAt: '',
            },
          ] as company[]);

        return companyRequest.pipe(
          switchMap((companies) => {
            if (!companies.length) {
              return of({ visitorsByStatus, companyCount: 0, employeeCount: 0 });
            }

            return forkJoin(
              companies.map((companyItem) =>
                this.employeeService.getEmployee(String(companyItem.id)).pipe(
                  map((res: { data: unknown[] }) => res.data.length),
                  catchError(() => of(0))
                )
              )
            ).pipe(
              map((employeeCounts) => ({
                visitorsByStatus,
                companyCount: companies.length,
                employeeCount: employeeCounts.reduce((total, count) => total + count, 0),
              }))
            );
          })
        );
      }),
      catchError(() =>
        of({
          visitorsByStatus: {
            Incoming: [],
            Accepted: [],
            Rejected: [],
            Finished: [],
          },
          companyCount: 0,
          employeeCount: 0,
        })
      )
    );
  }

  private applyDashboardSnapshot(snapshot: DashboardData): void {
    const incomingCount = snapshot.visitorsByStatus.Incoming.length;
    const acceptedCount = snapshot.visitorsByStatus.Accepted.length;
    const rejectedCount = snapshot.visitorsByStatus.Rejected.length;
    const finishedCount = snapshot.visitorsByStatus.Finished.length;
    const totalVisitors = incomingCount + acceptedCount + rejectedCount + finishedCount;
    const isAdmin = this.roleService.getUserInfo().userRole === 'Admin';

    this.metrics = [
      {
        title: 'Visitors in flow',
        value: totalVisitors,
        icon: 'audit',
        tone: 'cyan',
        caption: `${incomingCount} currently awaiting action`,
      },
      {
        title: 'Employees enrolled',
        value: snapshot.employeeCount,
        icon: 'team',
        tone: 'ocean',
        caption: 'Recognition-ready employee records',
      },
      {
        title: isAdmin ? 'Company accounts' : 'Closed loop visits',
        value: isAdmin ? snapshot.companyCount : finishedCount,
        icon: isAdmin ? 'bank' : 'check-circle',
        tone: 'mint',
        caption: isAdmin
          ? 'Active operators currently managed'
          : `${acceptedCount} visits approved for the next step`,
      },
      {
        title: 'Rejection pressure',
        value: rejectedCount,
        icon: 'alert',
        tone: 'ink',
        caption: 'Monitor friction in approvals and arrivals',
      },
    ];

    this.statusBreakdown = [
      { label: 'Incoming', value: incomingCount, accent: 'cyan' },
      { label: 'Accepted', value: acceptedCount, accent: 'ocean' },
      { label: 'Rejected', value: rejectedCount, accent: 'mint' },
      { label: 'Finished', value: finishedCount, accent: 'ink' },
    ];

    this.barOptions = {
      ...this.barOptions,
      series: [
        {
          name: 'Visitors',
          data: [incomingCount, acceptedCount, rejectedCount, finishedCount],
        },
      ],
    };

    const monthlyTrend = this.buildMonthlyTrend(snapshot.visitorsByStatus);

    this.chartOptions = {
      ...this.chartOptions,
      xaxis: {
        ...this.chartOptions.xaxis,
        categories: monthlyTrend.categories,
      },
      series: [
        {
          name: 'Finished',
          data: monthlyTrend.finished,
        },
        {
          name: 'Rejected',
          data: monthlyTrend.rejected,
        },
      ],
    };
  }

  private buildMonthlyTrend(visitorsByStatus: DashboardVisitorSnapshot): {
    categories: string[];
    finished: number[];
    rejected: number[];
  } {
    const monthLabels: string[] = [];
    const monthKeys: string[] = [];

    for (let offset = 5; offset >= 0; offset -= 1) {
      const current = new Date();
      current.setMonth(current.getMonth() - offset, 1);
      current.setHours(0, 0, 0, 0);
      monthKeys.push(`${current.getFullYear()}-${current.getMonth()}`);
      monthLabels.push(
        current.toLocaleString('en-US', {
          month: 'short',
          year: 'numeric',
        })
      );
    }

    const aggregateByMonth = (items: visitorData[]) => {
      const counts = new Map<string, number>();

      items.forEach((item) => {
        const timestamp = new Date(item.updatedAt || item.startDate || item.createdAt);

        if (Number.isNaN(timestamp.getTime())) {
          return;
        }

        const key = `${timestamp.getFullYear()}-${timestamp.getMonth()}`;
        counts.set(key, (counts.get(key) || 0) + 1);
      });

      return monthKeys.map((key) => counts.get(key) || 0);
    };

    return {
      categories: monthLabels,
      finished: aggregateByMonth(visitorsByStatus.Finished),
      rejected: aggregateByMonth(visitorsByStatus.Rejected),
    };
  }
}
