import vue from 'eslint-plugin-vue'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

// The dependency bans below encode the architecture table on page 4 of the spec.
const pure = ['document', 'window', 'navigator', 'fetch', 'indexedDB', 'localStorage', 'Date', 'Intl']

export default defineConfig(
  globalIgnores(['dist', 'realm/dist', 'tests/fixtures', 'playwright-report', 'test-results']),
  tseslint.configs.strict,
  vue.configs['flat/essential'],
  { files: ['**/*.vue'], languageOptions: { parserOptions: { parser: tseslint.parser } } },
  {
    files: ['src/domain/**', 'src/content/**', 'realm/rules.mjs'],
    rules: {
      'no-restricted-globals': ['error', ...pure],
      'no-restricted-properties': ['error', { object: 'Math', property: 'random' }],
      'no-restricted-imports': ['error', { patterns: ['vue', '**/ui/**', '**/storage/**'] }],
    },
  },
  {
    files: ['src/storage/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: ['vue', '**/ui/**'] }] },
  },
)
