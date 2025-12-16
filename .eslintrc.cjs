// ESLint v9 supports flat config, but keeping CJS here for simplicity.
module.exports = {
  root: true,
  env: { node: true, es2022: true },
  parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
  extends: ['eslint:recommended', 'prettier'],
  ignorePatterns: ['dist/', 'node_modules/'],
  rules: {
    'no-console': 'off'
  }
};
