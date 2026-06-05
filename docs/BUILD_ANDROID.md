# Budowanie dla Google Play (Android)

Aplikacja jest pakowana natywnie przez **Capacitor** (WebView). Poniżej pełny
proces: od konfiguracji po wysyłkę paczki `.aab` do Google Play Console.

## Wymagania

- Node.js 20+
- JDK 17 (Temurin/OpenJDK)
- Android Studio (z Android SDK + build-tools) lub samo Android SDK w CI
- Konto **Google Play Console** (jednorazowa opłata 25 USD)

## 1. Instalacja zależności i build webowy

```bash
npm install
npm run build          # generuje katalog dist/ (PWA)
```

## 2. Wygenerowanie ikon i splash screenów

Źródłem jest jeden plik `assets/icon.svg`. Generujemy z niego:

```bash
npm run generate:pwa-assets       # ikony PWA do public/
npm run generate:native-assets    # ikony/splash dla Androida i iOS
```

> `generate:native-assets` korzysta z `assets/logo.png` (1024×1024). Plik jest
> już w repo; jeśli zmienisz logo, podmień go lub wyrenderuj ponownie z SVG.

## 3. Dodanie platformy Android

Katalog `android/` jest celowo w `.gitignore` — generujemy go z konfiguracji:

```bash
npm run cap:sync       # build + cap sync (tworzy/aktualizuje natywne projekty)
npx cap add android    # jeśli katalog android/ jeszcze nie istnieje
npx cap sync android
```

## 4. Wersjonowanie

W pliku `android/app/build.gradle` ustaw:

- `versionCode` — liczba całkowita, **musi rosnąć** z każdą wysyłką do Play
- `versionName` — wersja widoczna dla użytkownika, np. `1.0.0`

`applicationId` (np. `pl.slimad.pwastarter`) pochodzi z `capacitor.config.ts`
i **nie może się zmienić** po publikacji.

## 5. Klucz podpisujący (upload keystore)

Google Play używa modelu **Play App Signing** — Ty podpisujesz „upload key”,
a Google zarządza kluczem produkcyjnym.

```bash
keytool -genkey -v -keystore upload-keystore.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

Przechowuj `upload-keystore.jks` bezpiecznie (poza repo!). Do podpisu w
Android Studio utwórz `android/keystore.properties` (jest w `.gitignore`):

```properties
storeFile=upload-keystore.jks
storePassword=...
keyAlias=upload
keyPassword=...
```

## 6. Build podpisanej paczki .aab (lokalnie)

```bash
cd android
./gradlew bundleRelease
# wynik: android/app/build/outputs/bundle/release/app-release.aab
```

Lub APK do testów: `./gradlew assembleRelease`.

## 7. Build w CI (GitHub Actions)

Workflow `.github/workflows/android-release.yml` buduje podpisany `.aab`
automatycznie po wypchnięciu tagu `v*` (np. `git tag v1.0.0 && git push --tags`)
lub ręcznie (**Actions → Android Release → Run workflow**).

Ustaw sekrety repozytorium (**Settings → Secrets and variables → Actions**):

| Sekret | Opis |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 upload-keystore.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | hasło keystore |
| `ANDROID_KEY_ALIAS` | alias (`upload`) |
| `ANDROID_KEY_PASSWORD` | hasło klucza |

## 8. Wysyłka do Google Play

1. Wejdź na [Play Console](https://play.google.com/console) → utwórz aplikację.
2. Wypełnij kartę sklepu (opis, ikona 512×512, grafiki, polityka prywatności).
3. **Testing → Internal testing → Create release** → wgraj `app-release.aab`.
4. Po testach awansuj do **Production**.

> Automatyczną wysyłkę do Play (track `internal`) można włączyć odkomentowując
> krok `upload-google-play` w workflow i dodając sekret
> `PLAY_SERVICE_ACCOUNT_JSON` (konto serwisowe z Play Console → API access).

## Częste problemy

- **„Version code already used”** — zwiększ `versionCode`.
- **„App not signed”** — sprawdź `keystore.properties` / sekrety CI.
- **Biały ekran po starcie** — sprawdź `webDir: 'dist'` i czy zrobiono
  `cap sync` po `npm run build`.
