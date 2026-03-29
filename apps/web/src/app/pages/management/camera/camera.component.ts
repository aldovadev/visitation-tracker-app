import { Component, inject, signal, OnInit, OnDestroy, ElementRef, viewChild, afterNextRender } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmTabsImports } from '@spartan-ng/helm/tabs';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCamera, lucideQrCode, lucideUser, lucideBuilding2, lucideScanLine,
} from '@ng-icons/lucide';
import { RecognizeService } from '../../../services/recognize/recognize.service';
import { NotificationService } from '../../../services/notification/notification.service';

@Component({
  selector: 'app-camera',
  imports: [
    ...HlmCardImports, ...HlmButtonImports, HlmBadge,
    ...HlmTabsImports, HlmSpinner, NgIcon,
  ],
  viewProviders: [
    provideIcons({ lucideCamera, lucideQrCode, lucideUser, lucideBuilding2, lucideScanLine }),
  ],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="font-heading text-2xl font-bold tracking-tight text-foreground">Recognition Console</h1>
        <p class="text-sm text-muted-foreground">Verify visitors and employees using face or QR recognition</p>
      </div>

      <hlm-tabs [tab]="activeTab()" class="w-full">
        <hlm-tabs-list class="grid w-full grid-cols-2">
          <button hlmTabsTrigger="face" class="gap-2" (click)="switchTab('face')">
            <ng-icon name="lucideCamera" class="h-4 w-4"></ng-icon>
            Face Recognition
          </button>
          <button hlmTabsTrigger="qr" class="gap-2" (click)="switchTab('qr')">
            <ng-icon name="lucideQrCode" class="h-4 w-4"></ng-icon>
            QR Scanner
          </button>
        </hlm-tabs-list>

        <!-- Face Tab -->
        <div hlmTabsContent="face">
          <div class="mt-4 grid gap-6 lg:grid-cols-2">
            <div hlmCard>
              <div hlmCardHeader>
                <h3 hlmCardTitle>Camera Feed</h3>
              </div>
              <div hlmCardContent>
                <div class="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
                  <video #videoElement autoplay playsinline class="h-full w-full object-cover"></video>
                  <canvas #overlayCanvas class="absolute inset-0 h-full w-full pointer-events-none"></canvas>
                  @if (!cameraActive()) {
                    <div class="absolute inset-0 flex items-center justify-center bg-muted">
                      <p class="text-sm text-muted-foreground">Camera not active</p>
                    </div>
                  }
                  @if (faceDetected()) {
                    <div class="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-emerald-500/90 px-3 py-1 text-xs font-medium text-white shadow-lg">
                      <span class="h-2 w-2 rounded-full bg-white animate-pulse"></span>
                      Face Detected
                    </div>
                  }
                </div>
                <canvas #canvasElement class="hidden"></canvas>
                <div class="mt-4 flex gap-2">
                  @if (!cameraActive()) {
                    <button hlmBtn class="flex-1 gap-2" (click)="startCamera()">
                      <ng-icon name="lucideCamera" class="h-4 w-4"></ng-icon>
                      Start Camera
                    </button>
                  } @else {
                    <button hlmBtn class="flex-1 gap-2" [disabled]="processing()" (click)="captureAndRecognize()">
                      @if (processing()) {
                        <hlm-spinner size="sm"></hlm-spinner>
                        Processing...
                      } @else {
                        <ng-icon name="lucideCamera" class="h-4 w-4"></ng-icon>
                        Capture
                      }
                    </button>
                    <button hlmBtn variant="outline" (click)="stopCamera()">Stop</button>
                  }
                </div>
              </div>
            </div>

            <!-- Result -->
            <div hlmCard>
              <div hlmCardHeader>
                <h3 hlmCardTitle>Recognition Result</h3>
              </div>
              <div hlmCardContent>
                @if (recognized()) {
                  <div class="space-y-4">
                    <div class="flex items-center gap-4">
                      <div class="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                        <ng-icon name="lucideUser" class="h-8 w-8 text-primary"></ng-icon>
                      </div>
                      <div>
                        <p class="text-lg font-bold text-foreground">{{ recognized()!.name }}</p>
                        <span hlmBadge [variant]="recognized()!.type === 'employee' ? 'default' : 'secondary'">
                          {{ recognized()!.type }}
                        </span>
                      </div>
                    </div>
                    <div class="grid gap-2 text-sm">
                      <div class="flex justify-between">
                        <span class="text-muted-foreground">Gender</span>
                        <span class="font-medium">{{ recognized()!.gender }}</span>
                      </div>
                      @if (recognized()!.destination) {
                        <div class="flex justify-between">
                          <span class="text-muted-foreground">Destination</span>
                          <span class="font-medium">{{ recognized()!.destination }}</span>
                        </div>
                      }
                      @if (recognized()!.status) {
                        <div class="flex justify-between">
                          <span class="text-muted-foreground">Status</span>
                          <span class="font-medium">{{ recognized()!.status }}</span>
                        </div>
                      }
                    </div>
                  </div>
                } @else {
                  <div class="flex h-40 items-center justify-center text-sm text-muted-foreground">
                    {{ processing() ? 'Analyzing...' : 'Capture an image to see results' }}
                  </div>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- QR Tab -->
        <div hlmTabsContent="qr">
          <div class="mt-4 grid gap-6 lg:grid-cols-2">
            <div hlmCard>
              <div hlmCardHeader>
                <h3 hlmCardTitle>QR Scanner</h3>
                <p hlmCardDescription>Point camera at a visitor or employee QR code</p>
              </div>
              <div hlmCardContent>
                @if (!qrScanning()) {
                  <div class="flex h-60 flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-border bg-muted/50">
                    <ng-icon name="lucideScanLine" class="h-10 w-10 text-muted-foreground"></ng-icon>
                    <button hlmBtn class="gap-2" (click)="startQrScanner()">
                      <ng-icon name="lucideQrCode" class="h-4 w-4"></ng-icon>
                      Start Scanner
                    </button>
                  </div>
                } @else {
                  <div class="space-y-3">
                    <div id="qr-reader" class="overflow-hidden rounded-lg"></div>
                    <button hlmBtn variant="outline" class="w-full" (click)="stopQrScanner()">Stop Scanner</button>
                  </div>
                }
              </div>
            </div>

            <div hlmCard>
              <div hlmCardHeader>
                <h3 hlmCardTitle>Scan Result</h3>
              </div>
              <div hlmCardContent>
                @if (qrResult()) {
                  <div class="space-y-4">
                    <div class="flex items-center gap-4">
                      <div class="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                        <ng-icon name="lucideUser" class="h-8 w-8 text-primary"></ng-icon>
                      </div>
                      <div>
                        <p class="text-lg font-bold text-foreground">{{ qrResult()!.name }}</p>
                        <span hlmBadge variant="secondary">visitor</span>
                      </div>
                    </div>
                    <div class="grid gap-2 text-sm">
                      <div class="flex justify-between">
                        <span class="text-muted-foreground">Gender</span>
                        <span class="font-medium">{{ qrResult()!.gender }}</span>
                      </div>
                      @if (qrResult()!.destination) {
                        <div class="flex justify-between">
                          <span class="text-muted-foreground">Destination</span>
                          <span class="font-medium">{{ qrResult()!.destination }}</span>
                        </div>
                      }
                      @if (qrResult()!.status) {
                        <div class="flex justify-between">
                          <span class="text-muted-foreground">Status</span>
                          <span class="font-medium">{{ qrResult()!.status }}</span>
                        </div>
                      }
                    </div>
                  </div>
                } @else {
                  <div class="flex h-40 items-center justify-center text-sm text-muted-foreground">
                    {{ qrProcessing() ? 'Looking up visitor...' : 'Scan a QR code to see results' }}
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </hlm-tabs>
    </div>
  `,
})
export class CameraComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private recognizeService = inject(RecognizeService);
  private notify = inject(NotificationService);

  videoElement = viewChild<ElementRef>('videoElement');
  canvasElement = viewChild<ElementRef>('canvasElement');
  overlayCanvas = viewChild<ElementRef>('overlayCanvas');

  activeTab = signal('face');
  cameraActive = signal(false);
  processing = signal(false);
  recognized = signal<any>(null);
  faceDetected = signal(false);
  qrScanning = signal(false);
  qrProcessing = signal(false);
  qrResult = signal<any>(null);

  private stream: MediaStream | null = null;
  private html5QrCode: any = null;
  private faceDetectionFrame = 0;

  ngOnInit(): void {
    const tab = this.route.snapshot.queryParams['tab'];
    if (tab === '1') this.activeTab.set('qr');
  }

  ngOnDestroy(): void {
    this.stopCamera();
    this.stopQrScanner();
  }

  switchTab(tab: string): void {
    this.activeTab.set(tab);
    this.stopCamera();
    this.stopQrScanner();
    this.recognized.set(null);
    this.qrResult.set(null);
  }

  async startCamera(): Promise<void> {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      const video = this.videoElement()?.nativeElement;
      if (video) {
        video.srcObject = this.stream;
        this.cameraActive.set(true);
        this.startFaceDetection();
      }
    } catch {
      this.notify.error('Unable to access camera');
    }
  }

  stopCamera(): void {
    this.faceDetectionFrame = 0;
    this.faceDetected.set(false);
    this.clearOverlay();
    this.stream?.getTracks().forEach(t => t.stop());
    this.stream = null;
    this.cameraActive.set(false);
  }

  private startFaceDetection(): void {
    if (typeof (window as any).FaceDetector === 'undefined') return;
    const detector = new (window as any).FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
    const video = this.videoElement()?.nativeElement;
    if (!video) return;

    const detect = async (): Promise<void> => {
      if (!this.cameraActive()) return;
      try {
        const faces = await detector.detect(video);
        this.faceDetected.set(faces.length > 0);
        this.drawOverlay(faces, video.videoWidth, video.videoHeight);
      } catch {
        // detection frame error, continue
      }
      this.faceDetectionFrame = requestAnimationFrame(detect);
    };

    video.addEventListener('playing', () => {
      this.faceDetectionFrame = requestAnimationFrame(detect);
    }, { once: true });
  }

  private drawOverlay(faces: any[], vw: number, vh: number): void {
    const canvas = this.overlayCanvas()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (faces.length === 0) return;
    const scaleX = canvas.width / vw;
    const scaleY = canvas.height / vh;
    for (const face of faces) {
      const { x, y, width, height } = face.boundingBox;
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * scaleX, y * scaleY, width * scaleX, height * scaleY);
    }
  }

  private clearOverlay(): void {
    const canvas = this.overlayCanvas()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  captureAndRecognize(): void {
    const video = this.videoElement()?.nativeElement;
    const canvas = this.canvasElement()?.nativeElement;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob: Blob | null) => {
      if (!blob) return;
      this.processing.set(true);

      const formData = new FormData();
      formData.append('images', blob, 'capture.jpg');

      this.recognizeService.recognizeImage(formData).subscribe({
        next: (res: any) => {
          this.processing.set(false);
          if (res.type === 'visitor' || res.type === 'employee') {
            this.recognized.set({
              name: res.data?.name || 'Unknown',
              type: res.type,
              gender: res.data?.gender || '-',
              destination: res.data?.destination?.companyName,
              status: res.data?.status?.statusName,
            });
          } else {
            this.recognized.set(null);
            this.notify.warning('No match found');
          }
        },
        error: () => {
          this.processing.set(false);
          this.notify.error('Recognition failed');
        },
      });
    }, 'image/jpeg');
  }

  async startQrScanner(): Promise<void> {
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      this.html5QrCode = new Html5Qrcode('qr-reader');
      this.qrScanning.set(true);
      this.qrResult.set(null);

      await this.html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText: string) => this.onQrCodeScanned(decodedText),
        () => { },
      );
    } catch {
      this.qrScanning.set(false);
      this.notify.error('Unable to start QR scanner');
    }
  }

  async stopQrScanner(): Promise<void> {
    if (this.html5QrCode) {
      try {
        await this.html5QrCode.stop();
      } catch {
        // scanner may already be stopped
      }
      this.html5QrCode = null;
    }
    this.qrScanning.set(false);
  }

  private onQrCodeScanned(text: string): void {
    this.stopQrScanner();
    const visitorId = text.trim();
    if (!visitorId) {
      this.notify.warning('Empty QR code');
      return;
    }

    this.qrProcessing.set(true);
    this.recognizeService.recognizeQR(visitorId).subscribe({
      next: (res: any) => {
        this.qrProcessing.set(false);
        if (res.data) {
          this.qrResult.set({
            name: res.data.name || 'Unknown',
            gender: res.data.gender || '-',
            destination: res.data.destination?.companyName,
            status: res.data.status?.statusName,
          });
        } else {
          this.notify.warning('No visitor found for this QR code');
        }
      },
      error: () => {
        this.qrProcessing.set(false);
        this.notify.error('QR lookup failed');
      },
    });
  }
}
