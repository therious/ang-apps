import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-intro',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>Intro</h2>
    <p>This is a built-in screen -- no remote module involved.</p>
  `,
})
export class IntroComponent {}
