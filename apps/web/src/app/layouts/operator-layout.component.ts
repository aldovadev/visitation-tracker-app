import { Component, signal, inject, computed } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideLayoutDashboard,
  lucideUsers,
  lucideUserCheck,
  lucideBuilding2,
  lucideCamera,
  lucideLogOut,
  lucidePanelLeftClose,
  lucidePanelLeftOpen,
  lucideSun,
  lucideMoon,
} from '@ng-icons/lucide';
import { RoleService } from '../services/auth/role.service';
import { AuthService } from '../services/auth/auth.service';
import { VisitorManagementService } from '../services/visitor/visitor-management.service';
import { LogoComponent } from '../components/shared/logo.component';

@Component({
  selector: 'app-operator-layout',
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    ...HlmButtonImports, HlmBadge, ...HlmAvatarImports, NgIcon, LogoComponent,
  ],
  viewProviders: [
    provideIcons({
      lucideLayoutDashboard, lucideUsers, lucideUserCheck, lucideBuilding2,
      lucideCamera, lucideLogOut, lucidePanelLeftClose, lucidePanelLeftOpen,
      lucideSun, lucideMoon,
    }),
  ],
  template: `
    <div class="flex min-h-screen">
      <!-- Sidebar -->
      <aside
        class="sticky top-0 z-40 flex h-screen flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-300"
        [class.w-64]="!collapsed()"
        [class.w-16]="collapsed()">

        <!-- Brand -->
        <div class="flex h-16 items-center border-b border-sidebar-border px-4"
             [class.justify-center]="collapsed()">
          @if (!collapsed()) {
            <div class="flex items-center gap-2">
              <app-logo [size]="24" />
              <span class="font-heading text-sm font-bold tracking-[0.2em] uppercase text-sidebar-foreground">
                Visitrack
              </span>
            </div>
          } @else {
            <app-logo [size]="28" />
          }
        </div>

        <!-- User Profile -->
        @if (!collapsed()) {
          <div class="border-b border-sidebar-border p-4">
            <div class="flex items-center gap-3">
              <span hlmAvatar variant="small">
                <span hlmAvatarFallback class="bg-sidebar-accent text-sidebar-accent-foreground text-xs">
                  {{ userInitials() }}
                </span>
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-sidebar-foreground">{{ userName() }}</p>
                <p class="truncate text-xs text-sidebar-foreground/60">{{ userRole() }}</p>
              </div>
            </div>
          </div>
        }

        <!-- Navigation -->
        <nav class="flex-1 space-y-1 p-2">
          @for (item of navItems(); track item.path) {
            @if (!item.adminOnly || isAdmin()) {
              <a [routerLink]="item.path"
                 routerLinkActive="bg-sidebar-accent text-sidebar-accent-foreground"
                 [routerLinkActiveOptions]="{exact: item.exact}"
                 class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                 [class.justify-center]="collapsed()">
                <ng-icon [name]="item.icon" class="h-5 w-5 shrink-0" />
                @if (!collapsed()) {
                  <span class="flex-1">{{ item.label }}</span>
                  @if (item.badge && item.badge() > 0) {
                    <span hlmBadge variant="default" class="ml-auto h-5 min-w-5 justify-center rounded-full px-1.5 text-[10px]">
                      {{ item.badge() }}
                    </span>
                  }
                }
              </a>
            }
          }
        </nav>

        <!-- Logout -->
        <div class="border-t border-sidebar-border p-2">
          <button (click)="logout()"
                  class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/70 transition-colors hover:bg-destructive/10 hover:text-destructive"
                  [class.justify-center]="collapsed()">
            <ng-icon name="lucideLogOut" class="h-5 w-5 shrink-0" />
            @if (!collapsed()) {
              <span>Sign Out</span>
            }
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <div class="flex flex-1 flex-col">
        <!-- Header -->
        <header class="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/80 px-6 backdrop-blur-lg">
          <button hlmBtn variant="ghost" size="icon" (click)="toggleSidebar()">
            <ng-icon [name]="collapsed() ? 'lucidePanelLeftOpen' : 'lucidePanelLeftClose'" class="h-5 w-5" />
          </button>

          <div class="flex-1"></div>

          <button hlmBtn variant="ghost" size="icon" (click)="toggleTheme()">
            <ng-icon [name]="isDark() ? 'lucideSun' : 'lucideMoon'" class="h-5 w-5" />
          </button>

          <div class="flex items-center gap-3">
            <div class="text-right">
              <p class="text-sm font-medium">{{ userName() }}</p>
              <p class="text-xs text-muted-foreground">{{ userEmail() }}</p>
            </div>
            <span hlmAvatar variant="small">
              <span hlmAvatarFallback class="text-xs">{{ userInitials() }}</span>
            </span>
          </div>
        </header>

        <!-- Page Content -->
        <main class="flex-1 p-6">
          <div class="mx-auto max-w-7xl">
            <router-outlet />
          </div>
        </main>
      </div>
    </div>
  `,
})
export class OperatorLayoutComponent {
  private router = inject(Router);
  private authService = inject(AuthService);
  private roleService = inject(RoleService);
  private visitorMgmt = inject(VisitorManagementService);

  collapsed = signal(false);
  isDark = signal(false);

  userName = computed(() => {
    try { return this.roleService.getUserInfo().companyName; }
    catch { return 'User'; }
  });
  userEmail = computed(() => {
    try { return this.roleService.getUserInfo().email; }
    catch { return ''; }
  });
  userRole = computed(() => {
    try { return this.roleService.getUserRole(); }
    catch { return ''; }
  });
  userInitials = computed(() => {
    const name = this.userName();
    return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
  });

  incomingCount = signal(0);

  navItems = computed(() => [
    { path: '/dashboard', icon: 'lucideLayoutDashboard', label: 'Dashboard', exact: true, adminOnly: false, badge: null },
    { path: '/dashboard/user-management', icon: 'lucideBuilding2', label: 'Company Accounts', exact: false, adminOnly: true, badge: null },
    { path: '/dashboard/visitor-management', icon: 'lucideUserCheck', label: 'Visitor Queue', exact: false, adminOnly: false, badge: this.incomingCount },
    { path: '/dashboard/employee-management', icon: 'lucideUsers', label: 'Employee Directory', exact: false, adminOnly: false, badge: null },
    { path: '/dashboard/camera-management', icon: 'lucideCamera', label: 'Recognition Console', exact: false, adminOnly: false, badge: null },
  ]);

  isAdmin(): boolean {
    try { return this.roleService.isAdmin(); }
    catch { return false; }
  }

  toggleSidebar(): void {
    this.collapsed.update(v => !v);
  }

  toggleTheme(): void {
    this.isDark.update(v => !v);
    document.documentElement.classList.toggle('dark', this.isDark());
    localStorage.setItem('theme', this.isDark() ? 'dark' : 'light');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  constructor() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      this.isDark.set(true);
      document.documentElement.classList.add('dark');
    }
  }
}
