export default {
  extends: ['@commitlint/config-conventional'],
  parserPreset: {
    parserOpts: {
      headerPattern:
        /^(\p{Emoji_Presentation})?\s*(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert|types)(?:\(([^)]+)\))?:\s*(.+)$/u,
      headerCorrespondence: ['emoji', 'type', 'scope', 'subject'],
    },
  },
  rules: {
    'header-max-length': [2, 'always', 150],
    'type-enum': [
      2,
      'always',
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
      ],
    ],

    // 可选：强制 subject 不为空
    'subject-empty': [2, 'never'],
  },
};
