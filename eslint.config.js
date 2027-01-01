import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { configs as wdio } from 'eslint-plugin-wdio';

export default tseslint.config(
    js.configs.recommended,
    wdio['flat/recommended'],
    {
        languageOptions: {
            globals: {
                ...globals.node,
            },
        },
        rules: {
            semi: ['error', 'always'],
            indent: [2, 4],

            'no-multiple-empty-lines': [2, { 'max': 1, 'maxEOF': 1 }],
            'array-bracket-spacing': ['error', 'never'],
            'brace-style': ['error', '1tbs', { allowSingleLine: true }],
            camelcase: ['error', { properties: 'never' }],
            'comma-spacing': ['error', { before: false, after: true }],
            'no-lonely-if': 'error',
            'no-else-return': 'error',
            'no-tabs': 'error',
            'no-trailing-spaces': ['error', {
                skipBlankLines: false,
                ignoreComments: false,
            }],
            quotes: ['error', 'single', { avoidEscape: true }],
            'unicode-bom': ['error', 'never'],
            'object-curly-spacing': ['error', 'always'],
            'keyword-spacing': ['error'],
            'require-atomic-updates': 0,
            'no-unexpected-multiline': 0,
        },
    },
    {
        files: ['**/*.{ts,mts,cts,tsx}'],
        extends: [tseslint.configs.base],
        rules: {
            'no-unused-vars': 'off',
            '@typescript-eslint/no-unused-vars': 'error',
            'no-undef': 'off',
            // allow overloads
            'no-redeclare': 'off',
        },
    },
);
