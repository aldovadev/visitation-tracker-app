import { Component, OnDestroy, OnInit } from '@angular/core';
import { RoleGuardService } from '../../service/auth/role-guard.service';
import { NavigationEnd, Router } from '@angular/router';
import { NotificationService } from '../../service/notification/notification.service';
import { VisitorManagementService } from '../../service/visitor/visitor-management.service';
import { visitorResponse } from 'src/app/models/visitor.model';
import { Subject, interval, of } from 'rxjs';
import { catchError, filter, startWith, switchMap, takeUntil } from 'rxjs/operators';


@Component({
  selector: 'app-sidenav',
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.scss'],
})
export class SidenavComponent implements OnInit, OnDestroy {
  userRole: string = '';
  email: string = '';
  incomingData: number = 0;
  isCollapsed = false;
  canAccessOperations = false;
  activePageTitle = 'Dashboard';
  activePageDescription =
    'Track current operational activity, visitor load, employee coverage, and recognition readiness from one place.';
  private destroy$ = new Subject<void>();

  private readonly pageMeta: Record<string, { title: string; description: string }> = {
    '/dashboard': {
      title: 'Dashboard',
      description:
        'Track current operational activity, visitor load, employee coverage, and recognition readiness from one place.',
    },
    '/dashboard/visitor-management': {
      title: 'Visitor Management',
      description:
        'Review incoming requests, drive approval decisions, and monitor current visitor progress without leaving the control center.',
    },
    '/dashboard/employee-management': {
      title: 'Employee Directory',
      description:
        'Maintain employee recognition records, enrollment quality, and profile readiness for onsite identification workflows.',
    },
    '/dashboard/user-management': {
      title: 'Company Accounts',
      description:
        'Administer company operators, access readiness, and the basic profile data required for dashboard ownership.',
    },
    '/dashboard/camera-management': {
      title: 'Recognition Console',
      description:
        'Run face and QR-based arrival checks with a live operator surface designed for quick decision-making.',
    },
    '/dashboard/report': {
      title: 'Reports',
      description:
        'Inspect aggregate operational signals, visitor volume, and performance trends across your current visitation activity.',
    },
  };

  constructor(
    private roleService: RoleGuardService,
    private router: Router,
    private notification: NotificationService,
    private visitorManagementService: VisitorManagementService
  ) { }
  ngOnInit(): void {
    this.userRole = this.roleService.getUserInfo().userRole;
    this.email = this.roleService.getUserInfo().email;
    this.canAccessOperations = ['Admin', 'Company'].includes(this.userRole);
    this.syncPageMeta(this.router.url);
    this.watchRouteChanges();
    this.watchIncomingVisitors();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  watchRouteChanges(): void {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event) => {
        this.syncPageMeta(event.urlAfterRedirects);
      });
  }

  watchIncomingVisitors(): void {
    interval(20000)
      .pipe(
        startWith(0),
        switchMap(() =>
          this.visitorManagementService.getVisitor('Incoming').pipe(
            catchError((error) => {
              console.log(error);
              return of({
                message: 'Fallback incoming visitor response',
                status: 'error',
                company: '',
                data: [],
              } as visitorResponse);
            })
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((res: visitorResponse) => {
        this.visitorManagementService.incomingData = res.data.length;
        this.incomingData = res.data.length;
      });
  }

  syncPageMeta(url: string): void {
    const cleanUrl = url.split('?')[0];
    const meta = this.pageMeta[cleanUrl] || this.pageMeta['/dashboard'];

    this.activePageTitle = meta.title;
    this.activePageDescription = meta.description;
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
    this.notification.showNotification('check', '#52c41a', 'Logout Success');
  }
}
