# Panel administracyjny — SEM Override

Prosty, samodzielny panel administracyjny do edycji **SEM / SEO override** (nadpisań
metadanych dla poszczególnych ścieżek/URL-i). Nie wymaga budowania ani backendu —
to statyczna aplikacja HTML/CSS/JS, którą można otworzyć bezpośrednio w przeglądarce.

## Funkcje

- **Dwie role dostępu:**
  - **Super Admin** — pełne uprawnienia: edycja, tworzenie oraz **usuwanie** wpisów,
    import/eksport danych.
  - **SEO** — edycja i tworzenie nadpisań SEM (bez możliwości usuwania wpisów).
- Edycja pól SEM/SEO dla każdej ścieżki:
  - Meta title, meta description (z licznikiem znaków i sugerowaną długością),
  - Meta keywords, canonical URL,
  - Dyrektywa `robots`, priorytet w sitemap,
  - Open Graph: title, description, image.
- Przełącznik **Aktywny / Nieaktywny** dla każdego nadpisania.
- Wyszukiwarka wpisów po ścieżce lub tytule.
- Import / eksport danych w formacie JSON.
- Walidacja: wymagana i unikalna ścieżka.

## Uruchomienie

```bash
# dowolny statyczny serwer, np.:
cd admin
python3 -m http.server 8080
# następnie otwórz http://localhost:8080
```

Można też po prostu otworzyć plik `admin/index.html` w przeglądarce.

## Logowanie (demo)

| Rola        | Hasło   |
|-------------|---------|
| Super Admin | `admin` |
| SEO         | `seo`   |

> ⚠️ **Uwaga:** to wersja demonstracyjna. Uwierzytelnianie i hasła są zaszyte
> po stronie klienta, a dane przechowywane w `localStorage` przeglądarki.
> Przed użyciem produkcyjnym należy przenieść uwierzytelnianie oraz przechowywanie
> danych na backend (API + baza danych) i zabezpieczyć dostęp po stronie serwera.

## Struktura

```
admin/
├── index.html   # struktura panelu i ekran logowania
├── styles.css   # style
├── app.js       # logika: role, CRUD, import/eksport, walidacja
└── README.md
```

## Model danych (wpis SEM override)

```json
{
  "id": "sem_xxx",
  "path": "/oferta/produkt",
  "enabled": true,
  "title": "Meta title",
  "description": "Meta description",
  "keywords": "słowo1, słowo2",
  "canonical": "https://example.com/oferta/produkt",
  "robots": "index,follow",
  "priority": "0.5",
  "ogTitle": "...",
  "ogDescription": "...",
  "ogImage": "https://example.com/og.png",
  "updatedAt": 1700000000000,
  "updatedBy": "SEO"
}
```
