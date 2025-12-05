import antfu from '@antfu/eslint-config';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';

export default antfu(
  {
    // 全局忽略配置 (替代 .eslintignore)
    ignores: [
      // dependencies
      '**/apps/admin/**',
      '**/node_modules/**',
      // ci & test
      '**/coverage/**',
      '**/.coverage/**',
      '**/jest*',
      '**/*.test.ts',
      '**/*.test.tsx',

      // umi
      '**/.umi/**',
      '**/.umi-production/**',
      '**/.umi-test/**',
      '**/.dumi/tmp*',

      // production
      '**/dist/**',
      '**/build/**',
      '**/es/**',
      '**/lib/**',
      '**/logs/**',
      '**/out/**',

      // Next.js
      '**/.next/**',
      '**/.vercel/**',

      // public & assets
      '**/public/**',
      '**/assets/**',
      '**/*.min.js',
      '**/*.d.ts',
      '**/*.snap',
      '**/*.md',
      '**/*.yaml',
      '**/*.yml',
      '**/*.json',

      // temporary directories
      '**/tmp/**',
      '**/temp/**',
      '**/.temp/**',
      '**/.local/**',
      '**/docs/.local/**',

      // cache directories
      '**/.cache/**',
    ],
    type: 'lib',
    typescript: true,
    vue: true,
    react: true,
    stylistic: false, // 格式化交给 Prettier 处理
    rules: {
      // 通用规则
      'no-console': 'off',
      'no-debugger': 'off',
      'no-alert': 'off',
      'prefer-const': 'warn',
      'prefer-template': 'error',

      // Node
      'node/prefer-global/process': 'off',
      'node/prefer-global/buffer': 'off',

      // TypeScript
      'ts/no-require-imports': 'off',
      'ts/explicit-function-return-type': 'off',
      'ts/ban-ts-comment': 'off',
      'ts/consistent-type-definitions': 'off',
      'ts/no-non-null-asserted-optional-chain': 'off',
      'ts/no-explicit-any': 'off',
      'ts/no-unused-vars': 'warn',
      'ts/no-empty-function': 'off',
      'ts/no-this-alias': 'off',
      'ts/no-use-before-define': 'off',

      // Regexp
      'regexp/no-unused-capturing-group': 'off',
      'regexp/no-misleading-capturing-group': 'off',
      'regexp/no-super-linear-backtracking': 'off',
      'regexp/optimal-quantifier-concatenation': 'off',
      'regexp/strict': 'off',

      // React
      'react-hooks/exhaustive-deps': 'off',
      'react-refresh/only-export-components': 'off',
      'react/no-clone-element': 'off',
      'react/no-children-for-each': 'off',
      'react/no-children-map': 'off',
      'react/no-children-only': 'off',
      'react/no-unstable-default-props': 'off',
      'react/no-create-ref': 'off',
      'react/no-forward-ref': 'off',
      'react/no-context-provider': 'off',
      'react/no-use-context': 'off',
      'react/no-unnecessary-use-prefix': 'off',
      'react/display-name': 'off',
      'react-hooks-extra/no-direct-set-state-in-use-effect': 'off',
      'react-hooks/use-memo': 'off',
      'react-hooks/globals': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/refs': 'off',

      // Import
      'import/order': 'off',
      'import/no-named-as-default-member': 'off',
      'perfectionist/sort-imports': 'off',
      'perfectionist/sort-named-imports': 'off',
      'perfectionist/sort-named-exports': 'off',

      // Unused imports -
      'unused-imports/no-unused-imports': 'off',
      'unused-imports/no-unused-vars': 'off',

      // JSDoc
      'jsdoc/empty-tags': 'off',

      // A11y (accessibility)
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
      'jsx-a11y/no-static-element-interactions': 'off',
      'jsx-a11y/click-events-have-key-events': 'off',
      'jsx-a11y/no-autofocus': 'off',
      'jsx-a11y/anchor-is-valid': 'off',
      'jsx-a11y/no-noninteractive-tabindex': 'off',
      'jsx-a11y/media-has-caption': 'off',
      'jsx-a11y/heading-has-content': 'off',
    },
  },
  // NestJS (apps/server) 特定配置
  {
    files: ['apps/server/**/*.ts'],
    rules: {
      'ts/no-extraneous-class': 'off',
      'ts/consistent-type-imports': 'off',
      'ts/interface-name-prefix': 'off',
      'ts/explicit-function-return-type': 'off',
      'ts/explicit-module-boundary-types': 'off',
      'ts/no-explicit-any': 'off',
      'ts/no-unused-vars': 'off',
      'ts/no-unsafe-function-type': 'error', // 禁止使用 Function 类型
      'no-new-func': 'error', // 禁止使用 Function 构造函数
      'dot-notation': 'off',
      eqeqeq: 'off',
    },
  },
  // Next.js (apps/web) 特定配置
  {
    files: ['apps/web/**/*.{ts,tsx,js,jsx}'],
    rules: {
      // Next.js 规则
      '@next/next/no-html-link-for-pages': 'off',
      'react/jsx-key': 'off',
      'react/display-name': 'off',
      'react/react-in-jsx-scope': 'off',
      'react/no-unescaped-entities': 'off',
      'react/no-array-index-key': 'off',
      'react-dom/no-dangerously-set-innerhtml': 'off',

      // TypeScript
      'ts/ban-ts-comment': ['error', { 'ts-ignore': 'allow-with-description' }],
      'ts/no-empty-object-type': 'off',

      // A11y
      'jsx-a11y/no-static-element-interactions': 'off',
      'jsx-a11y/click-events-have-key-events': 'off',
      'jsx-a11y/no-noninteractive-element-interactions': 'off',
      'jsx-a11y/no-noninteractive-tabindex': 'off',
      'jsx-a11y/media-has-caption': 'off',
      'jsx-a11y/anchor-is-valid': 'off',
      'jsx-a11y/heading-has-content': 'off',

      // node
      'node/no-path-concat': 'off',
      // Import
      'import/no-named-as-default-member': 'off',

      // Console
      'no-console': 'warn',
    },
  },
  // Electron (apps/desktop) 特定配置
  {
    files: ['apps/desktop/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
      // Electron 主进程
      'node/prefer-global/process': 'off',
      'node/prefer-global/buffer': 'off',
    },
  },
  // Electron 主进程/预加载脚本
  {
    files: ['apps/desktop/src/main/**/*.ts', 'apps/desktop/src/preload/**/*.ts'],
    rules: {
      'ts/no-require-imports': 'off',
      'no-console': 'off',
    },
  },
  // Prettier 配置 (放在最后，覆盖其他格式化规则)
  eslintPluginPrettierRecommended,
);
