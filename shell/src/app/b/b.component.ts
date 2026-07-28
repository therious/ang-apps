import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-b',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>Route b</h2>
    <p>This is a built-in screen -- no remote module involved.</p>
  `,
})
export class BComponent {}
