import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideLogIn } from '@ng-icons/lucide';
import { LogoComponent } from '../components/shared/logo.component';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ...HlmButtonImports, NgIcon, LogoComponent],
  viewProviders: [provideIcons({ lucideEye, lucideLogIn })],
  template: `
    <div class="min-h-screen flex flex-col">
      <!-- Navbar -->
      <header class="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60">
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a routerLink="/" class="flex items-center gap-2">
            <app-logo [size]="28" />
            <span class="font-heading text-lg font-bold tracking-[0.24em] uppercase text-foreground">
              Visitrack
            </span>
          </a>

          <nav class="hidden items-center gap-1 md:flex">
            <a routerLink="/" routerLinkActive="bg-accent/50 text-accent-foreground" [routerLinkActiveOptions]="{exact: true}"
               class="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Home
            </a>
            <a routerLink="/visitor" routerLinkActive="bg-accent/50 text-accent-foreground"
               class="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Register Visit
            </a>
            <a routerLink="/visitor/track" routerLinkActive="bg-accent/50 text-accent-foreground"
               class="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
              Track Visit
            </a>
          </nav>

          <a routerLink="/login" hlmBtn variant="outline" size="sm"
             class="gap-2 rounded-lg border-primary/30 px-4 py-2 text-primary hover:bg-primary hover:text-primary-foreground">
            <ng-icon name="lucideLogIn" class="h-4 w-4" />
            Sign In
          </a>
        </div>
      </header>

      <!-- Content -->
      <main class="flex-1">
        <router-outlet />
      </main>

      <!-- Footer -->
      <footer class="border-t border-border/40 bg-muted/30 py-6">
        <div class="mx-auto max-w-6xl px-4 text-center sm:px-6">
          <p class="text-xs tracking-widest uppercase text-muted-foreground">
            VISITRACK &middot; Visitor Management Platform
          </p>
        </div>
      </footer>
    </div>
  `,
})
export class PublicLayoutComponent { }
