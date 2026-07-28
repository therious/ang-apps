import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>NgRx Signal Store — React-Like Pattern</h1>
    <nav>
      <a routerLink="counter" routerLinkActive="active">Counter</a>
      <a routerLink="todos" routerLinkActive="active">Todos</a>
    </nav>
    <router-outlet />
  `,
})
export class AppComponent {}
