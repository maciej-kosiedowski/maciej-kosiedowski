import { useEffect, useState } from 'react'
import './App.css'

type Platform = 'web' | 'android' | 'ios'

function detectPlatform(): Platform {
  const ua = navigator.userAgent.toLowerCase()
  if (/android/.test(ua)) return 'android'
  if (/iphone|ipad|ipod/.test(ua)) return 'ios'
  return 'web'
}

function App() {
  const [platform, setPlatform] = useState<Platform>('web')
  const [online, setOnline] = useState(navigator.onLine)
  const [standalone, setStandalone] = useState(false)

  useEffect(() => {
    setPlatform(detectPlatform())
    setStandalone(
      window.matchMedia('(display-mode: standalone)').matches ||
        // iOS Safari
        (window.navigator as unknown as { standalone?: boolean }).standalone ===
          true,
    )

    const onOnline = () => setOnline(true)
    const onOffline = () => setOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  return (
    <main className="app">
      <header className="hero">
        <div className="logo" aria-hidden="true">
          MK
        </div>
        <h1>PWA Store Starter</h1>
        <p className="tagline">
          Progresywna aplikacja webowa gotowa do publikacji w Google Play i App
          Store.
        </p>
      </header>

      <section className="status" aria-label="Status aplikacji">
        <div className="status-card">
          <span className="status-label">Platforma</span>
          <span className="status-value">{platform}</span>
        </div>
        <div className="status-card">
          <span className="status-label">Połączenie</span>
          <span className={`status-value ${online ? 'ok' : 'warn'}`}>
            {online ? 'online' : 'offline'}
          </span>
        </div>
        <div className="status-card">
          <span className="status-label">Tryb</span>
          <span className="status-value">
            {standalone ? 'standalone' : 'przeglądarka'}
          </span>
        </div>
      </section>

      <section className="features">
        <h2>Co jest skonfigurowane</h2>
        <ul>
          <li>✅ Manifest PWA + service worker (offline, auto-update)</li>
          <li>✅ Generowanie ikon i splash screenów z jednego SVG</li>
          <li>✅ Capacitor: Android (Google Play) i iOS (App Store)</li>
          <li>✅ GitHub Actions: build web, Android (.aab) i iOS (.ipa)</li>
        </ul>
      </section>

      <footer className="footer">
        <p>
          Edytuj <code>src/App.tsx</code>, aby zacząć budować swoją aplikację.
        </p>
      </footer>
    </main>
  )
}

export default App
