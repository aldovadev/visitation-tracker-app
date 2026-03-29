import { Component, input } from '@angular/core';

@Component({
  selector: 'app-logo',
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <rect width="32" height="32" rx="6" fill="#1a1a3e" />
      <path d="M9 8 L16 26 L23 8 L19.5 8 L16 19 L12.5 8 Z" fill="#4ea8de" />
    </svg>
  `,
})
export class LogoComponent {
  size = input(32);
}
