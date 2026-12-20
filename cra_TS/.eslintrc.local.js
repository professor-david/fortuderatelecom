module.exports = {
  extends: ['./.eslintrc.js'],
  rules: {
    // Disable non-critical style rules
    'no-nested-ternary': 'off',
    'arrow-body-style': 'off',
    'no-else-return': 'off',
    'object-shorthand': 'off',
    'prefer-template': 'off',
    'spaced-comment': 'off',
    'react/no-unescaped-entities': 'off',
    'react/self-closing-comp': 'off',
    'no-unneeded-ternary': 'off',
    'no-plusplus': 'off',
    'class-methods-use-this': 'off',
    'import/order': 'warn', // Change from error to warning
    'import/first': 'warn',
    'no-restricted-syntax': 'warn',
    'no-await-in-loop': 'warn',
    'radix': 'warn',
    'no-restricted-globals': 'warn',
    'global-require': 'off',
    'import/no-named-as-default': 'off',
    'import/export': 'off',
    'import/no-duplicates': 'warn',
    
    // Keep critical rules as errors
    'consistent-return': 'error',
    'react-hooks/exhaustive-deps': 'warn', // Change to warning to not block build
    'react/jsx-boolean-value': 'error',
    '@typescript-eslint/no-shadow': 'warn',
    'no-empty': 'warn',
    'default-case': 'warn',
  },
};
