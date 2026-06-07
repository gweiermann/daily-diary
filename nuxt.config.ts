// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui'
  ],

  // Client-rendered SPA: the app is a personal diary backed by client-side mock
  // state, so SSR/prerendering adds no value and would cause hydration
  // mismatches with time-relative mock data.
  ssr: false,

  // Allow referencing components by file name regardless of subfolder
  // (e.g. <RecordButton> for components/layout/RecordButton.vue).
  components: [
    { path: '~/components', pathPrefix: false }
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  compatibilityDate: '2025-01-15',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
