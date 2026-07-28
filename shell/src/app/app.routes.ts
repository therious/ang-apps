import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { IntroComponent } from './intro/intro.component';
import { remoteModules } from './remote-modules';

// One route per configured remote, path named after the module. "./Component"
// is the remote's own AppComponent -- its nav plus a <router-outlet> -- so
// the remote's own menu renders here too, not just a bare screen. "./routes"
// are its children, matched against that inner outlet.
const remoteRoutes: Routes = remoteModules.map(({ name }) => ({
  path: name,
  loadComponent: () =>
    loadRemoteModule(name, './Component').then((m) => m.AppComponent),
  loadChildren: () => loadRemoteModule(name, './routes').then((m) => m.routes),
}));

export const routes: Routes = [
  { path: 'intro', component: IntroComponent },
  ...remoteRoutes,
  { path: '', redirectTo: 'intro', pathMatch: 'full' },
];
