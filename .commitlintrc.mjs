export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'header-max-length': [2, 'always', 150],
    'type-enum': [
      2, // 规则级别：错误
      'always', // 规则应用条件：始终检查
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
        'types',
        '✨ feat',
        '🐛 fix',
        '📝 docs',
        '💄 style',
        '♻️ refactor',
        '⚡️ perf',
        '✅ test',
        '👷 build',
        '🤖 ci',
        '🐳 chore',
        '🔙 revert',
        '📚 types',
      ],
    ],
  },
};
