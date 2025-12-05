export default {
  '*.{js,jsx,ts,tsx}': ['prettier --cache --ignore-unknown --write', 'eslint --cache --fix'],
  '*.{html,vue,css}': [
    'prettier --cache --ignore-unknown --write',
    'stylelint --fix --allow-empty-input --cache',
  ],
  '*.md': ['prettier --cache --ignore-unknown --write'],
  '{!(package)*.json,*.code-snippets,.!(browserslist)*rc}': [
    'prettier --cache --write --parser json',
  ],
  'package.json': ['prettier --cache --write'],
};
