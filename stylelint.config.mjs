/** @type {import('stylelint').Config} */
const config = {
  extends: ['stylelint-config-standard-scss'],
  rules: {
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Use BEM class names (block__element--modifier)' },
    ],
    // Allows Tailwind theme sub-properties such as --text-meta--line-height.
    'custom-property-pattern': '^[a-z][a-z0-9]*(-[a-z0-9]+)*(--[a-z0-9]+(-[a-z0-9]+)*)*$',
    'declaration-no-important': true,
    'max-nesting-depth': 2,
    'selector-max-id': 0,
  },
};

export default config;
