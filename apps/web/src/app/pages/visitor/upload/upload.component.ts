import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmProgressImports } from '@spartan-ng/helm/progress';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUpload, lucideImage, lucideCheck, lucideX } from '@ng-icons/lucide';
import { VisitorService } from '../../../services/visitor/visitor.service';
import { NotificationService } from '../../../services/notification/notification.service';

@Component({
  selector: 'app-upload',
  imports: [...HlmButtonImports, ...HlmCardImports, ...HlmProgressImports, NgIcon],
  viewProviders: [provideIcons({ lucideUpload, lucideImage, lucideCheck, lucideX })],
  template: `
    <div class="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4 py-12 sm:px-6">
      <div hlmCard class="w-full">
        <div hlmCardHeader class="text-center">
          <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <ng-icon name="lucideImage" class="h-7 w-7 text-primary"></ng-icon>
          </div>
          <h2 hlmCardTitle>Upload Your Photo</h2>
          <p hlmCardDescription>Take or upload a clear selfie for facial recognition at check-in</p>
        </div>
        <div hlmCardContent>
          @if (!preview()) {
            <label
              class="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary/50 hover:bg-muted/50"
              (dragover)="$event.preventDefault()"
              (drop)="onDrop($event)">
              <ng-icon name="lucideUpload" class="mb-3 h-10 w-10 text-muted-foreground"></ng-icon>
              <p class="text-sm font-medium text-foreground">Click to upload or drag and drop</p>
              <p class="mt-1 text-xs text-muted-foreground">PNG, JPG up to 2MB</p>
              <input type="file" class="hidden" accept="image/*" (change)="onFileSelect($event)" />
            </label>
          } @else {
            <div class="relative">
              <img [src]="preview()" alt="Preview" class="w-full rounded-lg object-cover" />
              <button hlmBtn variant="destructive" size="icon-sm" class="absolute right-2 top-2" (click)="removeFile()">
                <ng-icon name="lucideX" class="h-4 w-4"></ng-icon>
              </button>
            </div>
          }

          @if (uploading()) {
            <div class="mt-4">
              <hlm-progress [value]="uploadProgress()" class="h-2"></hlm-progress>
              <p class="mt-1 text-center text-xs text-muted-foreground">Uploading... {{ uploadProgress() }}%</p>
            </div>
          }

          @if (errorMsg()) {
            <p class="mt-3 text-center text-sm text-destructive">{{ errorMsg() }}</p>
          }
        </div>
        <div hlmCardFooter>
          <button hlmBtn class="w-full gap-2" [disabled]="!selectedFile() || uploading()" (click)="upload()">
            @if (uploading()) {
              Uploading...
            } @else {
              <ng-icon name="lucideCheck" class="h-4 w-4"></ng-icon>
              Submit Photo
            }
          </button>
        </div>
      </div>
    </div>
  `,
})
export class UploadComponent {
  private router = inject(Router);
  private visitorService = inject(VisitorService);
  private notify = inject(NotificationService);

  selectedFile = signal<File | null>(null);
  preview = signal('');
  uploading = signal(false);
  uploadProgress = signal(0);
  errorMsg = signal('');

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.handleFile(input.files[0]);
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) this.handleFile(file);
  }

  removeFile(): void {
    this.selectedFile.set(null);
    this.preview.set('');
    this.errorMsg.set('');
  }

  upload(): void {
    const file = this.selectedFile();
    const visitId = localStorage.getItem('visitId');
    if (!file || !visitId) {
      this.notify.error('Missing file or visit ID');
      return;
    }

    this.uploading.set(true);
    this.errorMsg.set('');

    const formData = new FormData();
    formData.append('images', file);

    this.uploadProgress.set(30);

    this.visitorService.uploadPicture(formData, visitId).subscribe({
      next: () => {
        this.uploadProgress.set(100);
        localStorage.removeItem('visitId');
        localStorage.removeItem('visitToken');
        localStorage.removeItem('expired_at');
        this.notify.success('Photo uploaded successfully! Your visit request is complete.');
        this.router.navigate(['/']);
      },
      error: () => {
        this.uploading.set(false);
        this.uploadProgress.set(0);
        this.errorMsg.set('Upload failed. Please try again.');
      },
    });
  }

  private handleFile(file: File): void {
    this.errorMsg.set('');
    if (file.size > 2 * 1024 * 1024) {
      this.errorMsg.set('File size must be less than 2MB');
      return;
    }
    if (!file.type.startsWith('image/')) {
      this.errorMsg.set('Only image files are allowed');
      return;
    }
    this.selectedFile.set(file);
    const reader = new FileReader();
    reader.onload = () => this.preview.set(reader.result as string);
    reader.readAsDataURL(file);
  }
}
