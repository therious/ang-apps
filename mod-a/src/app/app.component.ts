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
  styles: [
    `
      nav {
        display: flex;
        gap: 0.5rem;
        margin-bottom: 1rem;
        padding-bottom: 0.5rem;
        border-bottom: 1px solid #ccc;
      }
      nav a {
        padding: 0.25rem 0.75rem;
        border-radius: 4px;
        text-decoration: none;
        color: inherit;
      }
      nav a.active {
        background: #1976d2;
        color: white;
      }
    `,
  ],
})
export class AppComponent {}
