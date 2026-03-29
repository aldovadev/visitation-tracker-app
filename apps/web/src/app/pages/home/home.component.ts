import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmDialogImports } from '@spartan-ng/helm/dialog';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideUserPlus,
  lucideSearch,
  lucideCamera,
  lucideBell,
  lucideArrowRight,
} from '@ng-icons/lucide';

@Component({
  selector: 'app-home',
  imports: [
    RouterLink, FormsModule,
    ...HlmButtonImports, ...HlmCardImports, HlmInput,
    ...HlmDialogImports, NgIcon,
  ],
  viewProviders: [
    provideIcons({ lucideUserPlus, lucideSearch, lucideCamera, lucideBell, lucideArrowRight }),
  ],
  template: `
    <!-- Hero -->
    <section class="relative overflow-hidden">
      <div class="absolute inset-0">
        <div class="hero-mesh"></div>
        <div class="hero-blob hero-blob-1"></div>
        <div class="hero-blob hero-blob-2"></div>
        <div class="hero-blob hero-blob-3"></div>
      </div>
      <div class="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 lg:py-40">
        <div class="mx-auto max-w-2xl text-center">
          <p class="mb-4 text-sm font-medium tracking-widest uppercase text-primary">
            Visitor Management Platform
          </p>
          <h1 class="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Streamline Your<br>Visitor Experience
          </h1>
          <p class="mt-6 text-lg leading-relaxed text-muted-foreground">
            Register visits, verify identity with facial recognition, and track visit status in real time.
            A modern, secure way to manage who enters your building.
          </p>
          <div class="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a routerLink="/visitor" hlmBtn size="lg" class="gap-2">
              <ng-icon name="lucideUserPlus" class="h-5 w-5"></ng-icon>
              Register a Visit
            </a>
            <hlm-dialog>
              <button hlmDialogTrigger hlmBtn variant="outline" size="lg" class="gap-2">
                <ng-icon name="lucideSearch" class="h-5 w-5"></ng-icon>
                Track My Visit
              </button>
              <ng-template hlmDialogPortal>
              <hlm-dialog-content class="sm:max-w-md">
                <hlm-dialog-header>
                  <h3 hlmDialogTitle>Track Your Visit</h3>
                  <p hlmDialogDescription>Enter your visitor ID to check your visit status.</p>
                </hlm-dialog-header>
                <div class="py-4">
                  <input hlmInput class="w-full" placeholder="Enter Visitor ID" [(ngModel)]="trackId" (keydown.enter)="goTrack()" />
                </div>
                <div hlmDialogFooter>
                  <button hlmBtn [disabled]="!trackId().trim()" (click)="goTrack()" class="gap-2">
                    <ng-icon name="lucideArrowRight" class="h-4 w-4"></ng-icon>
                    Track
                  </button>
                </div>
              </hlm-dialog-content>
              </ng-template>
            </hlm-dialog>
          </div>
        </div>
      </div>
    </section>

    <!-- Features -->
    <section class="border-t border-border/40 bg-muted/30">
      <div class="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div class="mb-12 text-center">
          <h2 class="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            How It Works
          </h2>
          <p class="mt-3 text-muted-foreground">Three simple steps to a secure visit</p>
        </div>
        <div class="grid gap-8 md:grid-cols-3">
          @for (feature of features; track feature.title) {
            <div hlmCard class="group relative border-border/40 transition-shadow hover:shadow-lg">
              <div hlmCardHeader>
                <div class="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <ng-icon [name]="feature.icon" class="h-5 w-5"></ng-icon>
                </div>
                <h3 hlmCardTitle class="text-lg">{{ feature.title }}</h3>
              </div>
              <div hlmCardContent>
                <p class="text-sm leading-relaxed text-muted-foreground">{{ feature.description }}</p>
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class HomeComponent {
  private router = inject(Router);

  trackId = signal('');

  features = [
    {
      icon: 'lucideUserPlus',
      title: 'Register Online',
      description: 'Fill in your details, pick a date and time, and receive a confirmation with OTP verification.',
    },
    {
      icon: 'lucideCamera',
      title: 'Face Verification',
      description: 'Upload a selfie that will be used for on-site facial recognition when you arrive.',
    },
    {
      icon: 'lucideBell',
      title: 'Real-Time Tracking',
      description: 'Track your visit status from submission through acceptance, arrival, and completion.',
    },
  ];

  goTrack(): void {
    const id = this.trackId().trim();
    if (id) {
      this.router.navigate(['/visitor/track'], { queryParams: { id } });
    }
  }
}
