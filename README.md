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
  - Gdy opcje odpowiedzi nie mają oznaczeń (same radio/checkboxy, typowe dla quizów Moodle), model zwraca **wyłącznie numer poprawnej opcji liczony od góry** (np. `4` lub `1, 3`) zamiast przepisywać jej treść.
- **Baza wiedzy z wykładów (Kontekst / Przedmioty):**
  - Lokalne parsowanie plików **PDF** (strona po stronie), **PPTX** (slajdy + notatki prelegenta) oraz **TXT / MD** i ręcznych notatek — przechowywane w **IndexedDB** (`unlimitedStorage`).
  - Organizacja w **Zestawy / Przedmioty** z szybkim przełączaniem aktywnego przedmiotu bezpośrednio w Popupie oraz **eksportem / importem** całego zestawu do pliku `.json`.
  - **Tryb hybrydowy dla skanów i schematów PDF:** opcja przełączenia konkretnego pliku PDF w tryb *Pełny PDF (Gemini)* — pliki do 12 MB są wysyłane bezpośrednio jako natywny załącznik `inline_data` (bez wygasania i opóźnień), a większe przez Gemini File API z automatycznym odnawianiem po 48h.
  - **Prefix Caching + BM25:** typowe zestawy są wysyłane jako stały prefiks przed zrzutem ekranu (co uruchamia cache modelu), a po przekroczeniu budżetu tokenów automatyczny ranking **BM25** wybiera najtrafniejsze slajdy na podstawie tekstu widocznego na stronie.
  - **Gotowa baza wiedzy RPI:** w repozytorium znajduje się plik [`kontekst_RPI.md`](kontekst_RPI.md) — skondensowane notatki z przedmiotu *Realizacja Projektu Informatycznego* (8 wykładów 2026/2027 + zdeduplikowana talia Anki) z oznaczeniami źródeł `[W1]`…`[W7]`. Wystarczy wgrać go jako dokument TXT/MD do nowego zestawu w ustawieniach wtyczki.
  - **Priorytet wykładów i źródła:** model traktuje wgrane slajdy jako nadrzędne źródło prawdy, zachowując zwięzłą odpowiedź (`B`) oraz wskazując źródłowy plik i numer slajdu/strony w rozwijanym wyjaśnieniu (`Alt + E`).
- **Panic Button (natychmiastowe wypięcie wtyczki):** przycisk w popupie i ustawieniach oraz konfigurowalny skrót klawiszowy (`Alt + Shift + X`, działający również poza domenami z filtra), który natychmiast czyści overlay ze wszystkich otwartych kart i odinstalowuje rozszerzenie z przeglądarki bez okna potwierdzenia (`chrome.management.uninstallSelf`).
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
| `Alt + C` | **Aktywuj / dezaktywuj kontekst** — przełącza wysyłanie aktywnego zestawu materiałów bez jego usuwania |
| `Alt + -` | **Zwiększ przezroczystość odpowiedzi** — zmniejsza krycie overlayu o 10% (min. 15%) |
| `Alt + =` | **Zmniejsz przezroczystość odpowiedzi** — zwiększa krycie overlayu o 10% (maks. 100%) |
| `Alt + Shift + X` | **Panic — wypnij wtyczkę** — natychmiast usuwa overlay ze wszystkich kart i odinstalowuje rozszerzenie bez potwierdzenia |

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
│   │   ├── storage.ts         # Wrappery na chrome.storage.local i session
│   │   └── contextDb.ts       # Baza IndexedDB na zestawy i dokumenty kontekstowe
│   ├── background/
│   │   ├── index.ts           # Service Worker (captureVisibleTab + kolejka)
│   │   ├── contextBuilder.ts  # Składanie prefiksu kontekstu i selekcja BM25
│   │   ├── geminiFiles.ts     # Upload i odnawianie PDF w Gemini File API (48h)
│   │   ├── parser.ts          # Odporny parser odpowiedzi JSON / plain-text
│   │   └── providers/         # Adaptery Google Gemini oraz OpenAI-compatible
│   ├── content/
│   │   ├── index.ts           # Nasłuch klawiatury (w tym iframe) i synchronizacja
│   │   └── overlay.ts         # Izolowany mikro-overlay w zamkniętym Shadow DOM
│   ├── options/               # Strona ustawień, menedżer kontekstu i parsery PDF/PPTX/TXT
│   └── popup/                 # Podręczny panel statusu i przełącznik przedmiotu
├── tests/                     # Testy jednostkowe (Vitest)
├── kontekst_RPI.md            # Gotowa baza wiedzy (kontekst) dla przedmiotu RPI
├── vite.config.ts             # Konfiguracja buildu dla background / options / popup
└── vite.content.config.ts     # Osobny build IIFE dla content.js (bez importów ESM)
```

---

## Aktualizacje promptu systemowego

Prompt systemowy jest zapisywany w `chrome.storage.local`, dlatego zmiany domyślnego promptu są przenoszone do istniejących instalacji przez migrację schematu ustawień (`SETTINGS_SCHEMA_VERSION` w `src/shared/defaults.ts`). Migracja podmienia tylko zmienione reguły — pozostałe własne modyfikacje promptu zostają zachowane. Jeśli dana reguła została wcześniej ręcznie przerobiona, użyj przycisku przywracania domyślnego promptu w ustawieniach.

---

## Komendy deweloperskie

- `npm run build` — sprawdzenie typów TypeScript oraz produkcyjny build do katalogu `dist/`
- `npm run typecheck` — samo sprawdzenie typów (`tsc --noEmit`)
- `npm test` — uruchomienie testów jednostkowych (`vitest run`)
