import { Component, input } from '@angular/core';

@Component({
  selector: 'app-logo',
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="6" fill="#1a1a3e" />
      <text x="16" y="24" text-anchor="middle" font-family="Sora, sans-serif" font-weight="700" font-size="22" fill="#4ea8de">V</text>
    </svg>
  `,
})
export class LogoComponent {
  size = input(32);
}
