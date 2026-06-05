import { registerSW } from 'virtual:pwa-register'

/**
 * Registers the service worker and wires up a minimal update flow.
 *
 * `registerType: 'prompt'` (see vite.config.ts) means a new version is
 * downloaded in the background and only activated when we call
 * `updateSW(true)`. Here we auto-confirm via a simple browser prompt, but
 * you can replace this with a custom in-app toast/banner.
 *
 * When running inside the Capacitor native shell the bundled assets are
 * served from the app package, so the SW mainly provides offline caching.
 */
export function registerServiceWorker(): void {
  if (import.meta.env.DEV) return

  const updateSW = registerSW({
    onNeedRefresh() {
      const shouldReload = window.confirm(
        'Dostępna jest nowa wersja aplikacji. Załadować ponownie?',
      )
      if (shouldReload) {
        void updateSW(true)
      }
    },
    onOfflineReady() {
      console.info('[pwa] Aplikacja jest gotowa do pracy offline.')
    },
  })
}
