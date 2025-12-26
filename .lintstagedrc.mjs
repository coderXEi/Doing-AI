export default {
  '*.{js,jsx,ts,tsx}': ['prettier --cache --ignore-unknown --write', 'eslint --cache --fix'],
  '*.{css}': ['prettier --cache --ignore-unknown --write'],
  '*.md': ['prettier --cache --ignore-unknown --write'],
  '{!(package)*.json,*.code-snippets,.!(browserslist)*rc}': [
    'prettier --cache --write --parser json',
  ],
  'package.json': ['prettier --cache --write'],
};
