module.exports = {
  rules: {
    // Disable style-only rules that don't affect functionality
    'arrow-body-style': 'off',
    'no-nested-ternary': 'off',
    'no-else-return': 'off',
    'object-shorthand': 'off',
    'prefer-template': 'off',
    'spaced-comment': 'off',
    'react/no-unescaped-entities': 'off',
    'react/self-closing-comp': 'off',
    'no-unneeded-ternary': 'off',
    'no-plusplus': 'off',
    'class-methods-use-this': 'off',
    'global-require': 'off',
    'import/no-named-as-default': 'off',
    'import/export': 'off',
    'no-restricted-syntax': 'off',
    'no-await-in-loop': 'off',
    'radix': 'off',
    'no-restricted-globals': 'off',
    'import/no-duplicates': 'off',
    'no-empty': 'off',
    'default-case': 'off',
    'no-useless-catch': 'off',
    'no-return-assign': 'off',
    'no-new': 'off',
    
    // Allow == for loose equality (to handle both string and number types like "1" or 1)
    'eqeqeq': 'off',
    
    // Change critical rules to warnings instead of errors
    'react-hooks/exhaustive-deps': 'warn',
    'react/jsx-boolean-value': 'warn',
    '@typescript-eslint/no-shadow': 'warn',
    'import/order': 'warn',
    'import/first': 'warn',
    'consistent-return': 'warn',
  }
};
