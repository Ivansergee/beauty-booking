// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@nuxt/ui',
    'nuxt-open-fetch',
    '@nuxt/eslint',
  ],
  css: ['~/assets/css/main.css'],

  openFetch: {
    clients: {
      api: {
        schema: '../api/openapi.json',
        baseURL: 'http://localhost:3002',
      },
    },
  },
})
