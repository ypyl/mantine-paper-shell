import react from '@vitejs/plugin-react'
import { defineConfig, lazyPlugins } from 'vite-plus'
import { VitePWA } from 'vite-plugin-pwa'

const basePath = (process.env.VITE_BASE_PATH ?? '/').replace(/\/?$/, '/')

export default defineConfig({
  base: basePath,
  plugins: lazyPlugins(() => [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      manifest: {
        id: basePath,
        name: 'Mantine Paper Shell',
        short_name: 'Paper Shell',
        description:
          'A Mantine workspace with a sidebar, a main paper, and a resizable inspector paper that closes completely.',
        lang: 'en',
        dir: 'ltr',
        start_url: basePath,
        scope: basePath,
        display: 'standalone',
        theme_color: '#0e0f11',
        background_color: '#0e0f11',
        categories: ['productivity', 'developer tools'],
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        globIgnores: ['icons/**', 'manifest.webmanifest'],
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
      },
    }),
  ]),
  build: {
    outDir: 'dist',
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test-setup.ts'],
  },
  fmt: {
    singleQuote: true,
    semi: false,
    ignorePatterns: [
      '.agents/**',
      '.githooks/**',
      '.tmp/**',
      'adr/**',
      'dist/**',
      'node_modules/**',
      'openspec/**',
      'scripts/**',
      'AGENTS.md',
      'CHANGELOG.md',
      'CONVENTIONS.md',
      'LICENSE',
      'README.md',
      'REPO-FACTS.md',
      'review-policy.yaml',
    ],
  },
  lint: {
    ignorePatterns: [
      '.agents/**',
      '.tmp/**',
      'adr/**',
      'dist/**',
      'node_modules/**',
      'openspec/**',
      'scripts/**',
    ],
    plugins: ['react', 'typescript', 'oxc'],
    rules: {
      'react/rules-of-hooks': 'error',
      'react/only-export-components': ['warn', { allowConstantExport: true }],
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      {
        name: 'vite-plus',
        specifier: 'vite-plus/oxlint-plugin',
      },
    ],
  },
})
