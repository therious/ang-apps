# ang-apps

A folder of independently-runnable Angular apps that talk to each other via
[native federation](https://github.com/angular-architects/module-federation-plugin).
Each subfolder is its own self-contained Angular CLI project (own
`package.json`, own `node_modules`) — there is no shared workspace tooling
here, treat each one as a standalone app.

- **mod-a/** — the NgRx Signal Store demo. Runs standalone with its own nav
  (Counter / Todos), and also exposes both its `AppComponent` (`./Component`)
  and its route table (`./routes`) as native-federation **remotes**, so a
  host can mount mod-a's whole nav-plus-screens as child routes under its
  own path prefix.
- **shell/** — a minimal host app. Its menu is built from
  `shell/src/app/remote-modules.ts`, a small config listing the remotes it
  knows about (currently just `mod-a`) — each entry becomes both a route
  (named after the module, lower case) and a capitalized menu label. `Intro`
  is a fixed first entry, a plain local route with no remote involved;
  `Mod-a` is derived from that config and lazy-loads mod-a as a federated
  remote.

## How the two are wired together

`shell/src/assets/federation.manifest.json` is the configuration that tells
the shell where each remote is running:

```json
{
  "mod-a": "http://localhost:5201/remoteEntry.json"
}
```

This is a plain static asset, not baked into the JS bundle, so it can be
edited (or swapped per environment) without rebuilding the shell. It is only
read to resolve a remote's URL — nothing is fetched from mod-a until you
actually navigate to its route in the shell, so start order between the two
apps does not matter, only that mod-a is running by the time you navigate.

`shell/src/app/app.routes.ts` builds one route per entry in
`remote-modules.ts`, path named after the module (`mod-a`), mounting both the
remote's own `AppComponent` (so its nav renders) and its routes as that
component's children:

```ts
{
  path: 'mod-a',
  loadComponent: () => loadRemoteModule('mod-a', './Component').then(m => m.AppComponent),
  loadChildren: () => loadRemoteModule('mod-a', './routes').then(m => m.routes),
}
```

Because mod-a's own `app.routes.ts` uses relative paths (`counter`, `todos`,
no leading slash), the same route table works both mounted at mod-a's own
root (standalone, e.g. `localhost:4201/counter`) and as federated children
under the shell's prefix (`localhost:4200/a/counter`).

### The two ports per app, and why `5201` and not `4201`

This is the single most common source of confusion when running these apps
locally, so it's worth spelling out.

Each app's `serve` target (`ng serve` / `npm start`) actually starts **two**
servers, not one:

1. **The real Angular dev server** — the familiar one, e.g. mod-a on `4201`,
   shell on `4200` (set in each app's `angular.json`, `serve-original`
   target). This is what you open in a browser to use the app directly.
2. **A companion server** run by the native-federation build tool itself
   (internally a small `browser-sync` instance) — mod-a on `5201`, shell on
   `5200` (set in each app's `angular.json`, `serve` target's own `port`
   option — pinned to avoid the two apps colliding on an auto-picked port).

**In dev mode (`ng serve`), a remote's exposed modules — the actual chunk
files like `routes.js` — are only ever served from the companion server,
kept in memory. They are never written to the real dev server's output
during `ng serve`.** `remoteEntry.json` and the shared vendor chunks
(`@angular/core`, etc.) usually also get written to the real dev server's
`dist/` output as a side effect of the build, so a request for
`remoteEntry.json` on the *real* dev-server port can appear to work — but
it's a stale-but-often-accurate copy, and the exposed chunk it points to
(`routes.js`) will 404 there. This is exactly the trap: everything looks
fine until you actually try to load the remote, and the error
(`404 routes.js`) doesn't obviously point at "wrong port."

**The rule for local dev: `federation.manifest.json` must always point at
the companion port (5201 for mod-a), never the real dev-server port
(4201).**

### Deploying to real servers

The two-port split above is a **dev-only** artifact of how the native-federation
build tool runs `ng serve`. It does not exist in a production build.

Running `ng build` (`write: true`, `dev: false`) writes *everything* —
`remoteEntry.json`, the exposed chunks, and the shared vendor chunks — to a
single output directory (`dist/<project>/browser/`), meant to be served as
static files by whatever web server / CDN hosts that app. There is no
separate companion port in production; the whole app, including everything
native-federation needs, comes from the one origin the app is deployed to.

So when deploying:

1. Build each app for production (`ng build` in `mod-a/`, `ng build` in
   `shell/`) and deploy each `dist/<project>/browser/` directory to its own
   origin (e.g. `https://mod-a.example.com/`, `https://shell.example.com/`).
2. Update `shell/src/assets/federation.manifest.json` to point at mod-a's
   **real deployed origin**, not a port at all:
   ```json
   {
     "mod-a": "https://mod-a.example.com/remoteEntry.json"
   }
   ```
   Since this file is a plain static asset read at runtime (not baked into
   the shell's JS bundle), it can — and for multi-environment deployments,
   should — be swapped per environment (e.g. via a build/deploy step that
   writes the right manifest for staging vs. production) without rebuilding
   the shell.
3. Make sure mod-a's deployed origin sends CORS headers permissive enough
   for the shell's origin to fetch `remoteEntry.json` and the exposed/shared
   chunks cross-origin (the native-federation runtime running in the shell's
   page does a normal `fetch`/dynamic `import()` against mod-a's origin).
4. There is no equivalent of the "companion port" gotcha to worry about in
   production — if `remoteEntry.json` is reachable at the deployed origin,
   everything it references is too, since a single build step wrote all of
   it to the same place.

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

   Open http://localhost:4201 — you should see the signal store demo with
   its own Counter / Todos nav, running standalone. Leave this running.

3. Start the shell in a second terminal:

   ```bash
   cd ang-apps/shell && npm start
   ```

   Open http://localhost:4200 — you should see a "Shell" heading and a nav
   with two links, `Intro` (the default landing route) and `Mod-a`.

4. `Intro` is already showing — a small local screen, no remote involved.

5. Click **Mod-a**. mod-a's own AppComponent, including its Counter/Todos
   nav, should render inline under the shell's own nav, with URLs like
   `localhost:4200/mod-a/counter`.

6. Things worth checking while you're in there:
   - Browser console: no errors.
   - Network tab: shell should be fetching `remoteEntry.json` and JS chunks
     from `localhost:5201` (mod-a's companion port — see above), i.e. the
     routes are actually coming from mod-a's dev server at runtime, not from
     a copy bundled into the shell.
   - Only one copy of shared singletons (`@angular/core`, `rxjs`, etc.)
     should be loaded — look for chunk names like
     `_angular_core-<version>-dev.js` fetched once, not duplicated under the
     shell's own bundle.
   - Counter/Todos state inside the loaded demo should behave exactly as it
     does when visiting mod-a directly on :4201.

### If route `mod-a` fails to load mod-a

The most likely cause, by far: `shell/src/assets/federation.manifest.json`
is pointing at mod-a's real dev-server port (`4201`) instead of its
companion port (`5201`) — see "The two ports per app" above. The symptom is
specific and easy to misdiagnose: `remoteEntry.json` fetches fine (a stale
copy exists on the real dev-server port too), but the actual exposed chunk
404s — e.g. `404 Not Found http://localhost:4201/routes.js`. If you see
that, check the manifest is using `5201`, not `4201`.

Other things to check:

- mod-a isn't running at all, or its companion port drifted — check the
  mod-a terminal output; it lists all the URLs it's bound to. Confirm the
  `5201` one matches the manifest, and confirm it against
  `mod-a/angular.json`'s `serve` target `port` option if it doesn't.
- mod-a was started with something other than `ng serve`/`npm start` (e.g.
  a plain static file server pointed at an old `dist/`) — `remoteEntry.json`
  and the exposed chunks are only produced/served by the native-federation
  build/serve builders, which is what `ng build`/`ng serve` already use for
  this project, so this shouldn't normally come up.
