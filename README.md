# ang-apps

A folder of independently-runnable Angular apps that talk to each other via
[native federation](https://github.com/angular-architects/module-federation-plugin).
Each subfolder is its own self-contained Angular CLI project (own
`package.json`, own `node_modules`) — there is no shared workspace tooling
here, treat each one as a standalone app.

- **mod-a/** — the NgRx Signal Store demo. Runs standalone, and also exposes
  its `AppComponent` as a native-federation **remote** (`./Component`).
- **shell/** — a minimal host app. Lists the remote modules it knows about
  (currently just `mod-a`) and can load one on demand.

## How the two are wired together

`shell/src/assets/federation.manifest.json` is the configuration that tells
the shell where each remote is running:

```json
{
  "mod-a": "http://localhost:4201/remoteEntry.json"
}
```

This is a plain static asset, not baked into the JS bundle, so it can be
edited (or swapped per environment) without rebuilding the shell. It is only
read to resolve a remote's URL — nothing is fetched from mod-a until you
actually click "Load" in the shell UI, so start order between the two apps
does not matter, only that mod-a is running by the time you click.

## Manual test

1. Install dependencies for both apps (only needed once, or after a
   `package.json` change):

   ```bash
   cd ang-apps/mod-a && npm install
   cd ang-apps/shell && npm install
   ```

2. Start mod-a in one terminal:

   ```bash
   cd ang-apps/mod-a && npm start
   ```

   Open http://localhost:4201 — you should see the signal store demo
   (Counter + Todos) running standalone. Leave this running.

3. Start the shell in a second terminal:

   ```bash
   cd ang-apps/shell && npm start
   ```

   Open http://localhost:4200 — you should see a "Shell" heading, a "Known
   remote modules" list with one entry, `mod-a`, and a Load button next to
   it.

4. Click **Load** next to `mod-a`. The signal store demo (Counter + Todos)
   should render inline on the shell page, below the list — no page
   navigation, no full reload.

5. Things worth checking while you're in there:
   - Browser console: no errors.
   - Network tab: shell should be fetching `remoteEntry.json` and JS chunks
     from `localhost:4201`, i.e. the component is actually coming from
     mod-a's dev server at runtime, not from a copy bundled into the shell.
   - Only one copy of shared singletons (`@angular/core`, `rxjs`, etc.)
     should be loaded — look for chunk names like
     `_angular_core-<version>-dev.js` fetched once, from port 4201, not
     duplicated under the shell's own bundle.
   - Counter/Todos state inside the loaded demo should behave exactly as it
     does when visiting mod-a directly on :4201.

### If Load fails

The shell shows the error inline. Most likely causes:

- mod-a isn't running, or isn't running on port 4201 — check
  `shell/src/assets/federation.manifest.json` matches whatever port mod-a
  actually serves on (`ng serve` for mod-a defaults to 4201, set in
  `mod-a/angular.json`'s `serve-original` target).
- mod-a was started with something other than `ng serve`/`npm start` (e.g.
  a plain static file server pointed at an old `dist/`) — `remoteEntry.json`
  is only produced by the native-federation build/serve builders, which is
  what `ng build`/`ng serve` already use for this project, so this
  shouldn't normally come up.
