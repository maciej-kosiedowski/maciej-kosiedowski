# Przegląd procesu publikacji

Ten dokument spina całość: architekturę, przepływ buildów i checklistę
przed wysłaniem do sklepów.

## Architektura

```
            assets/icon.svg  ──►  ikony PWA (public/) + ikony natywne (assets/)
                   │
   src/ (React + TS)
        │  npm run build  (Vite + vite-plugin-pwa)
        ▼
      dist/  ── manifest.webmanifest + service worker + assety
        │
        ├── Hosting webowy ............... PWA instalowalna w przeglądarce
        │
        └── npx cap sync  (Capacitor)
                 ├── android/  ── Gradle ─► app-release.aab ─► Google Play
                 └── ios/      ── Xcode  ─► App.ipa         ─► App Store
```

Jeden kod webowy → trzy cele: **PWA (web)**, **Android (Google Play)**,
**iOS (App Store)**.

## Pełny przepływ buildu

```bash
npm install
npm run build                  # 1. zbuduj PWA do dist/
npm run generate:pwa-assets    # 2. ikony PWA (raz / po zmianie logo)
npm run generate:native-assets # 3. ikony+splash natywne
npx cap sync                   # 4. skopiuj dist/ do android/ i ios/
# 5a. Android:  cd android && ./gradlew bundleRelease
# 5b. iOS:      npm run ios:open  → Product → Archive
```

W CI: tag `v1.2.3` uruchamia `android-release.yml` i `ios-release.yml`,
które produkują podpisane `.aab` i `.ipa` jako artefakty.

## Spójność wersji

| Miejsce | Pole | Uwaga |
| --- | --- | --- |
| `package.json` | `version` | źródło prawdy dla człowieka |
| `android/app/build.gradle` | `versionName` / `versionCode` | `versionCode` rośnie |
| iOS `Info.plist` | `CFBundleShortVersionString` / `CFBundleVersion` | `CFBundleVersion` rośnie |

Rekomendacja: taguj wydania (`git tag v1.0.0`) i aktualizuj wszystkie trzy
miejsca przed tagiem.

## Checklista przed publikacją

**Wspólne**
- [ ] `npm run typecheck && npm run lint && npm test && npm run build` przechodzą
- [ ] Ikony i splash wygenerowane z aktualnego `assets/icon.svg`
- [ ] `appId` w `capacitor.config.ts` ustawiony docelowo (nie zmieni się później!)
- [ ] Polityka prywatności dostępna pod publicznym URL

**Google Play**
- [ ] Konto Play Console założone
- [ ] `versionCode` zwiększony
- [ ] Podpisany `.aab` zbudowany
- [ ] Karta sklepu: ikona 512×512, feature graphic 1024×500, zrzuty ekranu
- [ ] Ankieta Data safety wypełniona

**App Store**
- [ ] Konto Apple Developer aktywne
- [ ] `CFBundleVersion` zwiększony
- [ ] Podpisany `.ipa` wgrany do TestFlight
- [ ] Zrzuty ekranu dla wymaganych rozmiarów, opis, słowa kluczowe
- [ ] App Privacy (nutrition labels) wypełnione
- [ ] Aplikacja oferuje realną wartość natywną (wytyczna 4.2)

## Wskazówki dot. akceptacji

- **Apple 4.2 (minimum functionality):** czysty „wrapper” bywa odrzucany.
  Dodaj funkcje natywne (push, offline, kamera, udostępnianie) przez pluginy
  Capacitora, by uzasadnić obecność w App Store.
- **Google Play:** wymagany jest docelowy poziom API (target SDK) — Capacitor 6
  domyślnie spełnia bieżące wymagania; aktualizuj go regularnie.

## Pluginy natywne (rozszerzenia)

```bash
npm i @capacitor/push-notifications @capacitor/share @capacitor/preferences
npx cap sync
```

Pełna lista: https://capacitorjs.com/docs/plugins
