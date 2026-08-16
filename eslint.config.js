import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';

export default [
  { ignores: ['**/dist/**', '**/node_modules/**', '**/coverage/**'] },

  js.configs.recommended,

  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_|^next$|^req$', varsIgnorePattern: '^_' },
      ],
    },
  },

  {
    files: ['server/**/*.js'],
    languageOptions: { globals: globals.node },
  },

  {
    files: ['shared/**/*.js', 'eslint.config.js', '**/*.config.js'],
    languageOptions: { globals: globals.node },
  },

  {
    files: ['client/**/*.{js,jsx}'],
    plugins: { react, 'react-hooks': reactHooks },
    languageOptions: {
      globals: globals.browser,
    },
    settings: { react: { version: 'detect' } },
    rules: {
      // Marks components referenced in JSX as used; without it every import
      // into a component file looks dead.
      'react/jsx-uses-react': 'error',
      'react/jsx-uses-vars': 'error',
      'react/jsx-key': 'error',
      ...reactHooks.configs.recommended.rules,
    },
  },

  {
    files: ['**/*.test.{js,jsx}', 'client/src/test/**'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
