import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// SignalStore slices are self-registering via { providedIn: 'root' } —
// no provideStore() call needed.
export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
