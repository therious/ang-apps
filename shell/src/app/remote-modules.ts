export interface RemoteModuleConfig {
  readonly name: string;
}

// Single source of truth for which federated remotes the shell knows about.
// Both the route path and the menu label are derived from `name` -- see
// app.routes.ts and app.component.ts -- so adding a remote here is enough
// to make it routable and show up in the nav.
export const remoteModules: RemoteModuleConfig[] = [{ name: 'mod-a' }];
