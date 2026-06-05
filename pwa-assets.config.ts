import {
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config'

// Generates favicon, PWA icons, Apple touch icons and maskable icons
// from a single SVG source. Run with: npm run generate:pwa-assets
export default defineConfig({
  headLinkOptions: {
    preset: '2023',
  },
  preset: minimal2023Preset,
  // Source lives in public/ so generated PNGs are emitted into public/
  // and copied into the build output by Vite.
  images: ['public/icon.svg'],
})
