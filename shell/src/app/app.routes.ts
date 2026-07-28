import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { BComponent } from './b/b.component';

export const routes: Routes = [
  {
    path: 'a',
    // "./Component" is mod-a's own AppComponent -- its nav plus a
    // <router-outlet> -- so mod-a's Counter/Todos menu renders here too,
    // not just the bare screen. "./routes" are its children, matched
    // against that inner outlet.
    loadComponent: () =>
      loadRemoteModule('mod-a', './Component').then((m) => m.AppComponent),
    loadChildren: () =>
      loadRemoteModule('mod-a', './routes').then((m) => m.routes),
  },
  { path: 'b', component: BComponent },
  { path: '', redirectTo: 'a', pathMatch: 'full' },
];
