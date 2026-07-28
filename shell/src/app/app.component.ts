import { Component, ViewChild, ViewContainerRef } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { loadRemoteModule } from '@angular-architects/native-federation';

interface RemoteModule {
  name: string;
  exposedModule: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NgFor, NgIf],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly remoteModules: RemoteModule[] = [
    { name: 'mod-a', exposedModule: './Component' },
  ];

  @ViewChild('outlet', { read: ViewContainerRef }) outlet!: ViewContainerRef;

  errorMessage = '';

  async load(mod: RemoteModule): Promise<void> {
    this.errorMessage = '';
    this.outlet.clear();
    try {
      const remoteModule = await loadRemoteModule(mod.name, mod.exposedModule);
      this.outlet.createComponent(remoteModule.AppComponent);
    } catch (err) {
      this.errorMessage = `Failed to load ${mod.name}: ${err}`;
    }
  }
}
