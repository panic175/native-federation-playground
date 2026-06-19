import {withNativeFederation, shareAll} from '@angular-architects/native-federation/config';

export default withNativeFederation({

  name: 'mfe5',
  exposes: {
    './Component': './projects/mfe5/src/bootstrap.ts',
  },
  shared: {
    ...shareAll(
      { singleton: true, strictVersion: true, requiredVersion: 'auto' },
      {
        overrides: {
          '@angular/core': { singleton: true, strictVersion: true, requiredVersion: 'auto', includeSecondaries: {keepAll: true}},
        }
      }
    ),
  },
  skip: [
    'rxjs/ajax', 
    'rxjs/fetch',
    'rxjs/testing',
    'rxjs/webSocket',
  ],

  features: { 
    ignoreUnusedDeps: true,
    denseChunking: true,
    integrityHashes: true
  }
});
