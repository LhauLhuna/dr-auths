import globals from 'globals';
import pluginJs from '@eslint/js';
import eslintConfigGoogle from 'eslint-config-google';

export default [
  {
    files: ['**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      ecmaVersion: 2023,
      globals: {
        ...globals.node,
      },
    },
  },
  pluginJs.configs.recommended,
  eslintConfigGoogle,
  {
    rules: {
      'max-len': ['error', 130],
      'indent': ['error', 2],
      'new-cap': 0,
      'object-curly-spacing': ['error', 'always'],
      'no-undef': 'off',
      'no-process-env': 'off',
      'valid-jsdoc': 'off',
      'require-jsdoc': 'off',
    },
  },
];
