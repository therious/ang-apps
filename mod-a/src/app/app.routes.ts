import { Routes } from '@angular/router';
import { CounterComponent } from './components/counter/counter.component';
import { TodosComponent } from './components/todos/todos.component';

// Paths are relative (no leading "/") so this same route array works both
// mounted at the app root (standalone) and as federated children under a
// host's own path prefix, e.g. "a/counter" when loaded into the shell.
export const routes: Routes = [
  { path: 'counter', component: CounterComponent },
  { path: 'todos', component: TodosComponent },
  { path: '', redirectTo: 'counter', pathMatch: 'full' },
];
