const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config');

module.exports = withNativeFederation({

  name: 'mod-a',

  exposes: {
    // No leading "./" on the value: the native-federation build tool
    // generates tsconfig.federation.json by filtering entry points whose
    // fileName starts with ".", so a "./"-prefixed path yields an empty
    // include array and TS18003 ("No inputs were found").
    //
    // Both are needed for a host to reproduce mod-a's own layout: "./Component"
    // is the AppComponent shell that renders the Counter/Todos nav plus a
    // <router-outlet>; "./routes" is the child route table that outlet
    // matches against. Exposing "./routes" alone gives a host only the bare
    // screens with no nav to switch between them.
    './Component': 'src/app/app.component.ts',
    './routes': 'src/app/app.routes.ts',
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto' }),
  },

  skip: [
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/testing',
    'rxjs/webSocket',
    // Add further packages you don't need at runtime
  ]

  // Please read our FAQ about sharing libs:
  // https://shorturl.at/jmzH0
  
});
