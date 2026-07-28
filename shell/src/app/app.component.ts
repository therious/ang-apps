import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { remoteModules } from './remote-modules';

interface MenuItem {
  readonly route: string;
  readonly label: string;
}

function capitalize(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly menuItems: MenuItem[] = [
    { route: 'intro', label: 'Intro' },
    ...remoteModules.map(({ name }) => ({ route: name, label: capitalize(name) })),
  ];
}
