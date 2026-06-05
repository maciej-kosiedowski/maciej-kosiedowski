import type { CapacitorConfig } from '@capacitor/cli'

// Shared native configuration for the Android (Google Play) and
// iOS (App Store) builds. The `webDir` must match Vite's build output.
const config: CapacitorConfig = {
  appId: 'pl.slimad.pwastarter',
  appName: 'PWA Store Starter',
  webDir: 'dist',
  backgroundColor: '#0b1221',
  android: {
    // AAB is required for Google Play; debug uses APK.
    buildOptions: {
      // Configure these via CI secrets / local keystore, see docs/BUILD_ANDROID.md
      keystorePath: process.env.ANDROID_KEYSTORE_PATH,
      keystoreAlias: process.env.ANDROID_KEYSTORE_ALIAS,
    },
  },
  ios: {
    contentInset: 'automatic',
  },
  server: {
    androidScheme: 'https',
  },
}

export default config
