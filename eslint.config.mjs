import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'able-itl/dist/**/*', 'node_modules/**/*', 'able-itl/node_modules/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
