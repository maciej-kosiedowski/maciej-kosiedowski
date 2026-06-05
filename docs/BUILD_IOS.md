# Budowanie dla App Store (iOS)

iOS nie obsługuje TWA, więc PWA jest pakowana przez **Capacitor** (WKWebView).
Build iOS wymaga **macOS** z Xcode (lokalnie lub na runnerze `macos-*` w CI).

## Wymagania

- macOS z **Xcode 15+** oraz Command Line Tools
- **CocoaPods** (`sudo gem install cocoapods` lub `brew install cocoapods`)
- Node.js 20+
- Konto **Apple Developer Program** (99 USD/rok)

## 1. Build webowy i ikony

```bash
npm install
npm run build
npm run generate:pwa-assets
npm run generate:native-assets
```

## 2. Dodanie platformy iOS

Katalog `ios/` jest w `.gitignore` — generujemy go:

```bash
npm run cap:sync
npx cap add ios
npx cap sync ios
```

## 3. Otwarcie w Xcode

```bash
npm run ios:open      # otwiera ios/App/App.xcworkspace
```

W Xcode (target **App → Signing & Capabilities**):

- **Bundle Identifier**: `pl.slimad.pwastarter` (z `capacitor.config.ts`)
- **Team**: wybierz swój zespół Apple Developer
- **Automatically manage signing**: włączone do testów; do CI używamy
  podpisu manualnego (certyfikat + provisioning profile).

## 4. Wersjonowanie

W Xcode (**General**) lub w `ios/App/App/Info.plist`:

- **Version** (`CFBundleShortVersionString`) — np. `1.0.0`
- **Build** (`CFBundleVersion`) — **musi rosnąć** z każdą wysyłką do App Store

## 5. Uruchomienie na urządzeniu / symulatorze

W Xcode wybierz urządzenie i kliknij **Run** (⌘R).

## 6. Archiwizacja i wysyłka (ręcznie)

1. W Xcode wybierz target **Any iOS Device (arm64)**.
2. **Product → Archive**.
3. W oknie Organizer: **Distribute App → App Store Connect → Upload**.

## 7. Build w CI (GitHub Actions)

Workflow `.github/workflows/ios-release.yml` (runner `macos-14`) buduje
podpisany `.ipa` po tagu `v*` lub ręcznie z zakładki Actions.

Potrzebne sekrety (**Settings → Secrets and variables → Actions**):

| Sekret | Jak uzyskać |
| --- | --- |
| `IOS_CERTIFICATE_BASE64` | eksport certyfikatu dystrybucji jako `.p12`, potem `base64 -i cert.p12` |
| `IOS_CERTIFICATE_PASSWORD` | hasło ustawione przy eksporcie `.p12` |
| `IOS_PROVISIONING_PROFILE_BASE64` | `.mobileprovision` z Apple Developer → `base64` |
| `IOS_TEAM_ID` | Apple Developer → Membership → Team ID |
| `KEYCHAIN_PASSWORD` | dowolne tymczasowe hasło dla keychain w CI |

Automatyczny upload do **TestFlight** — odkomentuj krok „Upload to TestFlight”
i dodaj klucz **App Store Connect API** (`APP_STORE_CONNECT_KEY_ID`,
`APP_STORE_CONNECT_ISSUER_ID`, `APP_STORE_CONNECT_API_KEY_BASE64`).

## 8. App Store Connect

1. [App Store Connect](https://appstoreconnect.apple.com) → **My Apps → +**.
2. Uzupełnij metadane, zrzuty ekranu, politykę prywatności, kategorię.
3. Po wysłaniu builda (TestFlight) wybierz go w sekcji **App Store** i wyślij
   do recenzji.

## Częste problemy

- **„No profiles found”** — sprawdź Bundle ID, Team i provisioning profile.
- **„CocoaPods not installed”** — uruchom `pod install` w `ios/App`.
- **Build odrzucony (4.2 / minimum functionality)** — sama opakowana strona
  bywa odrzucana; zadbaj o realną wartość natywną (powiadomienia, offline,
  integracje), patrz `docs/DEPLOYMENT.md`.
