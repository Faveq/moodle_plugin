# Page Notes Helper — Dyskretny Asystent Vision AI (Chrome MV3)

Lekkie rozszerzenie do przeglądarek opartych na Chromium (Chrome, Brave, Edge, Opera, Vivaldi) napisane w **TypeScript + Vite (Manifest V3)**. Pozwala jednym konfigurowalnym skrótem klawiszowym wykonać zrzut aktualnie widocznego obszaru strony (`captureVisibleTab`), przesłać go bezpośrednio do wybranego modelu **Vision AI** i wyświetlić zwięzłą odpowiedź w dyskretnym mikro-overlayu.

---

## Najważniejsze funkcje

- **Bezpośrednia komunikacja z AI (BYOK):** Klucz API jest zapisywany wyłącznie lokalnie w `chrome.storage.local` (brak zewnętrznych serwerów pośredniczących).
- **Wsparcie wielu dostawców Vision AI:**
  - **Google Gemini API** (domyślnie `gemini-3.5-flash-lite` + przycisk pobierania aktualnej listy dostępnych modeli bezpośrednio z API)
  - **OpenAI-compatible API** — OpenAI (`gpt-4o-mini`, `gpt-4o`), **OpenRouter** (Claude, Gemini, Qwen-VL itd.) oraz lokalne serwery np. **Ollama** (`http://localhost:11434/v1`).
- **Kolejka wielu zrzutów ekranu:** Jeśli pytanie i odpowiedzi nie mieszczą się na jednym ekranie, możesz dodać kolejne widoki do kolejki przed wysłaniem całości do modelu.
- **Dyskretny mikro-overlay (`Shadow DOM`):**
  - W stanie spoczynku lub po ukryciu wtyczka **nie zostawia żadnego elementu w drzewie DOM** strony.
  - Kontener używa zamkniętego `ShadowRoot` (`mode: 'closed'`), `pointer-events: none` i nigdy nie przejmuje fokusu (`blur` / `visibilitychange` nie są wywoływane).
  - Przed wykonaniem nowego screenshota overlay automatycznie znika na czas zrzutu, aby model AI nie widział poprzedniej odpowiedzi.
  - Domyślnie pokazuje ultra-krótką odpowiedź (np. `B` lub `A, C`), z możliwością rozwinięcia krótkiego wyjaśnienia skrótem klawiszowym.
- **Pełna konfigurowalność:** Własne skróty klawiszowe (z ochroną polskich znaków `AltGr` oraz pól tekstowych), wybór rogu ekranu, przezroczystości, rozmiaru czcionki, auto-ukrywania, filtra domen (`Allowlist` / `Blocklist`) oraz promptu systemowego.
- **Obsługa ramek (`<iframe>`):** Skróty klawiszowe działają również wtedy, gdy kursor znajduje się wewnątrz zagnieżdżonego edytora lub ramki (np. edytory tekstowe w Moodle).

---

## Szybki start i instalacja

### 1. Budowanie projektu

Wymagany **Node.js 18+**.

```bash
npm install
npm run build
```

Po zbudowaniu gotowa do załadowania wtyczka znajduje się w katalogu `dist/`.

### 2. Załadowanie wtyczki w przeglądarce (Chrome / Edge / Brave)

1. Otwórz w przeglądarce adres `chrome://extensions/`.
2. Włącz **Tryb dewelopera** (*Developer mode*) w prawym górnym rogu.
3. Kliknij **Załaduj rozpakowane** (*Load unpacked*) i wskaż wygenerowany folder **`dist/`**.
4. Kliknij ikonę wtyczki na pasku przeglądarki → **Ustawienia wtyczki**, wpisz swój klucz API, użyj przycisku **Testuj połączenie z AI** i kliknij **Zapisz ustawienia**.

> Po każdej zmianie w kodzie źródłowym uruchom `npm run build`, a następnie kliknij ikonę odświeżenia przy wtyczce na `chrome://extensions/`.

---

## Domyślne skróty klawiszowe

Wszystkie skróty można dowolnie zmienić w ustawieniach wtyczki (np. na pojedyncze klawisze funkcyjne `F8`/`F9` lub własne kombinacje):

| Skrót domyślny | Działanie |
| :--- | :--- |
| `Alt + Q` | **Zrób zrzut i rozwiąż** — przechwytuje aktualny widok (oraz ewentualne wcześniejsze zrzuty z kolejki) i wysyła do AI |
| `Alt + W` | **Dodaj zrzut do kolejki** — zapisuje aktualny ekran do kolejki (do długich pytań wymagających przewijania) |
| `Alt + H` | **Ukryj / pokaż odpowiedź** — natychmiast usuwa lub przywraca overlay z ostatnią odpowiedzią |
| `Alt + E` | **Rozwiń / zwiń wyjaśnienie** — przełącza podgląd krótkiego uzasadnienia odpowiedzi |
| `Alt + X` | **Wyczyść kolejkę** — usuwa zebrane zrzuty z kolejki bieżącej karty |

*(Uwaga: prawe `AltGr` używane do polskich znaków diakrytycznych jak `ą`, `ę`, `ś` jest automatycznie rozpoznawane i nie wywołuje skrótów z lewym `Alt`).*

---

## Przykładowy przebieg użycia

### Pojedyncze pytanie (mieszczące się na ekranie)
1. Naciśnij `Alt + Q`.
2. W wybranym rogu ekranu pojawi się dyskretna, 7-pikselowa kropka ładowania (można ją całkowicie wyłączyć w opcjach).
3. Po chwili kropka zmieni się w krótką odpowiedź, np. `B, D •` (kropka obok odpowiedzi informuje, że dostępne jest uzasadnienie pod `Alt + E`).
4. Naciśnij `Alt + H`, aby natychmiast usunąć overlay z DOM.

### Długie pytanie (wymagające przewinięcia strony)
1. Ustaw widok na górną część pytania i naciśnij `Alt + W` (pojawi się krótki znacznik `+1`).
2. Przewiń stronę niżej do pozostałych odpowiedzi (możesz powtórzyć `Alt + W` dla kolejnych fragmentów).
3. Na ostatnim fragmencie naciśnij `Alt + Q` — wszystkie zebrane zrzuty zostaną wysłane razem w jednym zapytaniu do modelu Vision AI, a kolejka automatycznie się wyczyści.

---

## Struktura projektu

```text
├── public/
│   ├── manifest.json          # Manifest V3
│   └── icons/                 # Ikony rozszerzenia (16, 48, 128 px)
├── src/
│   ├── shared/
│   │   ├── types.ts           # Typy konfiguracji, komunikatów i stanu
│   │   ├── defaults.ts        # Domyślne ustawienia i prompt systemowy
│   │   ├── shortcuts.ts       # Obsługa i formatowanie skrótów klawiszowych
│   │   ├── domains.ts         # Filtrowanie domen (all / allowlist / blocklist)
│   │   └── storage.ts         # Wrappery na chrome.storage.local i session
│   ├── background/
│   │   ├── index.ts           # Service Worker (captureVisibleTab + kolejka)
│   │   ├── parser.ts          # Odporny parser odpowiedzi JSON / plain-text
│   │   └── providers/         # Adaptery Google Gemini oraz OpenAI-compatible
│   ├── content/
│   │   ├── index.ts           # Nasłuch klawiatury (w tym iframe) i synchronizacja
│   │   └── overlay.ts         # Izolowany mikro-overlay w zamkniętym Shadow DOM
│   ├── options/               # Strona ustawień (options.html)
│   └── popup/                 # Podręczny panel statusu (popup.html)
├── tests/                     # Testy jednostkowe (Vitest)
├── vite.config.ts             # Konfiguracja buildu dla background / options / popup
└── vite.content.config.ts     # Osobny build IIFE dla content.js (bez importów ESM)
```

---

## Komendy deweloperskie

- `npm run build` — sprawdzenie typów TypeScript oraz produkcyjny build do katalogu `dist/`
- `npm run typecheck` — samo sprawdzenie typów (`tsc --noEmit`)
- `npm test` — uruchomienie testów jednostkowych (`vitest run`)
