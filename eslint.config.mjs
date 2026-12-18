import { defineConfig } from 'eslint/config';
import { base, generated, react } from '@stream-io/js-config/eslint';
import { reactNative } from '@stream-io/js-config/eslint/react-native';

const reactNativeFiles = [
  'packages/react-native-sdk/**',
  'sample-apps/react-native/**',
];

export default defineConfig(
  base,
  react,
  reactNative.map((config) => ({ ...config, files: reactNativeFiles })),
  // OpenAPI output: `yarn lint:gen` drops the imports the generator leaves unused.
  generated(['packages/**/src/gen/**/*.ts']),
  {
    name: 'feeds/style',
    rules: {
      'dot-notation': 'error',
      '@typescript-eslint/array-type': ['error', { default: 'array-simple' }],
      '@typescript-eslint/consistent-indexed-object-style': 'error',
    },
  },
  {
    // The Expo app typechecks with `jsx: react-native` (classic runtime, from
    // `expo/tsconfig.base`), so JSX references `React`: undo the `jsxPragma: null`
    // of the JSX-runtime preset.
    name: 'feeds/expo-classic-jsx',
    files: ['sample-apps/react-native/**/*.tsx'],
    languageOptions: {
      parserOptions: { jsxPragma: 'React' },
    },
  },
  {
    // SDK code logs through `@stream-io/logger`.
    name: 'feeds/no-console',
    files: ['packages/**/*.ts'],
    rules: {
      'no-console': 'error',
    },
  },
  {
    name: 'feeds/tests',
    files: ['**/*.test.ts'],
    rules: {
      'dot-notation': 'off',
      '@typescript-eslint/no-non-null-asserted-optional-chain': 'off',
    },
  },
  {
    // Docs snippets print results for the reader.
    name: 'feeds/docs-snippets',
    files: ['**/__integration-tests__/docs-snippets/*.test.ts'],
    rules: {
      'no-console': 'off',
    },
  },
);
