import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

const FEATURES = [
  'landing',
  'color-editor',
  'live-preview',
  'contrast-audit',
  'cvd-simulator',
  'image-extract',
  'theme-export',
];

const featureBoundaryConfigs = FEATURES.map((feature) => {
  const otherFeaturePatterns = FEATURES.filter((other) => other !== feature).flatMap(
    (other) => [
      `@/features/${other}`,
      `@/features/${other}/**`,
      `../${other}`,
      `../${other}/**`,
      `../../${other}`,
      `../../${other}/**`,
    ],
  );

  return {
    files: [`src/features/${feature}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app', '@/app/*', '**/app/**'],
              message:
                'Features cannot import from src/app (unidirectional architecture: app -> features -> shared).',
            },
            {
              group: otherFeaturePatterns,
              message: `Cross-feature import blocked: "${feature}" must stay decoupled from other features. Coordinate via @/shared/theme or compose in src/app.`,
            },
            {
              group: ['@/shared/*/**', '../shared/*/**', '../../shared/*/**'],
              message:
                'Import from shared module barrels (@/shared/color, @/shared/theme, @/shared/ui) instead of deep internal paths.',
            },
          ],
        },
      ],
    },
  };
});

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
    },
  },
  reactRefresh.configs.vite(),
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app', '@/app/*', '@/features', '@/features/*', '**/app/**', '**/features/**'],
              message:
                'src/shared cannot import from src/features or src/app (unidirectional architecture: app -> features -> shared).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/shared/color/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'react', message: 'src/shared/color must remain framework-agnostic.' },
            { name: 'react-dom', message: 'src/shared/color must remain framework-agnostic.' },
            { name: 'zustand', message: 'src/shared/color must remain pure and stateless.' },
          ],
          patterns: [
            {
              group: [
                '@/app',
                '@/app/**',
                '@/features',
                '@/features/**',
                '**/app/**',
                '**/features/**',
                '@/shared/theme',
                '@/shared/theme/**',
                '@/shared/ui',
                '@/shared/ui/**',
                '../theme',
                '../theme/**',
                '../ui',
                '../ui/**',
              ],
              message: 'src/shared/color is a pure engine layer and cannot depend on theme state, UI, features, or app.',
            },
          ],
        },
      ],
    },
  },
  ...featureBoundaryConfigs,
  {
    files: ['src/app/**/*.{ts,tsx}', 'src/main.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*/**', '@/shared/*/**'],
              message:
                'Import features and shared modules through their public index.ts barrels only.',
            },
          ],
        },
      ],
    },
  },
);
