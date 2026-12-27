/**
 * ESLint flat config for rules that dependency-cruiser cannot express at the
 * import-graph level: banning raw `fetch` and direct `fetchWithRetry()` calls.
 * Both are covered by `npm run lint`, which is part of `npm run check` and CI.
 */
import tseslint from 'typescript-eslint';

const HTTP_MESSAGE =
  'Do not call fetch directly. Call httpGetJson from src/infrastructure/httpClient.ts through a service (see architecture-intent.md).';

export default tseslint.config(
  {
  files: ['src/**/*.ts'],
  languageOptions: { parser: tseslint.parser },
  rules: {
    'no-restricted-globals': ['error', { name: 'fetch', message: HTTP_MESSAGE }],
    'no-restricted-properties': [
      'error',
      { object: 'globalThis', property: 'fetch', message: HTTP_MESSAGE },
      { object: 'window', property: 'fetch', message: HTTP_MESSAGE },
      { object: 'global', property: 'fetch', message: HTTP_MESSAGE },
    ],
    'no-restricted-syntax': [
      'error',
      {
        selector: "CallExpression[callee.name='fetchWithRetry']",
        message: 'Do not call fetchWithRetry() directly. Use httpGetJson from src/infrastructure/httpClient.ts through a service (see architecture-intent.md).',
      },
    ],
  },
},
  {
    // The approved HTTP client is the single place allowed to call fetch.
    files: ['src/infrastructure/httpClient.ts'],
    rules: { 'no-restricted-globals': 'off', 'no-restricted-properties': 'off' },
  }
);
