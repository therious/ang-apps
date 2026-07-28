import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { BComponent } from './b/b.component';

export const routes: Routes = [
  {
    path: 'a',
    loadChildren: () =>
      loadRemoteModule('mod-a', './routes').then((m) => m.routes),
  },
  { path: 'b', component: BComponent },
  { path: '', redirectTo: 'a', pathMatch: 'full' },
];
