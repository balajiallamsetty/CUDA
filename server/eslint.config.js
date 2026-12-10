import { createRequire } from 'node:module';
import js from '@eslint/js';

const require = createRequire(import.meta.url);
const security = require('eslint-plugin-security');

export default [
  { ignores: ['node_modules/', 'coverage/'] },
  js.configs.recommended,
  security.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        __dirname: 'readonly',
        module: 'readonly',
        require: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        URL: 'readonly',
        fetch: 'readonly',
        AbortSignal: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      // Bracket access on request/mongoose objects is a known false positive.
      'security/detect-object-injection': 'off',
      // Storage paths are resolved inside storageService (path-traversal tests cover this).
      'security/detect-non-literal-fs-filename': 'off',
      // Admin search uses escaped user input in RegExp.
      'security/detect-non-literal-regexp': 'off',
    },
  },
];
