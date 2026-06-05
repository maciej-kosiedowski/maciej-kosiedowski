# PWA Store Starter

Progresywna aplikacja webowa (PWA) gotowa do publikacji w **Google Play**
i **Apple App Store**. Jeden kod źródłowy (React + TypeScript + Vite) jest
pakowany do natywnych aplikacji przez **Capacitor**, a PWA działa też
bezpośrednio w przeglądarce.

## Stack

- **Vite + React + TypeScript** — aplikacja webowa
- **vite-plugin-pwa** — manifest, service worker, tryb offline, auto-update
- **Capacitor** — natywne pakowanie dla Androida (Google Play) i iOS (App Store)
- **GitHub Actions** — CI oraz buildy podpisanych paczek `.aab` i `.ipa`

## Szybki start

```bash
npm install
npm run dev            # serwer deweloperski (http://localhost:5173)
npm run build          # produkcyjny build PWA do dist/
npm run preview        # podgląd builda produkcyjnego
```

Jakość kodu:

```bash
npm run typecheck
npm run lint
npm test
```

## Generowanie ikon

Wszystkie ikony pochodzą z jednego pliku `assets/icon.svg`:

```bash
npm run generate:pwa-assets       # ikony PWA (public/)
npm run generate:native-assets    # ikony + splash dla Androida i iOS
```

## Pakowanie do sklepów

```bash
npm run cap:sync       # build + skopiowanie dist/ do projektów natywnych
npx cap add android    # dodaj platformę Android (jednorazowo)
npx cap add ios        # dodaj platformę iOS (jednorazowo, wymaga macOS)
npm run android:open   # otwórz w Android Studio
npm run ios:open       # otwórz w Xcode
```

Pełne instrukcje:

- 📗 [docs/BUILD_ANDROID.md](docs/BUILD_ANDROID.md) — Google Play
- 📘 [docs/BUILD_IOS.md](docs/BUILD_IOS.md) — App Store
- 🚀 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — przegląd i checklista

## CI/CD

| Workflow | Wyzwalacz | Wynik |
| --- | --- | --- |
| `ci.yml` | każdy push / PR | typecheck, lint, test, build PWA |
| `android-release.yml` | tag `v*` lub ręcznie | podpisany `.aab` |
| `ios-release.yml` | tag `v*` lub ręcznie | podpisany `.ipa` |

Sekrety podpisywania skonfiguruj zgodnie z dokumentacją buildów.
Katalogi `android/` i `ios/` są generowane przez Capacitor i nie są
wersjonowane (są w `.gitignore`).

## Konfiguracja aplikacji

- Nazwa, kolory i opis: `vite.config.ts` (manifest) oraz `index.html`
- `appId` / `appName`: `capacitor.config.ts` — **ustaw przed pierwszą
  publikacją, później `appId` jest niezmienny**

## Licencja

MIT — patrz [LICENSE](LICENSE).
