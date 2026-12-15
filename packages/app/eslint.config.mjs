import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import vue from 'eslint-plugin-vue'
import {
  defineConfigWithVueTs,
  vueTsConfigs,
} from '@vue/eslint-config-typescript'

export default defineConfigWithVueTs(
  { ignores: ['dist/**', '**/*.d.ts', 'src/App.vue', '**/TermsOfUse.vue'] },
  js.configs.recommended,
  vue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  prettier,
  {
    rules: {
      'vue/no-unused-vars': 0,
      'vue/no-mutating-props': 0,
      'vue/valid-v-on': 0,
      'vue/valid-v-for': 0,
      'vue/require-default-prop': 0,
      'vue/no-parsing-error': 0,
      'vue/no-v-html': 0, // editor entities
      'vue/require-prop-types': 0, // material any inserts
      'vue/multi-word-component-names': 0,
      'vue/no-use-v-if-with-v-for': 0,
      'vue/no-setup-props-destructure': 0, // vue >= 3.2.20
      'vue/no-dupe-keys': 0,
      '@typescript-eslint/no-empty-function': 0,
      '@typescript-eslint/no-explicit-any': 0,
      '@typescript-eslint/no-non-null-assertion': 0, // MaybeRefElement
      '@typescript-eslint/no-unused-vars': 0,
      'no-irregular-whitespace': 0, // TermsOfUse.vue
      'no-undef': 0,
      'no-constant-condition': 0,
      'no-import-assign': 0,
    },
  },
)
