# Baza wiedzy: Realizacja Projektu Informatycznego (RPI) — 2026/2027

> Skondensowana baza wiedzy opracowana na podstawie 8 prezentacji wykładowych (`2026/2027`) oraz zweryfikowanej talii Anki (`122` karty $\rightarrow$ `113` unikalnych po deduplikacji).
> **Oznaczenia źródeł:** `[W1]` Wprowadzenie i infrastruktura | `[W2]` Scrum: wartości, filary, role | `[W3]` Scrum: backlogi i planowanie sprintu | `[W4]` Scrum: Daily, Review, Retro i praca zdalna | `[W5]` Kanban, XP, RUP | `[W6-Skal]` Skalowanie metodyk zwinnych, Lean, DevOps, AI | `[W7]` Dobór i adaptacja metodyki | `[AI-Framna]` Programista w erze AI (wykład gościnny).

---

# CZĘŚĆ I: WIEDZA Z WYKŁADÓW

## 1. Wprowadzenie, Agile i infrastruktura projektu `[W1]`

### 1.1. Kontekst projektów IT i metodyki
* **Główne cele firm** (`17th State of Agile Report`, Digital.ai 2023): zadowolenie klienta końcowego **43%**, czas dostarczenia (*time to delivery*) **39%**, przewaga konkurencyjna **34%**, wzrost przychodów z produktu **27%**, ekspansja rynkowa **27%**, pozyskanie nowych klientów **26%**, budżet **26%**, całkowity wzrost przychodów firmy **25%**, adopcja produktu **21%**, adopcja w firmie **11%**.
* **Wyzwania projektów IT:** krótkie terminy, małe budżety, częste i daleko idące zmiany, duża złożoność, szybko zmieniające się technologie, wysokie wymagania kompetencyjne i specjalizacja, praca zespołowa i rotacja personelu.
* **Statystyki sukcesu (Standish Group CHAOS):**
  * Ogółem (`[W1]`): ok. **50%** projektów ma problemy, ok. **20%** kończy się porażką (~30% sukcesu).
  * **Agile vs Waterfall** (`CHAOS Report 2020`, średnia 2013–2020, `[W6-Skal]`): **Agile = 42% sukces / 47% zagrożony / 11% porażka** vs **Waterfall = 13% sukces / 28% zagrożony / 59% porażka** (Agile ma **3,2×** wyższą skuteczność).
* **Metodyka / metoda / framework:** zestaw wartości, zasad, praktyk i narzędzi służący skutecznej realizacji zadania. Porządkuje (nie komplikuje) proces, wspiera podział pracy; żadna metodyka nie jest „srebrnym pociskiem” (*„Wszystkie metodyki są dobre, lecz do różnych projektów”*).
* **Kluczowe cechy współczesnych procesów:** iteracyjność i wydania, współpraca z interesariuszami, częsta weryfikacja pracy, częsta aktualizacja planów/zakresu, praca zespołowa, frameworki/reuse, adaptacja praktyk do projektu, ograniczanie nakładów / wzrost wydajności, wsparcie AI.

### 1.2. Manifest Zwinnego Tworzenia Oprogramowania (Agile Manifesto)
* **4 wartości** (doceniamy prawą stronę, ale bardziej cenimy lewą):
  1. **Ludzi i interakcje** ponad procesy i narzędzia.
  2. **Działające oprogramowanie** ponad obszerną dokumentację.
  3. **Współpracę z klientem** ponad formalne ustalenia.
  4. **Reagowanie na zmiany** ponad podążanie za planem.
* **12 zasad Agile Manifesto:**
  1. Zadowolenie klienta przez wczesne i ciągłe dostarczanie wartościowego oprogramowania.
  2. Otwartość na zmieniające się wymagania nawet na zaawansowanym etapie projektu (przewaga konkurencyjna klienta).
  3. Częste dostarczanie działającego oprogramowania (od kilku tygodni do paru miesięcy, preferencja krótszych terminów).
  4. Codzienna współpraca ludzi biznesu i programistów przez cały projekt.
  5. Budowanie projektów wokół zmotywowanych osób — zapewnienie środowiska, wsparcia i zaufania.
  6. Rozmowa twarzą w twarz jako najwydajniejszy i najskuteczniejszy sposób przekazywania informacji.
  7. Podstawową i najważniejszą miarą postępu jest działające oprogramowanie.
  8. Równomierne tempo (*sustainable pace*) utrzymywane stale przez sponsorów, programistów i użytkowników.
  9. Ciągłe skupienie na technicznej doskonałości i dobrym zaprojektowaniu zwiększa zwinność.
  10. Prostota — sztuka maksymalizacji pracy niewykonanej — jest zasadnicza.
  11. Najlepsze architektury, wymagania i projekty powstają w samoorganizujących się zespołach.
  12. Regularna refleksja zespołu nad poprawą efektywności i dostosowywanie zachowania.
  *(Uwaga egzaminacyjna: w 12 zasadach NIE ujęto wprost „niezawodności produktu”.)*

### 1.3. Empiryzm i Agile Mindset
* **Proces empiryczny:** oparty na **cyklu Deminga (PDCA):** `Plan` $\rightarrow$ `Do` $\rightarrow$ `Check` $\rightarrow$ `Act` oraz krótkich iteracjach.
* **The Agile Mindset** (*Zen Ex Machina*):
  * **Doing Agile (lewa półkula):** `Inspect/Adapt`, `Empiricism`, `Delivery`, liczne frameworki (`SAFe`, `Kanban`, `Scrum`, `XP`) i praktyki.
  * **Being Agile (prawa półkula):** `Transparency`, `Collaboration`, `Trust`, `12 Principles`, `4 Values`.
* **Fixed Mindset (Dyscyplina / Waterfall) vs Growth / Agile Mindset (Agile)** *(P. Gaida 2018)*:
  * *Fixed:* unika wyzwań; inteligencja stała; wysiłek bezowocny; chce udowadniać wiedzę; ignoruje krytykę/feedback; łatwo się poddaje; czuje zagrożenie sukcesem innych; zamknięty na zmiany.
  * *Growth (Agile):* podejmuje wyzwania; inteligencję można rozwijać; wysiłek prowadzi do sukcesu; stale się uczy; wyciąga wnioski z konstruktywnej krytyki; stawia czoła porażkom; sukces innych inspiruje; otwarty na zmiany.
* **14 najważniejszych elementów *agile mindset*** (średnia w skali 1–5, P. Gaida 2018):
  1. Szukanie rozwiązania problemu zamiast winnych (**4,44**) | 2. Bycie zmotywowanym (**4,44**) | 3. Wzajemna pomoc/wsparcie (**4,40**) | 4. Wzajemne słuchanie się (**4,37**) | 5. Nastawienie na wspólny, a nie własny cel (**4,29**) | 6. Otwartość na krytykę/feedback (**4,23**) | 7. Współdzielenie wiedzy i wyników (**4,21**) | 8. Wzajemny szacunek (**4,11**) | 9. Szczerość (**4,10**) | 10. Wzajemne zaufanie (**4,10**) | 11. Ciągłe doskonalenie się (**4,08**) | 12. Transparentność w decyzjach i działaniach (**4,08**) | 13. Samoorganizacja (**4,04**) | 14. Otwartość na zmiany (**4,00**).

### 1.4. Podejście zwinne vs klasyczne, modele wydań i klasyfikacja metodyk `[W1, W7]`
* **4 charakterystyki w czasie: Agile vs Traditional** (*CollabNet*):
  * **Visibility (widoczność):** Agile stale wysoka; Traditional wysoka na starcie i końcu, bardzo niska w środku (kształt U).
  * **Adaptability (adaptowalność):** Agile wysoka (łagodnie maleje); Traditional spada gwałtownie na samym początku.
  * **Business Value (wartość biznesowa):** Agile rośnie szybko od początku (krzywa wklęsła); Traditional bliska 0 niemal do końca, skok dopiero przy wydaniu.
  * **Risk (ryzyko):** Agile spada szybko od początku; Traditional pozostaje bardzo wysokie niemal do końca projektu.
* **3 modele wydań** (warstwa `BIZNES–ZARZĄDZANIE` vs `IT–WYTWARZANIE`):
  * **Klasyczne:** 1 długie `Wydanie` na cały projekt złożone z kilku nierównych wewnętrznych przyrostów (`Przyrost` $\times 3$).
  * **Zwinne:** kilka krótszych wydań (`Wydanie` $\times 3$), każde złożone z 2–3 równych krótkich przyrostów (`Przyrost` $\times 7$).
  * **Ciągłe wdrażanie (*Continuous Deployment*):** relacja 1:1 — każdy mały `Przyrost` staje się natychmiast `Wydaniem` (najczęstsze wydania do użytkowników).
* **Macierz metodyk wytwarzania oprogramowania** (`Scale` $\times$ `Delivery model`, `[W1]` s. 22, `[W7]` s. 4):

| Model dostarczania (*Delivery model*) | Project / SME | Company / Corporate | Kategoria |
| :--- | :--- | :--- | :--- |
| **Continuous** (ciągły) | **Kanban** | **DevOps**, **Continuous Delivery** | *Agile* |
| **Incremental** (przyrostowy) | **Scrum**, **XP** | **SAFe** | *Agile* |
| **One-off** (jednorazowy) | **Waterfall** | **RUP** | *Classic* |

### 1.5. Infrastruktura projektu i narzędzia
* **4 filary infrastruktury:**
  1. **Ludzie:** skład zespołu, dane kontaktowe, kompetencje/doświadczenie, odpowiedzialności (za obszary, działania, artefakty, repozytoria), struktura organizacyjna (hierarchia vs zespół równorzędny), obsada ról metodyki.
  2. **Komunikacja:** wewnętrzna (stopień formalizacji, kanały kto z kim), zewnętrzna (spotkania z udziałowcami/klientem, kto reprezentuje projekt), zasady i plan spotkań (zgodne z metodyką), rozproszony zespół (kod/dokumenty online, komunikatory, spotkania min. 1×/tydzień).
  3. **Kod i dokumentacja:**
     * *Kod:* zalecany system kontroli wersji (**Git, SVN, Mercurial** — zalety: historia wersji, cofanie zmian, automatyczne scalanie, gałęzie, przenośność stanowiska, uprawnienia); rozsyłanie emailem to zły pomysł.
     * *Przepływ 4 warstw Gita:* `Working Directory` $\xrightarrow{\text{git add}}$ `Staging Area` $\xrightarrow{\text{git commit}}$ `Local Repo` $\xrightarrow{\text{git push}}$ `Remote Repo`; powrót: `Remote` $\xrightarrow{\text{git fetch / clone}}$ `Local Repo` $\xrightarrow{\text{git merge / checkout}}$ `Working Directory`, bezpośrednio `Remote` $\xrightarrow{\text{git pull}}$ `Working Directory`. Platformy: GitHub, GitLab, Bitbucket, Azure DevOps, Enterprise Git Servers.
     * *Dokumentacja:* nazewnictwo plików (np. `[Projekt]_[Etap]_[Id]_[Nazwa]_[wersja].docx`), szablon z metryczką (projekt, nazwa, wersja, autorzy, data, etap), wersjonowanie (VCS lub ręczne w nazwie), podział na produkty wewnętrzne/zewnętrzne, procedura aktualizacji zatwierdzonych dokumentów bazowych (propozycja $\rightarrow$ zatwierdzenie $\rightarrow$ zmiana), uprawnienia dostępu do repozytoriów (zależne od metodyki).
  4. **Narzędzia:**
     * *Narzędzia IO:* Wymagania (Rational DOORS, edytory/arkusze), Modelowanie (Enterprise Architect, Visual Paradigm, PoseidonUML, MS Visio), Programowanie (Visual Studio, Eclipse, NetBeans, IntelliJ IDEA), Testowanie (NUnit, JUnit, Selenium, Cypress, Playwright), Komunikacja (MS Teams, Skype, Zoom, e-mail, Git, tablica), Dokumentacja (Google Docs, SharePoint, Wiki, Confluence), Zarządzanie (MS Project, GanttProject, Open Workbench, JIRA).
     * *Narzędzia Agile:* JIRA, Azure DevOps (dawniej MS TFS), GitHub, Notion, ClickUp, ScrumDesk, Trello.
* **Ranking i rekomendacje narzędzi dla Scruma** *(T. Kriger 2017, skala 1–5)*:

| Kategoria | Rekomendowane narzędzia (ocena; liczba ocen) | Pozostałe ocenione na wykresach (ocena) |
| :--- | :--- | :--- |
| **Zarządzanie projektem** | **JIRA** (`4,34`; n=91), **Trello** (`3,61`; n=63) | Flip chart (`3,55`), Acunote (`3,46`), Asana (`3,40`), Podio (`3,06`) |
| **Współpraca / komunikacja** | **Slack** (`4,13`; n=75), **Skype** (`3,73`; n=100) | Email (`3,60`), Trello (`3,35`), Flip chart (`3,33`), Karteczki (`3,20`), HipChat (`3,12`), Facebook (`1,72`) |
| **Dokumentacja** | **Confluence** (`4,12` w tabeli / `4,21` na wykresie; n=59), **GitHub & Pages** (`3,97`; n=76) | Google Docs (`3,57`), MS Office (`3,40`), Javadoc (`3,18`), Doxygen (`2,97`) |
| **Przeglądy kodu** | **GitHub** (`4,31`; n=75), **GitLab** (`4,28`; n=42) | Reviewboard (`4,18`), Programowanie w parach (`4,07`), Gerrit (`3,98`), Crucible (`3,91`) |
| **Testowanie automatyczne** | **Selenium** (`4,17`; n=56), **JUnit** (`4,12`; n=47) | MSUNIT (`3,78`), Klocwork (`3,46`) |
| **Kontrola wersji** | **GIT** (`4,71`; n=94), **TFS** (`3,70`; n=27) | Mercurial (`3,45`), SVN (`3,28`), Perforce (`2,90`), CVS (`2,58`), ClearCase (`2,28`) |
| **Bugtrackery** | **JIRA** (`4,62`; n=83), **Bugzilla** (`4,03`; n=44) | GitHub (`3,51`), GitLab (`3,36`), IBM… (`3,17`), Mantis (`3,12`), YouTrack (`2,86`), Trello (`2,79`) |

* **Wnioski z przykładów projektów studenckich (`[W1]`):**
  * *GraPM (sukces zwinności, Scrum, 4 os., 4 sprinty 2-tyg., fazy gamedev: koncepcyjna / pre-produkcja / produkcja / post-produkcja):* jasne mapowanie ról gamedev na Scrum, sukces przy otwartym kreatywnym zakresie i częstych przyrostach.
  * *System motywacyjny dla pacjentów (sukces dyscypliny, RUP: Inception / 2 iteracje Elaboration / 5 iteracji Construction / Transition, 4 os., wielu udziałowców):* RUP sprawdził się przy wielu źródłach wymagań; wnioski: interakcja zespołowa i nauka nowej technologii (Oracle ADF) zabierają dużo czasu, praca w jednym miejscu przyspiesza rozwiązywanie problemów, nie zrealizowano pełnego zakresu z analizy.
  * *RiskGuide 3.0 (Scrum z problemami):* omówiony szczegółowo w sekcji 7.6.

---

## 2. Scrum — podstawy, wartości, filary i role `[W2]`

### 2.1. Podstawy, 6 elementów, 5 wartości i 3 filary
* **Definicja:** Lekki framework dostarczania złożonych produktów oparty na empiryzmie (Scrum Guide 2020 — K. Schwaber, J. Sutherland). Nazwa pochodzi od **młyna w rugby**.
* **6 głównych elementów Scruma:** Wartości, Filary, Role (odpowiedzialności), Artefakty, Zobowiązania, Wydarzenia. *(Narzędzia NIE są elementem Scruma!)*
* **5 wartości Scruma:**
  1. **Zaangażowanie (*Commitment*):** osobiste zobowiązanie do osiągania celów Zespołu Scrumowego.
  2. **Skupienie (*Focus*):** koncentracja na pracy w Sprincie i celach Zespołu.
  3. **Otwartość (*Openness*):** na wszystkie aspekty pracy i związane z nią wyzwania.
  4. **Szacunek (*Respect*):** wzajemny szacunek członków Zespołu.
  5. **Odwaga (*Courage*):** odwaga, by postępować właściwie i przezwyciężać trudności.
* **3 filary Scruma (empiryzm):**
  1. **Przejrzystość / transparentność (*Transparency*):** wszystkie istotne aspekty procesu są widoczne i tak samo rozumiane przez wszystkich (wspólne nazewnictwo, wspólna Definicja Ukończenia, dostęp całego zespołu do backlogów, repozytorium, dokumentów i kodu).
  2. **Inspekcja (*Inspection*):** okresowe sprawdzanie artefaktów oraz postępów (produktu i procesu); nie powinna być zbyt częsta, by nie przeszkadzać w pracy.
  3. **Adaptacja (*Adaptation*):** korekta procesu lub artefaktów w razie odchyleń mogących prowadzić do nieakceptowalnego produktu.

### 2.2. Uczestnicy procesu i role w Zespole Scrumowym
* **Zespół Scrum (*Scrum Team*):** **10 osób lub mniej**; składa się wyłącznie z **3 ról:** `Scrum Master` (1), `Właściciel Produktu` (1), `Deweloperzy` (dawniej *Zespół Deweloperski*). **Poza Zespołem Scrum:** `Udziałowcy (interesariusze)` (kontakt głównie przez PO) oraz `Zarząd firmy` (kontakt m.in. przez SM).
* **Scrum Master (SM):**
  * **Nie jest kierownikiem projektu!** Jest **przywódcą służebnym (*servant-leader*)** i mentorem procesu Scrum. Nie „pilnuje” zespołu — pomaga, doszkala, usuwa bariery, chroni zespół, zbiera metryki dla zarządu, katalizuje komunikację, doradza w organizacji pracy, sugeruje zmiany praktyk i ciągle adaptuje proces (z uwzględnieniem ryzyka).
  * *Wspiera PO:* techniki prowadzenia PB, promowanie jasnego i zwięzłego formułowania elementów PB, empiryzm, współpraca z interesariuszami na prośbę/potrzebę.
  * *Wspiera Zespół Scrum:* samoorganizacja/samozarządzanie i interdyscyplinarność, tworzenie wartościowych Przyrostów zgodnych z DoD, usuwanie przeszkód, dbanie by wydarzenia odbywały się konstruktywnie, produktywnie i w ramach *timeboxa*.
  * *Wspiera organizację:* przewodzi wdrażaniu Scruma, uczy (podstawowa technika: **coaching**), pomaga planować wdrożenie, uczy empiryzmu, usuwa bariery między interesariuszami a Zespołami Scrum.
  * **8 właściwych postaw SM** *(B. Overeem 2017)*: `impediment remover`, `facilitator`, `coach`, `teacher`, `servant leader`, `manager?` *(zarządza procesem/barierami, nie ludźmi)*, `change agent`, `mentor`.
  * **8 antypostaw SM** *(B. Overeem 2017)*: `scrum police`, `hero`, `scribe`, `secretary`, `coffee clerk`, `chairman`, `admin (JIRA)`, `team boss`.
  * **Kompetencje SM** *(E. Wielemborek 2016 — udział ocen „Kluczowa” + „Ważna”)*:
    * *Behawioralne (Top Kluczowa):* Komunikatywność (**68%**+30%), Budowanie relacji (**50%**+48%), Zaangażowanie (**50%**+37%), Elastyczność (**46%**+39%), Wspieranie zespołu (**45%**+41%), Czujność (**39%**+54%), Asertywność (**37%**+50%), Kontrola emocjonalna (**36%**+48%), Inspirowanie (**32%**+49%), Logiczne i abstrakcyjne myślenie (**29%**+48%), Wpływanie na zespół (**25%**+46%), Dynamiczność (**23%**+52%), Inicjatywa (**21%**+45%), Kreatywność (**14%**+46%), Samodzielność (**14%**+45%).
    * *Techniczne (Top Kluczowa):* Organizowanie i moderowanie spotkań (**46%**+39%), Konsekwentne realizowanie procesu Scrum (**43%**+37%), Zarządzanie czasem (**36%**+41%), Bronienie i ochrona zespołu (**34%**+55%), Fachowa wiedza o projekcie (**32%**+27%, ale aż 34% mniej ważna), Planowanie (**29%**+41%), Rozwiązywanie konfliktów (**23%**+62%), Dzielenie się wiedzą (**23%**+54%), Negocjowanie (**14%**+70%).
    * *Kontekstowe (Top Kluczowa):* Rozumienie zasad Scruma (**55%**+25%), Ciągłe dokształcanie się (**45%**+43%), Wdrażanie i adaptacja Scruma (**23%**+50%), Promowanie Scruma (**14%**+41%), Trenowanie (**11%**+48%).
* **Właściciel Produktu (*Product Owner*, PO):**
  * **Pojedyncza osoba, nie komitet.** Odpowiada za **maksymalizację wartości produktu (wartości biznesowej dla klienta)** oraz **sam odpowiada za zarządzanie Backlogiem Produktu** (zawartość, dostępność, priorytety).
  * Reprezentuje udziałowców, tłumaczy dziedzinę biznesową na język Deweloperów; Deweloperzy mogą rozmawiać z interesariuszami, ale wykonują tylko prace uzgodnione z PO.
  * *Obsada roli:* od strony dostawcy (analityk biznesowy, kierownik produktu) lub od strony odbiorcy/klienta (główny użytkownik, kierownik zaopatrzenia).
  * **Kompetencje PO** *(Miler & Gaida 2020 — E=ważność 1–5, Act.=liczba aktywności, Dep.=zależne kompetencje)*:
    * *Behawioralne:* `PO.B1` Communication skills (`E=5, Act=11, Dep=5`), `PO.B2` Creating product vision (`4/8/6`), `PO.B3` Decisiveness (`2/6/4`), `PO.B4` Inspiration (`2/6/3`), `PO.B5` Leadership (`2/6/3`), `PO.B6` Responsibility (`1/6/2`), `PO.B7` Negotiating (`1/4/3`).
    * *Techniczne:* `PO.T1` Product backlog management (`E=5, Act=14, Dep=6`), `PO.T2` Requirements management (`4/9/5`), `PO.T3` Taking care of product value (`3/8/4`), `PO.T4` Customer relationship management (`3/6/5`), `PO.T5` Business context (`2/6/4`), `PO.T6` Project measurement (`2/6/3`), `PO.T7` Planning (`2/6/3`), `PO.T8` Product domain specialist (`2/6/3`), `PO.T9` Project administration (`1/5/2`).
  * **Kluczowe odpowiedzialności PO** *(M. Leżała 2021, % wskazań)*: Priorytetyzowanie PB (**100%**), Wyjaśnianie wymagań zespołowi (**92%**), Nadawanie priorytetów wymaganiom (**92%**), Przekształcanie potrzeb klienta na wymagania (**92%**), Bycie dostępnym dla zespołu (**92%**), Zarządzanie PB (**89%**), Wiedza o aktualnym stanie produktu (**89%**), Współpraca z Zespołem Deweloperskim (**86%**), Uczestnictwo w wydarzeniach Scrum (**86%**), Tłumaczenie zespołowi punktu widzenia klienta (**83%**), Pośredniczenie między interesariuszami a Zespołem (**81%**), Komunikacja z interesariuszami (**81%**), Komunikowanie o planowanym wydaniu (**81%**).
* **Deweloperzy (*Developers*):**
  * Odpowiadają za wytworzenie i dostawę produktu w Przyrostach; wzajemnie egzekwują odpowiedzialność zawodową.
  * **Samoorganizujący się** — nawet SM nie może mówić im, *jak* mają wytwarzać produkt.
  * **Brak podziału na podrole** (Analityk, Projektant, Programista, Tester) — wszyscy są Deweloperami (interdyscyplinarność).
  * **Model kompetencji dewelopera** *(W. Lewicka 2025, skala 1–5)*:
    * *Top 10 ogółem:* 1. Współpraca zespołowa (`4,23`, miękka), 2. Rozwiązywanie problemów (`4,20`, miękka), 3. Odpowiedzialność (`4,19`, postawa), 4. Komunikacja (`4,12`, miękka), 5. Myślenie analityczne (`4,10`, miękka), 6. Nastawienie na realizację celu (`4,02`, postawa), 7. Zarządzanie czasem (`4,00`, miękka), 8. Umiejętność szukania informacji (`3,95`, techniczna), 9. Poczucie zespołowości (`3,91`, postawa), 10. Transparentność (`3,91`, postawa).
    * *Techniczne (`QT.1–15`):* Szukanie informacji (`3,95`), Analiza wymagań (`3,86`), Programowanie/rozwój (`3,84`), Planowanie i monitorowanie zadań (`3,76`), Wiedza z IO (`3,70`), Debugowanie (`3,67`), Spójność kodu (`3,52`), Testowanie (`3,41`), Specyfikacja/dokumentacja (`3,33`), Wiedza przekrojowa IT (`3,25`), Frameworki (`3,18`), Narzędzia programistyczne (`3,11`), Wzorce projektowe (`3,00`), Bazy danych (`2,93`), Techniczne aspekty Scruma (`2,44`).
    * *Miękkie (`QS.1–15`):* Współpraca (`4,23`), Rozwiązywanie problemów (`4,20`), Komunikacja (`4,12`), Myślenie analityczne (`4,10`), Zarządzanie czasem (`4,00`), Dzielenie się wiedzą (`3,84`), Płynność językowa (`3,69`), Zarządzanie zadaniami (`3,67`), Zarządzanie konfliktami (`3,56`), Zarządzanie stresem (`3,56`), Negocjacje (`3,21`), Prezentacja (`3,20`), Przywództwo (`3,00`), Empatia (`2,95`), Autoprezentacja (`2,86`).
    * *Postawy (`QA.1–15`):* Odpowiedzialność (`4,19`), Nastawienie na cel (`4,02`), Zespołowość (`3,91`), Transparentność (`3,91`), Elastyczność (`3,84`), Otwartość (`3,77`), Pracowitość (`3,76`), Pomocność (`3,70`), Cierpliwość (`3,67`), Inicjatywa (`3,67`), Respekt (`3,55`), Pewność siebie (`3,53`), Zobowiązanie (`3,53`), Odwaga (`3,40`), **Gadatliwość (`1,95` — najniżej)**.
* **Certyfikaty Scrum.org:** wszystkie trzy (**PSM I**, **PSPO I**, **PSD I**) mają: próg zaliczenia **85%**, limit **60 min**, **80 pytań** (MC, Multiple Answer, True/False), język angielski, brak wymaganego kursu, brak wygasania. Opłata na slajdach: **PSM I = \$150 USD**, **PSPO I = \$200 USD**, **PSD I = \$200 USD**.
  * *Zagadnienia PSD I:* Scrum Framework, Scrum Theory & Principles, Cross-functional Self-organizing Development, Analysis, Emergent Architecture, Programming, Test First Development, Standards, Testing, ALM (Application Lifecycle Management).
* **Mapowanie Agile Mindset na zasady i role** *(Miler & Gaida 2020)*: najsilniej zakotwiczone we wszystkich rolach (SM, PO, Agile Analyst) i zasadach Agile są: *komunikacja bezpośrednia twarzą w twarz* (`P6, SM, PO, AA`), *równomierne tempo pracy* (`P8, SM, PO, AA`), *partnerska współpraca z klientem* (`P4, SM, PO, AA`); natomiast elementy stricte zespołowe jak *wzajemny szacunek*, *kończenie bieżącego zadania przed kolejnym* i *równość w zespole* nie mają bezpośredniego pokrycia w żadnej z trzech formalnych ról.

---

## 3. Scrum — backlogi, planowanie sprintu i przyrost `[W3]`

### 3.1. Persony i scenariusze biznesowe
* **Persona:** hipotetyczny archetyp rzeczywistego użytkownika oparty na danych źródłowych; buduje empatię. Zawiera: imię i nazwisko, zdjęcie, stan rodzinny, wykształcenie, zawód, styl pracy/czasu wolnego, zaawansowanie IT, historię/kontekst, cele, potrzeby, obawy, przydatne udogodnienia, używane narzędzia.
* **Scenariusz biznesowy (*Business scenario*):** opowieść w języku naturalnym z punktu widzenia użytkownika opisująca korzystanie z systemu **od potrzeby w świecie realnym aż do jej zaspokojenia** (obejmuje wiele funkcji w logicznym ciągu; narracja w 1. lub 3. osobie z imionami bohaterów; powstaje przez wywiady lub burzę mózgów; zatwierdzany przez użytkownika).
  * **Częste błędy:** mylenie z przypadkiem użycia (*Use Case* — np. „Logowanie do systemu” to nie scenariusz, bo nie realizuje potrzeby ze świata realnego!), mylenie z *User Story* (scenariusz obejmuje wiele historyjek), nadmiar tła obyczajowego lub przesadny humor kosztem opisu systemu. Lepiej mieć mniej większych scenariuszy niż wiele drobnych; nadmiarowe scalać.

### 3.2. Artefakty i zobowiązania Scruma
Scrum definiuje **3 artefakty** i odpowiadające im **3 zobowiązania (*commitments*)**:

| Artefakt | Właściciel / punkt widzenia | Zobowiązanie (*Commitment*) | Jednostka szacowania |
| :--- | :--- | :--- | :--- |
| **Backlog Produktu (*Product Backlog*, Rejestr Produktu)** | **Właściciel Produktu** (punkt widzenia PO i interesariuszy) | **Cel Produktu (*Product Goal*)** — przyszły stan produktu jako punkt odniesienia do planowania | **Story Points (SP)** |
| **Backlog Sprintu (*Sprint Backlog*, Rejestr Sprintu)** | **Deweloperzy** (plan przygotowany przez nich dla nich samych) | **Cel Sprintu (*Sprint Goal*)** — jedyny cel w sprincie wyrażony jednym zdaniem (główna wartość) | **Godziny** (dla zadań deweloperskich) |
| **Przyrost (*Increment*)** | **Zespół Scrum** (wytwarzają Deweloperzy) | **Definicja Ukończenia (*Definition of Done*, DoD)** — formalny opis spełnienia kryteriów jakościowych | *(zgodność z DoD)* |

* **Backlog Produktu (PB):** ewoluująca, uporządkowana lista wszystkiego, co konieczne do ulepszenia produktu; **jedyne źródło pracy** Zespołu Scrum. Zawiera **elementy (*items*), a NIE zadania (*tasks*)**.
  * *Typy elementów PB:* **Epiki** (większe moduły/zbiory historyjek), **Cechy (*features*)** (funkcjonalne i pozafunkcjonalne), **Historyjki (*user stories*, z XP)** w formacie M. Cohna: `Jako (rola) chcę (czego) by osiągnąć (co)`, **Ulepszenia (*improvements*)**, **Błędy do usunięcia**.
  * *Priorytety* (wpisuje PO; określają **wartość biznesową** i sterują kolejnością wytwarzania): praktyczne (**kluczowe, przydatne, dodatkowe**) lub **MoSCoW** (*Must have, Should have, Could have, Won't have*).
  * *Story Points (SP):* arbitralna, względna miara **rozmiaru / złożoności / trudności** (NIE czasochłonności!). Najczęściej **skala M. Cohna: `1, 2, 3, 5, 8, 13, 20, 40, 100`**. W praktyce najłatwiejszemu elementowi daje się `2 SP` i szacuje pozostałe względem niego.
  * *Planning Poker* (technika z XP): każdy Deweloper ma karty skali SP + kartę `?`; wszyscy wykładają kartę jednocześnie; brak zgody $\rightarrow$ dyskusja i kolejna tura aż do konsensusu.
  * *Doskonalenie Backlogu (*Refinement*):* regularny przegląd PB przez PO i Deweloperów **w trakcie sprintu** (np. w środku 2-tyg. sprintu): doprecyzowanie, dzielenie dużych elementów, dodawanie nowych, aktualizacja priorytetów i oszacowań. Rozwijanie opisów na *następny* sprint: język naturalny, formuły/algorytmy, kryteria akceptacji, przypadki testowe.
* **Backlog Sprintu (SB):** składa się z: **Celu Sprintu (po co)** + **wybranych elementów PB (co)** + **wykonalnego planu / zadań deweloperskich (jak)**.
  * Złożone elementy PB rozbija się na **zadania jednoosobowe o rozmiarze $\le 1$ dzień roboczy**, szacowane w **godzinach**.
  * *Dobry Cel Sprintu:* konkretna wartość w jednym zdaniu (np. „możliwość umieszczania towarów w koszyku i złożenia zamówienia”); *zły:* zbyt ogólny („kluczowe funkcje”) lub będący listą wszystkich funkcji.
  * *Cięcie wertykalne PB vs SB:* warstwy architektoniczne (`Interfejs użytkownika`, `Logika aplikacji`, `Baza danych`) są przecinane pionowo przez kolejne Backlogi Sprintów. Nieukończone zadania dla danej funkcji przechodzą do innego sprintu (niekoniecznie następnego i po potwierdzeniu przez PO).
  * *Modyfikacja:* Backlog Sprintu jest aktualizowany w trakcie **całego Sprintu**.
* **Przyrost (*Increment*) i DoD:** konkretny, **użyteczny i ukończony** krok w kierunku Celu Produktu (niezależnie od tego, czy PO zdecyduje się go wydać — wydanie zależy wyłącznie od decyzji PO). W jednym Sprincie może powstać wiele Przyrostów. Przyrost powstaje w momencie osiągnięcia zgodności elementu PB z **Definicją Ukończenia (DoD)** (np. kod + testy + testy integracyjne + repozytorium + aktualizacja SB). DoD pomaga w doborze zakresu sprintu i powinna ewoluować podnosząc jakość.

### 3.3. Planowanie Sprintu, pojemność zespołu i prędkość
* **Planowanie Sprintu (*Sprint Planning*):** timebox **maks. 8 h** (sprint 4-tyg.) / **maks. 4 h** (sprint 2-tyg.).
  1. *Temat 1 — Dlaczego ten sprint ma wartość?* PO i Deweloperzy ustalają Cel Sprintu.
  2. *Temat 2 — Co może zostać ukończone?* Deweloperzy z PO uzgadniają wybrane elementy PB.
  3. *Temat 3 — Jak zostanie wykonana praca?* Deweloperzy rozpisują zadania (PO może doradzać, ale nie decyduje).
* **Pojemność zespołu (*Team Capacity*):** łączna dostępna liczba godzin zespołu w sprincie.
  * *Wzór z „szumem” (M. Przypek 2013):* od nominalnego czasu pracy odejmuje się dni ustawowo wolne, urlopy, szkolenia oraz narzut **„szumu” (np. 50%)**. Przykład dla 5 os. $\times 80\text{ h} = 400\text{ h}$: $(400 - 40 - 64 - 20) \times (1 - 50\%) = 276 \times 0{,}5 = \mathbf{138\text{ h}}$.
* **Prędkość zespołu (*Team Velocity*):** służy do **nadzorowania i szacowania projektu** (nie do rywalizacji zespołów ani rozliczania).
  * *Ujęcie klasyczne (Scrum / Anki):* $\text{Velocity} = \text{SP / sprint}$.
  * *Ujęcie znormalizowane godzinowo (wykład dr. Milera):* $\text{Velocity} = \text{SP / h}$ (uwzględnia zmienną pojemność zespołu między sprintami).
  * *Algorytm doboru zakresu:*
    * **Sprint 1:** $\text{liczba sprintów} = \text{czas projektu} / \text{długość sprintu}$ (np. $18/2 = 9$); $\text{zakres} = \text{suma SP} / \text{liczba sprintów}$ (np. $250/9 \approx 28\text{ SP}$); rozpisanie na godziny zadań (np. $140\text{ h} \Rightarrow 0{,}2\text{ SP/h}$); jeśli przekracza pojemność $\rightarrow$ redukcja zakresu.
    * **Kolejne sprinty:** po realizacji Sprintu 1 (np. $24\text{ SP} / 160\text{ h} = 0{,}15\text{ SP/h}$) dla dostępnej pojemności Sprintu 2 ($120\text{ h}$) planujemy zakres $\ge 120 \times 0{,}15 = \mathbf{18\text{ SP}}$. W kolejnych sprintach prędkość powinna rosnąć (przykład rzeczywisty: $0{,}38 \rightarrow 0{,}47 \rightarrow 0{,}59\text{ SP/h}$).

### 3.4. Ocena praktyk prowadzenia backlogów *(Frąckowiak & Rejmak 2025, n=69, skala 1–5)*
*(Format: Praktyka — częstość użycia / użyteczność)*
* **Najwyżej oceniane (użyteczność $\ge 4{,}0$):** Standaryzacja statusów zadań (`4,47 / 4,54`), Definicja ukończenia DoD (`3,25 / 4,15`), Wyznaczanie Feature Ownera (`3,88 / 4,12`), Hierarchiczna struktura backlogu (`4,01 / 4,09`), Samoorganizacja w przydzielaniu zadań (`3,88 / 4,04`), Regularne sesje doskonalenia backlogu (`3,71 / 4,04`).
* **Wysoka użyteczność (`3,70–3,99`):** Planowanie iteracji (`3,93 / 3,98`), Automatyzacja przepływów pracy (`3,16 / 3,95`), Priorytetyzacja automatyzacji i redukcji długu technologicznego (`3,26 / 3,94`), Modelowanie relacji elementów (`3,53 / 3,85`), System tagowania (`3,38 / 3,83`), Powiązanie z wymaganiami biznesowymi (`3,50 / 3,82`), Hierarchiczny podział na podzadania (`3,63 / 3,81`), Precyzyjny cel iteracji (`3,29 / 3,72`).
* **Średnie i najniższe:** Cykliczne retrospektywy (`3,76 / 3,69`), Automatyczne powiadomienia o statusie builda (`3,06 / 3,69`), Sprint Review/Demo (`3,16 / 3,66`), Story Points i priorytety (`3,41 / 3,50`), Codzienne spotkania statusowe (`4,04 / 3,37` — częste, niżej oceniane), Timeboxing elementów pracy (`2,51 / 3,34`), Równoczesna realizacja wielu User Stories (`3,50 / 2,76`), Dedykowane User Stories dla zadań długoterminowych (`2,90 / 2,66`).

---

## 4. Scrum — realizacja sprintu, Daily, Review, Retrospektywa i praca zdalna `[W4]`

### 4.1. Realizacja sprintu, Codzienny Scrum, Jira, Git Flow i wykresy spalania
* **Przydział pracy:** Deweloperzy **sami pobierają zadania** z Backlogu Sprintu (brak odgórnego przydziału).
* **Codzienny Scrum (*Daily Scrum, Daily*):**
  * Organizuje i prowadzi go grupa **Deweloperów** (spotkanie jest *dla Deweloperów*; PO w nim nie uczestniczy, chyba że pracuje jako Deweloper).
  * **Zasady:** cel = **koordynacja/synchronizacja pracy** (NIE rozwiązywanie problemów ani prezentacja); **na stojąco**; **maks. 15 minut** (niezależnie od długości sprintu); przed tablicą zadań/SB; obecny cały zespół (lub zastępstwo); **bez notowania na komputerze** (unikamy wrażenia kierownika); **nie raportować Scrum Masterowi**; nie musi odbywać się rano (ważna stała pora i miejsce).
  * **3 klasyczne pytania** (koncentracja na **2. i 3.**, pierwsze to tylko kontekst): (1) Co zrobiłem wczoraj dla Celu Sprintu? (2) Co zrobię dzisiaj dla Celu Sprintu? (3) Jakie przeszkody widzę dla siebie lub Zespołu?
* **Typowy obieg zadań/zgłoszeń w Jira:** `OPEN` $\rightarrow$ `IN PROGRESS` $\rightarrow$ `RESOLVED` $\rightarrow$ `TEST` $\rightarrow$ `CLOSED` (alternatywnie `TEST` $\rightarrow$ `REOPEN` $\rightarrow$ `IN PROGRESS`; skróty: `OPEN` $\rightarrow$ `CLOSED`, `RESOLVED` $\rightarrow$ `CLOSED`).
* **Zarządzanie kodem — Git Flow (V. Driessen):** 5 torów gałęzi (`feature branches`, `develop`, `release branches`, `hotfixes`, `master` z tagami wydań). **3 problemy Git Flow:** (1) konflikty przy scalaniu (*merge conflicts*), (2) rozdzielenie funkcji (*feature separation*), (3) nieprzewidziane wydanie.
* **Wykresy spalania (*Burndown Charts*):** pokazują **ilość pozostałej pracy do wykonania** w czasie.
  * *Sprint Burndown:* pozostałe godziny pracy (i/lub zadania) w kolejnych dniach sprintu porównane z linią idealną. Krzywa może **wzrosnąć w górę w trakcie sprintu**, gdy zespół przeszacuje w górę złożoność zadania (np. nieprzewidziane problemy techniczne) lub doda brakujące zadania. Antywzorzec: płaska linia przez większość sprintu i gwałtowny spadek do `0` pod koniec.
  * *Product / Release Burndown:* pozostałe **Story Points** po kolejnych sprintach. Liczba SP może wzrosnąć (PO dodał elementy lub Deweloperzy zwiększyli oszacowania) lub zmaleć (PO usunął elementy lub zmniejszono oszacowania). Wersja dokładna pokazuje odcinki pionowe korekt zakresu między sprintami oraz linię trendu średniej prędkości prognozującą termin ukończenia.

### 4.2. Przegląd Sprintu (*Sprint Review*) i Retrospektywa (*Sprint Retrospective*)
* **Przegląd Sprintu (*Review*):**
  * **Cel:** zebranie **informacji zwrotnej od interesariuszy** i adaptacja Backlogu Produktu.
  * **Przebieg:** Zespół Scrum prezentuje działające Przyrosty **„na żywo” (slajdy są zabronione!)**; ocena względem **Celu Sprintu** (niekoniecznie ukończenia 100% zadań z SB).
  * **Rezultaty dla PB:** PO zapisuje oczekiwania interesariuszy (zmiana/dodanie/usunięcie cech); elementy całkowicie ukończone usuwa się lub oznacza *Done*; całkowicie niezrealizowane **wracają do PB**; częściowo zrealizowane również **wracają do PB wraz z niezrealizowanymi zadaniami** (element dostaje część lub całość SP).
  * **Częste błędy:** prezentacja niedziałającego produktu, slajdy/zrzuty zamiast demo na żywo, brak interakcji interesariuszy z produktem, brak interesariuszy, prezentowanie produktu samemu PO, rozliczanie zadań SB zamiast Celu Sprintu, brak zbierania feedbacku.
* **Retrospektywa Sprintu (*Retro*):**
  * **Kolejność wydarzeń:** `Przegląd Sprintu` $\rightarrow$ `Retrospektywa Sprintu` $\rightarrow$ `Planowanie następnego Sprintu`.
  * **Cel:** przegląd i **poprawa procesu**, praktyk, technik i narzędzi (wzrost efektywności, satysfakcji zespołu, jakości produktu). Prowadzi i facylituje **Scrum Master**.
  * **Przykładowa agenda:** sukcesy, problemy, pomysły, podziękowania. Wynik: **Action points** — **2–3 konkretne zadania** do wdrożenia w najbliższym sprincie (nie brać za dużo!).
  * **Częste błędy:** brak retrospektyw, skupianie się tylko na negatywach, szukanie winnych, monotonia, brak action points, zbyt wiele action points, nierealizowanie action points.
  * **Techniki retrospektyw (struktura obszarów):**
    * **Starfish:** 5 ramion — `More`, `Less`, `Start`, `Stop`, `Keep`.
    * **Hot Air Balloon:** `Sunny Skies` (co idzie dobrze), `Storm Clouds` (wyzwania), `Hot Air` (co nas napędza), `Sandbags` (co nas spowalnia).
    * **Mad, Sad, Glad:** emocje zespołu (`Mad`, `Sad`, `Glad`).
    * **4Ls / 5Ls (3Ls):** `Liked`, `Learned`, `Lacked`, `Longed For`.
    * **KALM:** `Keep`, `Add`, `Less`, `More`.
    * **Legospective:** budowanie metafor sprintu z klocków LEGO.
  * **Efektywność i satysfakcja technik** *(A. Dzieciątek 2019, skala 1–5; `E_dośw` = ocena efektywności osób z doświadczeniem, `Sat` = średnia satysfakcja, `N` = liczba ocen)*:
    * `Starfish`: E_dośw **4,40** / Sat **4,07** (N=27) | `5Ls (3Ls)`: **4,29** / **4,10** (N=21) | `Following up on action items`: **4,11** / **4,11** (N=35) | `Mad/Sad/Glad`: **4,04** / **4,04** (N=24) | `KALM`: **4,03** / **4,03** (N=34) | `Legospective`: **4,00** / **4,75*** (N=4) | `Hot-air balloon (bad weather)`: **4,00** / **3,82*** (N=7) | `Mood-curve`: **4,00** / **3,73** (N=11) | `Hopes and concerns`: **3,95** / **3,70** (N=20) | `Hot-air balloon`: **3,82** / **4,00** (N=17) | `RetroBox`: **3,47** / **3,41** (N=17) | `360 degrees appreciation`: **3,29** / **4,07** (N=14) | `Letters to the future`: **3,29** / **4,07*** (N=2) | `The Retrospective Game`: brak dośw. (bez dośw. 2,75).

### 4.3. Zestawienie ram czasowych (*timeboxów*) w Scrumie

| Wydarzenie | Sprint 4-tygodniowy (maks.) | Sprint 2-tygodniowy (maks., skalowanie proporcjonalne) |
| :--- | :---: | :---: |
| **Sprint** | **maks. 1 miesiąc** (1–4 tyg., typowo 2–4 tyg.; równe długości dla równego tempa) | 2 tygodnie |
| **Planowanie Sprintu** | **maks. 8 h** | **maks. 4 h** |
| **Codzienny Scrum (*Daily*)** | **maks. 15 min** (stały, nie skaluje się) | **maks. 15 min** |
| **Przegląd Sprintu (*Review*)** | **maks. 4 h** | **maks. 2 h** |
| **Retrospektywa Sprintu** | **maks. 3 h** | **maks. 1,5 h** |

*(Uwaga o zakończeniu sprintu: wg Scrum Guide 2020 i klucza egzaminacyjnego Sprint kończy się po upływie timeboxa — anulować może go wyłącznie PO, gdy Cel Sprintu jest nieaktualny; na slajdzie `[W4]` s. 31 pojawia się skrótowy dopisek o zakończeniu po wyczerpaniu zadań SB.)*

### 4.4. Scrum w zespołach pracujących zdalnie i rozproszonych
* **Badanie post-COVID** *(K. Piliczewska 2023 — suma wzmianek literatura + wywiady)*:
  * *Top 10 problemów:* Mniej komunikacji w zespole (`15`), Zmniejszone zaangażowanie (`15`), Brak bezpośredniej komunikacji (`11`), Problemy ze skupieniem (`11`), Mniej wydajne spotkania (`11`), Problemy z narzędziami (`10`), Mniejsze zaufanie/przejrzystość (`9`), Dłuższe spotkania Daily/Review (`9`), Przepracowywanie się (`7`), Trudniejsze/dłuższe przekazywanie informacji (`7`).
  * *Kluczowe rozwiązania:* włączone kamery, zasady spotkań (punktualność, wyciszanie, wyznaczanie kolejności), wirtualne tablice (Miro, Mural, Retrium, EasyRetro) i backlogi (Jira, Trello, Azure DevOps), dzielenie długich wydarzeń (Sprint Planning), udostępnianie ekranu na Daily/Review, nagrywanie demo przed Review, gry/nowe techniki Retro, rola „buddy” dla nowych osób, okazjonalne integracje stacjonarne/hybryda, tryb „Nie przeszkadzać”, dzień bez spotkań, zaplanowane przerwy, precyzyjne pytania w komunikacji asynchronicznej, bieżąca aktualizacja User Stories.
* **Badanie zespołów rozproszonych** *(E. Wierzbicka 2016 — problemy `P1`–`P11` i najlepiej oceniane rozwiązania, skala 1–5)*:
  * `P1` Brak kontaktu twarzą w twarz $\rightarrow$ shared desktop / interactive whiteboard (`4,14`), wideo (`4,09`).
  * `P2` Duża różnica stref czasowych $\rightarrow$ sprawiedliwe obarczanie całego zespołu (`3,40`).
  * `P3` Niejednolity stan wiedzy $\rightarrow$ spotkania 2–3×/tyg. na żywo przy małej odległości (`4,12`), „wirtualny pokój” (`3,37`).
  * `P4` Brak zaangażowania w rozmowach wirtualnych $\rightarrow$ interaktywne dopytywanie przez lidera (`4,07`), włączony obraz (`3,72`).
  * `P5` Nieprzekazywanie istotnych informacji $\rightarrow$ prowadzenie rozmów wg listy (`4,15`), oznaczanie osób w dokumentach/mailach (`3,93`).
  * `P6` Problem ze zrozumieniem siebie nawzajem $\rightarrow$ otwarta komunikacja i przyznawanie się do niezrozumienia (`4,50`), wizyty na żywo min. 1×/rok (`4,36`).
  * `P7` Nieszanowanie świąt innych krajów $\rightarrow$ sprawdzanie świąt przed planowaniem (`4,23`), wspólny kalendarz świąt (`4,22`).
  * `P8` Różne zaangażowanie/jakość z charakteru $\rightarrow$ odpowiedni lider wspierający słabsze zaangażowanie (`4,11`).
  * `P9` Mniejsze zaufanie $\rightarrow$ uprzejmość i budowanie relacji (`4,43`), osobiste poznanie się (`4,32`).
  * `P10` Spotkania z odbiorcą $\rightarrow$ częste spotkania na żywo (`3,98`), wspólnie edytowalne dokumenty (`3,56`).
  * `P11` Różna produktywność $\rightarrow$ czujność lidera na konflikty (`4,38`), codzienny kontakt (`3,77`).

---

## 5. Kanban, eXtreme Programming (XP) i Rational Unified Process (RUP) `[W5]`

### 5.1. Kanban
* **Charakterystyka:** **ciągłe wytwarzanie** (bez stałych iteracji/sprintów; pojedyncze wymagania i zadania wpadają w strumień `Wytwarzanie`, z którego okresowo powstają `Wydania`), system ssący (**pull system**), **brak wyróżnionych ról**.
* **6 zasad Kanban:**
  1. **Wizualizacja** — tablica wizualizująca każdy etap i pracę zespołu.
  2. **Limity WIP (*Work-In-Progress*)** — maksymalna liczba zadań w danej kolumnie/etapie (nowe zadanie można pobrać dopiero po zwolnieniu miejsca; cecha najbardziej odróżniająca Kanban).
  3. **Zarządzanie przepływem** — obserwacja i optymalizacja mierników przepływu zadań.
  4. **Transparentność zasad** — proste, jawne reguły procesu (np. *What to pull*: 1. Urgent, 2. Fixed date if at risk, 3. Others; jasne DoD dla kolumn).
  5. **Efektywne kanały informacji zwrotnej** — szybkie i treściwe wychwytywanie nieprawidłowości.
  6. **Kaizen** — ciągłe doskonalenie procesu małymi krokami.
* **Tablica Kanban:** kolumny etapów (np. `Backlog/Ideas` $\rightarrow$ `Analysis` $\rightarrow$ `Dev` $\rightarrow$ `Peer Review` $\rightarrow$ `Test` $\rightarrow$ `UAT/Acceptance` $\rightarrow$ `Done/Prod`), często dzielone na podkolumny `Doing` / `Done` z limitami `Max` (a w zaawansowanych narzędziach jak Jira + wtyczka Nave także `Min`), kolumna `Blocked` (`B / why`), wiersz priorytetowy (*swimlane*) **`Fast Track / Defect`**, kolory typów kart (*New feature / Change Request, Defect, Maintenance*), awatary.
* **5 metryk Kanban:**
  * **Lead time:** całkowity czas od dodania zadania do tablicy do osiągnięcia ostatniego stanu (ukończenia).
  * **Długość cyklu (*Cycle time*):** czas **rzeczywistej pracy** nad zadaniem.
  * **Praca w toku (*WIP*):** liczba zadań aktualnie realizowanych.
  * **Przepustowość (*Throughput*):** liczba zadań ukończonych w jednostce czasu (dzień, tydzień).
  * **Czas przebywania zadania w określonym stanie.**

### 5.2. eXtreme Programming (XP) — 7 wybranych praktyk
1. **Testy przed kodem (podstawa TDD — *Test Driven Development*):**
   * *Testy funkcjonalne:* zachowanie aplikacji z punktu widzenia użytkownika, doprecyzowują wymagania, trudne do automatyzacji; pisane **przed rozpoczęciem projektowania**.
   * *Testy jednostkowe:* zachowanie poszczególnych klas, specyfikują klasę, automatyzowane (np. JUnit); pisane **przed programowaniem klas**. Klasa trafia do repozytorium dopiero po przejściu wszystkich testów jednostkowych.
2. **Prosty projekt:** przechodzi testy jednostkowe, ma wszystkie potrzebne klasy, bez powtórzeń kodu, bez zbędnych klas/metod; **zasada YAGNI (*You Aren't Gonna Need It*)** — nie pisać kodu „na zapas”; gdy projekt przestaje być prosty $\rightarrow$ refaktoryzacja.
3. **Refaktoryzacja:** modyfikacja struktury kodu **bez zmiany jego zewnętrznego zachowania** (cel: uproszczenie projektu, poprawa jakości, usuwanie „złych zapachów” — NIE rozbudowa produktu!).
   * *10 przykładów „złych zapachów” (*code smells / bad smells*):* Powtórzony kod, Wielka metoda, Wielka klasa („obiekt bóg”), Zazdrość o funkcjonalność, Niepoprawna zażyłość, Odrzucony spadek, Leniwa klasa, Klasa-dane (tylko atrybuty + get/set), Łańcuchy komunikatów, Nieużywany kod.
4. **Współwłasność kodu (*Collective Code Ownership*):** **każdy członek zespołu może modyfikować dowolny fragment kodu** (kod ma autora/współautorów, ale nie właściciela); wiedza nie odchodzi z człowiekiem; zmiany zabezpieczone testami jednostkowymi.
5. **Programowanie w parach (*Pair Programming*)** *(najbardziej nietypowa praktyka XP)*: dwie osoby przy jednym komputerze — programista (pisze kod) + konsultant/przeglądający (projektuje, wyłapuje błędy, sugeruje refaktoryzację), częsta zamiana ról i par (rozprowadzanie wiedzy, walor edukacyjny junior+senior).
   * *Wyniki badań empirycznych (Boehm & Turner 2004, Table E-6):* większy nakład osobowy (**Effort: +2% do +98%**, m.in. Williams 2000 `+15%`, Baheti 2002 collocated `+2%` / distributed `+14%`, Ciolkowski `+9%`, Nosek `+43%`, Nawrocki `+82%`, Arisholm `+96%`, Rostaher `+98%`), ale **krótszy czas kalendarzowy (Schedule: –1% do –49%)**, **znacząco mniej defektów (Defect Rate: –30% do –60%)** i **wysoka satysfakcja**.
6. **Standardy programowania:** wspólne zasady formatowania, komentarzy (np. auto-dokumentacja Javadoc) i nazewnictwa (*„Możesz pisać kod jak tylko chcesz, lecz nie w zespole”* — K. Beck); niezbędne dla współwłasności, pracy w parach i refaktoryzacji. Narzędzia: **ReSharper** (analiza statyczna i refaktoryzacja w locie), **StyleCop** (reguły stylu C#, np. `SA1600`).
7. **Ciągła integracja (*Continuous Integration*, CI):** częste przekazywanie kodu do repozytorium, automatyczne skrypty integracyjne i automatyczne testy po każdej integracji (eliminacja „piekła integracji” na końcu projektu; szybka lokalizacja błędnego commita). Narzędzia: **Jenkins, QuickBuild** (metryki buildów, JUnit, pokrycie Cobertura), **GitHub Actions** (`Event -> Runner -> Job -> Steps`; CI: build + push do rejestru kontenerów, CD: deploy na Kubernetes).

### 5.3. Rational Unified Process (RUP)
* **Charakterystyka:** iteracyjny, przyrostowy (wewnętrznie), **sterowany ryzykiem** proces wytwarzania; **metaproces (framework)** — **zawsze przycinany i dopasowywany do projektu** (*Light / Average / Large formal RUP Configuration* — zawsze `Iterative`, rozciąga się od `Low Ceremony` do `High Ceremony` z CCB i śladowością).
* **Algorytm sterowany ryzykiem:** `Start -> Wykonaj iterację fazy -> Ryzyko OK?` (`Nie` $\rightarrow$ kolejna iteracja tej samej fazy; `Tak` $\rightarrow$ `Ostatnia faza?` $\rightarrow$ `Nie`: następna faza / `Tak`: `Koniec`).
* **Wymiar statyczny — 9 dyscyplin (wykres „wielorybów”) i szczyty ich nakładu:**
  * *6 dyscyplin inżynierskich:* (1) **Business Modeling** (szczyt w *Inception*), (2) **Requirements** (szczyt na przełomie *Inception/Elaboration*), (3) **Analysis & Design** (szczyt w *Elaboration*), (4) **Implementation** (najwyższe plateau w *Construction*), (5) **Test** (fale w iteracjach, szczyt pod koniec *Construction* i kontynuacja w *Transition*), (6) **Deployment** (szczyt na przełomie końca *Construction* i *Transition*).
  * *3 dyscypliny wspomagające:* (7) **Configuration & Change Mgmt** (wysokie plateau w *Construction* i *Transition*), (8) **Project Management** (cały projekt, piki na granicach faz), (9) **Environment** (3 piki na starcie *Inception, Elaboration, Construction*).
  *(„Marketing produktu” NIE jest dyscypliną RUP!)*
* **Wymiar dynamiczny — 4 fazy, proporcje, ryzyko, cele i główne artefakty:**

| Faza (PL) | Hasło | Obniżane ryzyko | Czas / Nakład | Główne cele | Nowe główne artefakty (poza aktualizacjami) |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Inception** (*Podjęcie*) | **ZAKRES** | błędny zakres produktu (pominięcie udziałowców/funkcji) | **10% / ~5%** | ustalenie zakresu, główne scenariusze i przypadki użycia, potencjalna architektura, wstępny koszt/harmonogram, ryzyko, środowisko | Vision, Business Case, Risk List, Software Development Plan (SDP), Development Case, Narzędzia, Słownik pojęć, Modele biznesowe, Use Case Model, Prototyp/struktura UI, Repozytorium |
| **Elaboration** (*Opracowanie*) | **ARCHITEKTURA I TECHNOLOGIA** | błędny dobór architektury i technologii | **30% / 20%** | stabilizacja planów/wymagań/architektury, **zatwierdzony działający prototyp architektoniczny** (na podstawie **wybranych** przypadków użycia wskazanych przez Architekta), środowisko wytwarzania i testów | Iteration Plan, Analysis Model, Software Architecture Document (SAD), Design Model, Data Model, Implementation Model, Programming Guidelines, Prototyp architektoniczny, Test Automation Architecture, Test Cases, Test Scripts |
| **Construction** (*Budowa*) | **PRODUKCJA** | przekroczenie terminu/budżetu, niska jakość, zły zakres | **50% / 65%** | ukończenie analizy, projektu, implementacji i testów **wszystkich funkcji**; działające przetestowane wewnętrznie wersje; zrównoleglenie pracy *(faza najbardziej podobna do Scruma)* | Iteration Plan, Components, Produkt (*The System*), wstępny Deployment Plan, pierwsza wersja Training Materials *(+ rozwój modeli z Elaboration; **identyfikacja wymagań zamknięta — nowe wymagania przechodzą przez zarządzanie zmianami**)* |
| **Transition** (*Przekazanie*) | **WYDANIE** | odrzucenie produktu (niedopasowanie, niezrozumienie) | **10% / 10%** | testy zewnętrzne, wdrożenie w środowisku docelowym (konwersja/transfer danych), szkolenia, pakowanie/sprzedaż, podsumowanie; **programiści głównie poprawiają błędy**; **dostarczenie produktu do użytkownika** | Iteration Plan, Deployment Plan, Deployment Unit (*Zestaw wdrożeniowy*), Product Build (*Pakiet produktu*), Release Notes (*Informacje o wydaniu*), Installation Artifacts, Training Materials, End-User Support Material *(przygotowuje Redaktor Techniczny)*; *Model implementacyjny NIE powstaje tu na nowo — jest tylko aktualizowany* |

* **Kluczowe fakty o fazach i cyklach RUP:**
  * Różna długość faz; **w każdej fazie** są iteracje (najwięcej w *Construction*), **w każdej fazie** opracowuje się *Plan iteracji* (oprócz ogólnego *Planu Projektu* na cały projekt), **w każdej fazie** mogą powstawać przyrosty produktu (minimalny już w *Inception*, największy skok w *Construction*) i **we wszystkich fazach** bierze udział klient/użytkownik.
  * Kolejne wydania / ewolucja produktu (`Generation 2`) to **nowy pełny cykl RUP** (kolejne *Inception $\rightarrow$ Transition*).
* **Składniki RUP (metamodel):**
  * `Software Engineering Process` organizowany przez `Discipline` ($\rightarrow$ `Concepts`) i wyrażany jako `Workflow` (diagram aktywności UML) $\rightarrow$ `Workflow Details` (np. *Understand Stakeholder Needs*: główna rola `System Analyst` + `Change Control Manager` z dyscypliny CCM).
  * **Trójkąt podstawowy:** **`Role`** (kto?) $\xrightarrow{\text{performs}}$ **`Activity`** (czynność; wspierana przez *Work Guideline*, *Tool Mentor*) $\xleftrightarrow{\text{in/out}}$ **`Artifact`** (produkt pracy, za który odpowiada `Role`; wspierany przez *Artifact Guideline, Checkpoints, Template, Report*).
* **Najważniejsze role RUP:** Kierownik projektu (harmonogram, Plan iteracji, analiza zagrożeń i Lista zagrożeń), Architekt oprogramowania (wybór przypadków użycia sterujących architekturą — *Prioritize Use Cases*, SAD), Analityk biznesowy, Analityk systemowy, Specyfikujący wymagania, Projektant, Programista, Integrator, Kierownik/Analityk/Projektant testów, Tester, **Redaktor Techniczny** (materiały wspomagające użytkowników), Twórca szkoleń, Grafik, Inżynier procesu, Specjalista ds. narzędzi, Kontrolerzy jakości (*reviewers*).
* **Przepływ głównych artefaktów:** `Stakeholder Requests` $\rightarrow$ `Vision` & `SRS` (`Supplementary Spec` + `Use-Case Model`); `Vision` $\rightarrow$ `Business Case` $\rightarrow$ `Risk List` $\rightarrow$ `SDP` ($\rightarrow$ `Deployment Plan`, `SAD`); `Use-Case Model` $\rightarrow$ `Analysis Model` $\rightarrow$ `Design Model` ($\leftrightarrow$ `SAD`) $\rightarrow$ `Implementation Model` ($\leftrightarrow$ `SAD`); `SRS`, `Design Model` i `Implementation Model` zasilają `Test Plan`.

---

## 6. Skalowanie metodyk zwinnych, Lean, DevOps i era AI `[W6-Skal]`

### 6.1. Praca w rozproszeniu i wyzwania skalowania
* **Kiedy bazowy Agile napotyka wyzwania:** praca w rozproszeniu, duże projekty (setki/tysiące osób, systemy wbudowane, legacy), duże organizacje (struktura, kultura), wymagania bezpieczeństwa (**Security** — wrażliwe dane/hakerzy; **Safety** — medycyna, transport).
* **Praca w rozproszeniu** (`Stack Overflow Developer Survey 2019–2026`):
  * 2026: **Hybryda 47%**, **Zdalnie 35%**, **Stacjonarnie 18%**. Trend w pełni zdalnych: 2019 (`12%`) $\rightarrow$ 2022 (`43%`) $\rightarrow$ 2024 (`38%`) $\rightarrow$ 2025 (`32%`) $\rightarrow$ 2026 (`35%`) — „return to office” nie odwrócił trendu.
  * Rozproszenie obejmuje geografię, czas (praca asynchroniczna) i skład (coraz częściej agent AI pracujący 24/7). Powody: w 2014 głównie koszt; dziś dostęp do talentów, preferencje i elastyczność. Dla juniorów hybryda/biuro lepiej sprzyja mentoringowi.
  * *Problemy i rozwiązania:*
    * **Komunikacja** (spotkania zdalne, bariera językowa, przeciążenie kanałami) $\rightarrow$ regularne spotkania na żywo, zróżnicowane kanały, team building, równe „zdalne” zasady dla wszystkich.
    * **Kultura** (różne święta, postrzeganie pracy) $\rightarrow$ wspólny kalendarz, „ściąga” z obyczajów, regularny feedback, *working agreements*.
    * **Strefy czasowe** (praca w pojedynkę, opóźnienia, decyzje asynchroniczne w dokumentach) $\rightarrow$ wspólne godziny pracy, SM i PO w centralnej strefie czasowej, AI jako warstwa pośrednia (notatki, tłumaczenia, streszczenia).
  * *Praktyki wspierające:* zwinna kultura w całej organizacji, **rozszerzona specyfikacja User Stories** (kryteria akceptacji + proste diagramy — dziś 2 odbiorców: kolega w innej strefie i agent AI), unifikacja środowiska i narzędzi.

### 6.2. Metody skalowania Agile
* **Popularność metod skalowania** (`18th State of Agile Report`, Digital.ai 2025, wielokrotny wybór): **Model hybrydowy lub własny 74%**, **SAFe 44%** *(trend: 16. raport 2022 = 53% $\rightarrow$ 17. raport 2023 = 26% $\rightarrow$ 18. raport 2025 = 44%)*, **Zasady Lean 29%**, **Scrum@Scale / Scrum of Scrums 23%**; inne: Enterprise Scrum, Disciplined Agile. Alternatywą jest też **de-skalowanie** organizacji (większa autonomia mniejszych zespołów).
* **5 czynników sukcesu skalowania** *(VersionOne 2016)*: (1) spójne i konsekwentne podejście do procesu i praktyk, (2) jednolite narzędzia we wszystkich zespołach, (3) konsultanci/trenerzy Agile, (4) rola Właściciela Projektu (*Executive Sponsor*), (5) doradczy zespół wsparcia wdrożenia.
* **Scrum of Scrums:** dla większych zespołów (**>12 osób**). Podział na podzespoły Scrum; każdy deleguje jednego **„ambasadora”** na spotkanie międzyzespołowe (możliwa hierarchia wielopoziomowa). **4 pytania na Scrum of Scrums (M. Cohn):** (1) Co twój zespół zrobił od poprzedniego spotkania? (2) Co planujecie do kolejnego? (3) Jakie utrudnienia napotkaliście? (4) **Czy planujecie działania mające wpływ na pracę innego zespołu?**
* **Core SAFe 6.0 (*Scaled Agile Framework*):** kompleksowy system Lean + Agile + DevOps dla przedsiębiorstw.
  * **4 konfiguracje Core SAFe 6.0:** **Essential SAFe** (podstawowa, średnie organizacje), **Large Solution SAFe** (duże organizacje bez poziomu Portfolio), **Portfolio SAFe** (średnie projekty, dość niezależne zespoły), **Full SAFe** (złożone projekty, setki osób).
  * **4 filary wiedzy:** *Agile Development*, *Lean Product Development*, *DevOps*, *Myślenie systemowe*.
  * **Kluczowe pojęcia:**
    * **Agile Release Train (ART):** zespół zespołów (**50–125 osób**) wspólnie planujący i dostarczający wartość w stałym rytmie; podstawowa jednostka organizacyjna SAFe.
    * **Planning Interval (PI)** *(dawniej Program Increment)*: stały cykl (**8–12 tygodni**), startuje od **PI Planning**, kończy się *IP Iteration* i *Inspect & Adapt (I&A)*.
    * **Strumień wartości (*Value Stream*):** kroki od pomysłu do dostarczenia wartości klientowi.
    * **Backlogi (3 poziomy):** `Team Backlog`, **`ART Backlog`** *(dawniej Program Backlog)*, `Portfolio Backlog`.
    * *Potok dostarczania:* `Continuous Delivery Pipeline` (`CE` Continuous Exploration, `CI` Continuous Integration, `CD` Continuous Deployment) + `Architectural Runway` + `Release on Demand` + `System Demos`.
  * **5 kluczowych ról:** **Release Train Engineer (RTE)** (facylitator ART-a, odpowiednik SM na poziomie ART), **Team Coach** *(dawniej Scrum Master)*, **Product Manager (PM)** *(Product Management — wizja produktu na poziomie ART, zarządza **ART Backlogiem**)*, **System Architect** (spójna architektura techniczna), **Business Owner** (kluczowy interesariusz odpowiedzialny za wartość biznesową ART, ocenia wyniki).
  * **7 kompetencji Core SAFe 6.0** (klient w centrum): *Lean-Agile Leadership*, *Team & Technical Agility*, *Product Development Flow*, *Enterprise Solution Delivery*, *Lean Portfolio Management*, *Organizational Agility*, *Continuous Learning Culture*.
* **AI-Native SAFe (ogłoszony w czerwcu 2026):** równoległy model operacyjny obok Core SAFe (nie „6.1”): mniejsze zespoły wspomagane AI (`AI-Native Teams`), krótsze cykle, jawnie zaprojektowane przekazanie pracy człowiek $\leftrightarrow$ AI, nowa rola **AI Value Architect** (koszt, etyka, prawo, ryzyko), role *Product Builder(s)* i *Domain Expert*, potok **`AI Innovation Pipeline`** (`Discover -> Specify -> Build -> Validate -> Release`), na pierwszy plan trafiają *AI Governance & Ethics*, *Intent, Specifications & Context*, *Curated Data* oraz *Outcome-Driven Development* (*PI Outcome Planning*, *Sense and Respond*).

### 6.3. Lean Management, DevOps i era AI w Agile
* **Lean Management:**
  * **5 zasad (cykl):** (1) Zdefiniuj wartość $\rightarrow$ (2) Mapuj strumień wartości $\rightarrow$ (3) Zapewnij płynność $\rightarrow$ (4) Stosuj system Pull $\rightarrow$ (5) Dąż do doskonałości (Kaizen).
  * **2 filary (Toyota Way):** *Szacunek dla ludzi* oraz *Ciągłe doskonalenie*.
  * **8 form marnotrawstwa (`TIMWOODS`):** **T**ransport, **I**nventory (zapasy), **M**otion (zbędny ruch), **W**aiting (oczekiwanie/przestoje), **O**verproduction (nadprodukcja), **O**verprocessing (nadmierne przetwarzanie), **D**efects (defekty/poprawki), **S**kills (niewykorzystany talent).
* **DevOps (`Development + Operations`):** współpraca zespołów dev, ops i QA; cele: krótsze cykle, częstsze wydania, lepsza jakość; przede wszystkim zmiana kultury i automatyzacja (infrastruktura, przepływ danych, testy, współdzielona konfiguracja). Pętla nieskończoności (*Atlassian*): `Plan -> Build -> CI -> Deploy -> Operate -> Continuous Feedback`.
* **Hierarchia Continuous…** *(każdy poziom rozszerza poprzedni o automatyczny wyzwalacz)*:
  1. **Continuous Integration (CI):** `DEV => Application Test => Integration Test`.
  2. **Continuous Delivery:** CI + `=> Acceptance Test` (wdrożenie na produkcję ręczne/na żądanie).
  3. **Continuous Deployment:** Continuous Delivery + `=> Production` (pełna automatyzacja aż na produkcję).
* **Zadania DevOps: faktycznie wykonywane vs oczekiwane (oceny 4–5)** *(Dziurdz & Yaroshynskyi 2026)*:
  Analiza logów/metryk (`81,5% / 70,4%`), Przygotowanie wdrożeń (`72,2% / 74,5%`), Dokumentowanie wiedzy (`72,2% / 78,4%`), Rozwój funkcjonalności (`70,4% / 51,0%`), Kontenery (`70,4% / 81,1%`), Konfiguracja CI/CD (`66,7% / 70,4%`), Wydajność (`64,8% / 79,2%`), **Bezpieczeństwo (`64,8% / 92,3%` — największa luka oczekiwań!)**, Dzielenie się wiedzą (`63,0% / 84,3%`), Diagnozowanie problemów (`63,0% / 73,1%`), Współpraca z ops/QA/security (`61,1% / 82,4%`), Monitorowanie (`61,1% / 58,2%`), Incydenty (`59,3% / 63,6%`), Automatyzacja zadań (`59,3% / 76,0%`), Testy automatyczne (`57,4% / 51,9%`), Infrastructure as Code (`51,9% / 66,7%`), Kubernetes (`44,4% / 57,1%`).
* **AI Era w Agile (`18th State of Agile 2025`, METR 2025/2026, CircleCI 2026):**
  * *5 obszarów:* agenci kodujący (Copilot, Cursor, Claude Code), automatyzacja QA/testów, planowanie sprintów (analiza velocity/ryzyk — Jira Rovo, Claude Cowork), retrospektywy, **Agentic Agile Planning** (ludzie + agenci wspólnie adaptują plan).
  * *Adopcja vs Governance:* **84%** organizacji używa AI w dostarczaniu oprogramowania (rok wcześniej 64%), ale tylko **49%** ma zasady governance.
  * *Wyzwania:* **Eksperyment METR (2025):** doświadczeni programiści byli **19% wolniejsi** z AI przy złożonych zadaniach, choć sądzili, że są **20% szybsi**; w 2026 nie udało się powtórzyć badania z grupą kontrolną bez AI (programiści odmawiali pracy bez AI $\rightarrow$ przejście na pomiar *value uplift*). Wąskie gardło przesuwa się na **code review i walidację** („zalew PR-ów”); raport CircleCI 2026: więcej kodu $\neq$ więcej wartości (zyskują zespoły z dobrym CI/CD i testami). Paradoksalnie AI powoduje **powrót praktyk XP** (pair programming z AI, TDD, CI).

---

## 7. Dobór i adaptacja metodyki `[W7]`

### 7.1. Schemat doboru i „własne podwórka” metodyk *(Boehm & Turner 2004)*
* **4 kroki:** `Analiza projektów i firmy` $\rightarrow$ `Wybór metodyki bazowej` $\rightarrow$ `Analiza odstępstw i rozbieżności` $\rightarrow$ `Dodanie / usunięcie praktyk i technik`.

| Cecha | Metodyki lekkie / zwinne | Metodyki pełne / klasyczne (sterowane planem) |
| :--- | :--- | :--- |
| **Główne cele** | szybka wartość biznesowa, elastyczna reakcja na zmiany | **przewidywalność**, stabilność, wysoka wiarygodność, certyfikacja |
| **Rozmiar** | mniejsze zespoły i projekty (trudne skalowanie w górę) | większe zespoły i projekty (trudne przykrojenie do małych) |
| **Środowisko** | niestabilne, szybkozmienne, innowacyjne, MVP | stabilne, wolnozmienne, wielu udziałowców, systemy spadkowe, słabo podzielne wymagania |
| **Relacja z klientem** | wyznaczony klient na miejscu (**CRACK**), priorytety wydań | umowy i specyfikacje, spotkania w razie potrzeby (CRACK czasowo) |
| **Planowanie i nadzór** | plany zaszyte w opisie produktu, nadzór jakościowy | jawnie dokumentowane plany, nadzór ilościowy |
| **Komunikacja** | niejawna, rozproszona wiedza, dwukierunkowa osobista ($N(N-1)/2$ ścieżek); dokumentacja tylko niezbędna (**skalowanie w górę**) | jawna, udokumentowana wiedza, głównie jednokierunkowa; przycinanie wymaganej dokumentacji (**skalowanie w dół**) |
| **Wymagania** | nieformalne historyjki i testy z priorytetami, nieprzewidywalne zmiany; jakość jako kolejna cecha | formalne, kompletne, spójne, śladowe, weryfikowalne; cykle spiralne; lepsza specyfikacja wymagań jakościowych |
| **Wytwarzanie** | **prosty projekt (YAGNI)**, krótkie przyrosty, tania refaktoryzacja *(uwaga: wymagania typu skalowalność, wydajność, wielojęzyczność, tolerancja awarii, wielkie dane „łamią” architekturę)* | szczegółowy projekt, **Big Design Up Front (BDUF)**, dłuższe przyrosty, droga refaktoryzacja, reużycie komponentów |
| **Testowanie** | wykonywalne testy definiują wymagania | udokumentowane plany i procedury testowania |
| **Wykonawcy** | $\ge 30\%$ pełnoetatowych ekspertów poz. 2 i 3, **bez osób poz. 1B i –1** | $50\%$ poz. 3 na starcie, potem $10\%$; **do $30\%$ osób poz. 1B**, bez poz. –1 |
| **Kultura i mindset** | „zakład rzemieślniczy”, wiele stopni swobody (**skłonność do chaosu**), *agile mindset* | „linia produkcyjna”, jasne zasady i procedury (**skłonność do porządku**), *fixed mindset* |

* **Reprezentant klienta klasy CRACK:** **C**ollaborative (chętny do współpracy), **R**epresentative (reprezentatywny), **A**uthorized (uprawniony), **C**ommitted (zaangażowany), **K**nowledgeable (kompetentny).

### 7.2. 5 kryteriów Boehma–Turnera i poziomy świadomości metodycznej
* **5 osi wykresu biegunowego** *(bliżej środka = **zwinne**, dalej od środka = **klasyczne**)*:
  1. **Osoby:** `% poz. 1B` (`0 -> 10 -> 20 -> 30 -> 40`) oraz `% poz. 2 i 3` (`35 -> 30 -> 25 -> 20 -> 15`).
  2. **Dynamika** (`% zmienionych wymagań / mies.`): `50 -> 30 -> 10 -> 5 -> 1`.
  3. **Kultura** (`% skłonnych do chaosu vs porządku`): `90 -> 70 -> 50 -> 30 -> 10`.
  4. **Rozmiar** (`liczba osób`): `3 -> 10 -> 30 -> 100 -> 300`.
  5. **Krytyczność** (`straty na skutek defektów`): `wygoda -> niekluczowe fundusze -> kluczowe fundusze -> życie 1 osoby -> życie wielu osób`. *(Metodyki zwinne nie są przeznaczone do projektów krytycznych dla bezpieczeństwa/życia.)*
* **Poziomy świadomości metodycznej (Cockburn / Boehm–Turner):**
  * **3:** potrafi przedefiniować metodykę (złamać zasady) w nowej, nieznanej sytuacji.
  * **2:** potrafi przyciąć i dopasować metodykę do znanej sytuacji.
  * **1A:** potrafi wykonywać twórcze kroki metodyki (wzorce, złożona refaktoryzacja, integracja COTS).
  * **1B:** potrafi wykonywać odtwórcze kroki (kodowanie metody, prosta refaktoryzacja, standardy, testy).
  * **–1:** może mieć umiejętności techniczne, ale nie potrafi lub nie chce współpracować i stosować metodyki.

### 7.3. Czynniki sukcesu i przyczyny porażek projektów zwinnych (badania 2026)
* **Czynniki sukcesu projektów zwinnych** *(K. Fischbach 2026, skala 1–5)*:
  * **Top 10 ogółem:** (1) Zespół: silne umiejętności komunikacyjne **4,55**, (2) Zespół: doświadczenie i możliwości **4,50**, (3) Klient: wzajemne zaufanie i transparentność **4,38**, (4) Zespół: samozarządzanie i dojrzałość **4,17**, (5) Klient: silne zaangażowanie **4,14**, (6) Proces: priorytetyzacja wg wartości biznesowej **4,12**, (7) Proces: dokładna definicja zadań z DoD **4,11**, (8) Zespół: rozmowa z nietechnicznym klientem **4,11**, (9) Proces: ciągłe dostarczanie i zarządzanie zmianą **4,04**, (10) Proces: standardy inżynierskie i prostota **3,99**.
  * *Pozostałe wg kategorii:* **Klient:** elastyczny kontrakt (`3,86`), satysfakcja klienta (`3,76`), kompetencje IT klienta (`3,28`), rozumienie Agile przez klienta (`3,04`). **Zespół:** adaptowalność (`3,99`), morale (`3,96`), biegłość ról SM/Dev (`3,58`), szkolenia/chęć nauki (`3,41`), praca interaktywna (`3,32`), rozumienie wizji firmy (`3,25`), rozmiar/środowisko (`3,14`), agile mindset (`3,14`). **Proces:** jasne wytyczne (`3,94`), zrównoważone tempo (`3,86`), inżynieria wymagań i refinement (`3,76`), śledzenie postępów i ryzyko (`3,76`), adaptacja frameworka (`3,32`), właścicielstwo Kanban (`3,23`), wizualny workflow/WIP (`3,10`), ceremonie i pętle feedbacku (`2,65`). **Projekt:** dobór narzędzi/technologii (`3,96`), standardy jakości (`3,91`), szacowanie budżetu/harmonogramu (`3,87`), Kanban w utrzymaniu (`2,84`), czas na zarządzanie Kanban (`2,79`). **Organizacja:** wsparcie zarządu (`3,71`), projekty wspierające strategię (`3,33`), narodowa kultura pracy (`3,21`), kultura korporacyjna (`3,03`), płaska struktura (`3,02`), wsparcie organizacji dla Kanban (`2,97`).
* **Przyczyny porażek projektów zwinnych** *(A. Boruczkowska 2026 — SLR `n=32` [% publikacji] / ocena respondentów `n=15` [skala 1–5])*:
  * **Proces:** **Źle zdefiniowane wymagania** (`93,8%` / **`4,53`** — #1 w obu!), Nieodpowiednie zarządzanie projektem (`87,5%` / `3,73`), Zmiany zakresu (`84,4%` / **`4,20`**), Brak dokumentacji (`78,1%` / **`4,07`**), Brak priorytetyzacji zadań (`50,0%` / **`4,07`**), Nieefektywne spotkania (`25,0%` / `3,27`).
  * **Zespół:** Problem z komunikacją (`84,4%` / **`4,33`**), Brak kompetencji technicznych (`84,4%` / `3,67`), Nieskoordynowany/niestabilny zespół (`71,9%` / `2,93`), Opór wobec zmiany (`53,1%` / `3,20`), Spadek motywacji (`46,9%` / `3,40`).
  * **Klient:** Niezaangażowany klient (`78,1%` / `3,40`), **Opóźnione decyzje klienta** (`40,6%` / **`4,40`**), Brak feedbacku (`40,6%` / **`4,07`**).
  * **Organizacja:** Powierzchowne wdrożenie Agile (`75,0%` / `3,40`), Brak wsparcia kierownictwa (`62,5%` / `3,60`), Kultura niezgodna z Agile (`50,0%` / `3,27`).
  * **Techniczne:** Błędne decyzje techniczne (`78,1%` / `2,87`), Niska jakość rozwiązania (`65,6%` / `3,67`), Niewystarczające testowanie (`56,3%` / **`4,00`**).
* **Agile w projektach studenckich** *(Janik & Lamczyk 2025)*:
  * *Korzyści:* profesjonalizm i gotowość rynkowa (6 publ.), lepsza komunikacja (5), współpraca/odpowiedzialność/samoorganizacja (3), nauka ról/artefaktów Scrum (3), narzędzia DevOps/CI-CD/UX (3); z wywiadów: lepsza organizacja pracy, stałe tempo, mniejszy stres, rozwój kompetencji miękkich i radzenia sobie z kryzysami.
  * *Ograniczenia:* część osób wycofana/mniej aktywna (4 publ.), brak dostrzegania sensu ceremonii (3), większy nakład na zajęcia (3), niezgodność środowiska akademickiego z Agile (3), rozbieżne grafiki i inne przedmioty/praca (3), wiele narzędzi w krótkim czasie (3), krótkie semestry (3), brak pełnych procesów np. Design Sprint (3), brak wcześniejszej edukacji Agile.

### 7.4. Adaptacja metodyki i przykłady adaptacji Scruma
* **Zasada adaptacji:** metodyka „za mała” $\rightarrow$ **rozszerzyć** (dodać praktyki/techniki); „za duża” $\rightarrow$ **przyciąć** (usunąć zbędne). **Uwaga na destrukcyjne adaptacje niszczące fundamenty metodyki!**
* **16 adaptacji Scruma w firmach IT** *(K. Grodzicki 2015 — Element Scruma | naruszane/dotknięte filary)*:
  * *Role:* Pośredniczący PO (Przejrzystość), Lokalny SM (Inspekcja, Adaptacja), Właściciel historyjki (Przejrzystość), Zewnętrzny deweloper (Adaptacja), Zarządzanie PB przez Zespół Deweloperski (Przejrzystość, Inspekcja, Adaptacja).
  * *Zdarzenia:* Planowanie 2 kolejnych Sprintów (Przejrzystość, Inspekcja), Wydłużanie Sprintów (Inspekcja), Podział planowania Sprintu (Inspekcja, Adaptacja).
  * *Artefakty:* Historyjka dewelopera (Przejrzystość), Backlog Sprintu jako diagram Gantta (Przejrzystość), Elementy PB jako część Przyrostu (Przejrzystość), Czas pracy jako kryterium akceptacyjne (Inspekcja), Testy akceptacyjne jako część Przyrostu (Inspekcja), Elementy PB spoza prognozowanego Przyrostu w SB (Przejrzystość).
  * *Inne (nie dotyczy filarów):* Minimalna pojemność na podnoszenie jakości produktu, Zespół Scrumowy Scrum Masterów.
* **Przykłady doboru metodyki (`[W1, W7]`):**
  * *Szkoła nauki jazdy (sukces Scruma, 3 os., 9 sprintów 2–3 tyg.):* profil wyraźnie zwinny (Osoby `0/35`, Dynamika `20%`, Kultura `~67%` chaosu, Rozmiar `3`, Krytyczność `niekluczowe fundusze`).
  * *RiskGuide 3.0 (porażka wyboru Scruma, 3 os., 2 mies. opóźnienia):* profil mieszany z wyraźną przewagą klasycznego (Osoby `10/30`, Dynamika `5%` — stabilne wymagania, Kultura `~35%` chaosu / przewaga porządku, Rozmiar `3`, Krytyczność między niekluczowymi a kluczowymi funduszami, brak zdefiniowanego podejścia do testów). **Wnioski:** przy stabilnych wymaganiach potrzebna szczegółowa specyfikacja na starcie; wspólna infrastruktura (nie osobne repo!) to podstawa; zasada prostego projektu i YAGNI wymaga dobrej znajomości technologii; lepsze są krótsze iteracje.

---

## 8. Programista w erze AI (wykład gościnny — Framna) `[AI-Framna]`

* **Ewolucja pracy z AI:** rosnąca abstrakcja (Assembler $\rightarrow$ języki $\rightarrow$ SDK/frameworki $\rightarrow$ Agent AI). 3 etapy narzędzi AI: **2021** inteligentne autouzupełnianie (*GitHub Copilot*) $\rightarrow$ **2023** czat (*ChatGPT*, kopiowanie fragmentów) $\rightarrow$ **2025** autonomiczni agenci (*Claude Code, Cursor, Codex* — programista zleca, weryfikuje i akceptuje).
* **3 poziomy dojrzałości korzystania z AI:** (1) „Pytam czata”, (2) „Zlecam zadanie agentowi” (dostęp do narzędzi i repo, sam sprawdza wynik), (3) „Prowadzę zespół agentów” (wiele równoległych sesji).
* **Context engineering i Harness:**
  * **Context engineering:** to, co agent wie, zanim zacznie (wąskie gardło przeniosło się z pisania kodu na dostarczanie kontekstu).
  * **Harness:** otoczenie modelu złożone z 4 elementów: **Kontekst** (instrukcje, specyfikacja, konwencje, przykłady), **Narzędzia** (repo, terminal, przeglądarka, Jira), **Pętla pracy** (`zaplanuj -> wykonaj -> sprawdź -> popraw`), **Ograniczenia** (uprawnienia, testy, review człowieka).
  * *Pliki kontekstowe wersjonowane w repozytorium:* **`GLOSSARY`** (słownik domeny), **`GLOSSARY map`** (mapa pojęć na moduły/pliki/tabele w kodzie), **`ADR-y`** (*Architecture Decision Records* — uzasadnienia decyzji, by agent ich nie „naprawiał”).
* **Orkiestracja agentów:** programista jak tech lead dzieli pracę na 3 wyspecjalizowane role: **Agent planujący** (mocny model), **Agent implementujący** (szybszy/tańszy model), **Agent sprawdzający** (osobny kontekst, tylko odczyt — testy i review) $\rightarrow$ końcowa weryfikacja i odpowiedzialność człowieka. Zasady: **autonomia proporcjonalna do ryzyka**; osobna konfiguracja, uprawnienia i limity budżetu/czasu per agent.
* **Zmiany w zespołach i cyklu życia projektu:** role się zlewają (programista robi część pracy analityka/testera, PM/designer budują prototypy), zespoły są mniejsze, **code review staje się wąskim gardłem**. Za merge i produkcję zawsze odpowiada człowiek (*klient ma umowę z firmą, nie z modelem*).
  * *Działa vs Zawodzi:* **Analiza** (szybkie User Stories i klikalne prototypy vs brak wiedzy o niewypowiedzianych potrzebach i polityce klienta); **Projektowanie** (warianty i dokumentacja vs *over-engineering* i brak odpowiedzialności); **Kodowanie** (od DB po UI, refaktoryzacja vs zgadywanie przy niejasnych wymaganiach i brak znajomości kontekstu spoza repo); **Testowanie** (TDD znów się opłaca, testy jako kontrakt dla agenta vs ten sam agent piszący testy potwierdza własne błędy — zielone testy nic nie sprawdzają, pomijają security/wydajność); **Legacy** (odtwarzanie specyfikacji z kodu, migracje vs brak wiedzy domenowej spoza kodu).
* **Antywzorzec *Meat proxy*** *(N. Gruhn 2026 / Thoughtworks Tech Radar)*: człowiek kopiujący odpowiedzi między agentem a zespołem/klientem bez czytania i własnego osądu (nie umie wyjaśnić zmiany bez czata ani ocenić skutków awarii).
* **Macierz 2×2 — Gdzie AI zawodzi:**
  * *Wiadomo co + łatwo sprawdzić* $\rightarrow$ **Tu AI błyszczy** (nowe funkcje, refaktoryzacje, bugfixy weryfikowane testami).
  * *Wiadomo co + trudno sprawdzić* $\rightarrow$ **Wygląda dobrze** (bezpieczeństwo, wydajność, współbieżność — błędy wychodzą na produkcji).
  * *Nie wiadomo co + łatwo sprawdzić* $\rightarrow$ **Działa, ale nie to** (agent zgaduje intencję, testy zielone, ale klient chciał czegoś innego).
  * *Nie wiadomo co + trudno sprawdzić* $\rightarrow$ **Tu się wykładamy** (niespisane reguły domenowe w głowach ludzi).
* **Demo vs Produkcja:** pierwsze **70%** (demo: *happy path*, 1 użytkownik, dane testowe) powstaje w wieczór; ostatnie **30%** (produkcja: role/uprawnienia, współbieżność, błędne dane, awarie integracji, skala, bezpieczeństwo) decyduje o wartości inżyniera.
* **Rynek, Paradoks Jevonsa i kompetencje:**
  * **Paradoks Jevonsa:** gdy tworzenie oprogramowania tanieje, rośnie popyt na projekty wcześniej nieopłacalne i *Cyfryzację 2.0* (przepisywanie legacy), ale **więcej oprogramowania $\neq$ więcej programistów ani wyższe pensje**; wyzwaniem staje się decyzja *co zbudować* (odrzucanie zbędnych funkcji).
  * **Juniorzy:** zatrudnienie programistów w wieku 22–25 lat w USA spadło o ok. **–20%** (koniec 2022 – połowa 2025, *Stanford Digital Economy Lab / ADP 2025*).
  * **Niezbędne dziś:** fundamenty (struktury danych, sieci, bazy, współbieżność, bezpieczeństwo), czytanie cudzego kodu i debugowanie, *system design*, komunikacja z klientem, samodzielność, osąd (umieć powiedzieć „tego nie budujmy”) i umiejętność wyjaśnienia rozwiązania bez agenta.

---

# CZĘŚĆ II: ZWERYFIKOWANA BAZA PYTAŃ EGZAMINACYJNYCH (ANKI)

> Zdekodowano wszystkie **122 karty** z `Semestr V__Aplikacje__RPI.apkg` (po scaleniu 1 duplikatu identycznego i 8 par bliźniaczych: **113 unikalnych pozycji**). Oznaczenie **`[OK]`** wskazuje poprawną odpowiedź; pytania z negacją lub istotnymi dystraktorami zachowują skrócone opcje w jednej linii.

### 1. Podstawy, Agile Manifesto i Agile Mindset
1. Filozoficzną podstawą podejścia zwinnego jest $\rightarrow$ **`empiryzm`** *(nie: pragmatyzm, merkantylizm, oportunizm)* `[Q048]`
2. Zgodnie z Manifestem Zwinnego Tworzenia Oprogramowania przedkładamy: **`[OK]` Ludzi i interakcje ponad procesy i narzędzia**, **`[OK]` Działające oprogramowanie ponad obszerną dokumentację**, **`[OK]` Współpracę z klientem ponad formalne ustalenia**, **`[OK]` Reagowanie na zmiany ponad podążanie za planem** `[Q122]`
3. Zgodnie z Manifestem bardziej cenione jest reagowanie na zmiany ponad $\rightarrow$ **`podążanie za planem`** `[Q064]`
4. Postulatem ruchu zwinnego (*agile movement*) jest $\rightarrow$ **`ludzie ponad procesy i narzędzia`** *(nie: ścisłe trzymanie planów, niezmienne wymagania, nieprzydatność modeli)* `[Q073]`
5. W zasadach kryjących się za Manifestem Zwinnego Wytwarzania Oprogramowania **nie ujęto wprost**: **`[OK]` niezawodności produktu** | równomiernego tempa | samoorganizującego się zespołu | rozmowy twarzą w twarz `[Q005]`
6. Podejście zwinne wymaga: **`[OK]` zwinnego sposobu myślenia** | silnego przywództwa | certyfikatów kompetencji | chaosu `[Q024]`
7. Elementem *Agile mindset* **nie jest**: **`[OK]` sprawiedliwość i rozliczanie winnych** | wzajemne słuchanie się i pomoc | podejmowanie nowych wyzwań | wyciąganie wniosków z porażek `[Q062]`
8. Korzyścią ze stosowania metodyk zwinnych jest: **`[OK]` obniżenie kosztów wytwarzania produktu** | zwiększenie niezawodności produktu | obniżenie kosztów utrzymania produktu | zwiększenie wydajności produktu `[Q118]`
9. Dokumentacja inna niż kod w podejściu zwinnym jest: **`[OK]` tworzona w razie potrzeby** | niezalecana | wymagana | ignorowana `[Q039]`
10. Szczegółowa dokumentacja produktu w metodykach zwinnych znajduje się głównie w: **`[OK]` kodzie produktu** | mailach | modelach | backlogu sprintu | dedykowanym katalogu na dokumentację `[Q113]`

### 2. Infrastruktura projektu i modele wydań
11. W ramach infrastruktury komunikacyjnej należy ustalić: **`[OK]` rodzaje i zasady spotkań** | narzędzia | role w zespole | dostęp do repozytorium `[Q028]`
12. Do całego repozytorium projektu dostęp powinien mieć: **`[OK]` różne osoby zależnie od metodyki** | zawsze każdy członek zespołu | tylko kierownik projektu | koniecznie klient `[Q026]`
13. Podejście zwinne od podejścia kaskadowego odróżnia *(w kontekście częstotliwości wydań względem przyrostów)*: **`[OK]` szybkość wydania** | technologie | istotność jakości | wydajność pracy `[Q037]`
14. Wydania oprogramowania do użytkowników następują najczęściej w podejściu: **`[OK]` ciągłej integracji i wdrażania** | zwinnym | zarządczym | kaskadowym `[Q027]`

### 3. Scrum — podstawy, filary, role
15. Scrum jest: **`[OK]` frameworkiem dostarczania złożonych produktów** | filozofią Agile | zbiorem dobrych praktyk | metodą zwinnego zarządzania projektami `[Q029]`
16. Nazwa Scrum pochodzi od $\rightarrow$ **`młyna w rugby`** `[Q051]`
17. Elementem Scruma **nie są**: **`[OK]` narzędzia** | zdarzenia | filary | artefakty `[Q010]`
18. Przejrzystość jako filar Scruma oznacza, że $\rightarrow$ **`wszyscy rozumieją projekt tak samo`** *(nie: kontrola SM/interesariuszy, inspekcje)* `[Q009]`
19. Dostęp całego Zespołu Scrum do backlogów, repozytorium, dokumentów i kodu zaleca filar $\rightarrow$ **`przejrzystość`** `[Q017]`
20. Inspekcja jako filar Scruma wymaga: **`[OK]` okresowych przeglądów produktu i procesu** | formalnego odbioru produktu | zatrudnienia audytorów | retrospektyw sprintów `[Q014]`
21. Członkiem Zespołu Scrum **nie jest**: **`[OK]` Interesariusz** | Właściciel Produktu | Scrum Master | Deweloper `[Q001]`
22. Rola Scrum Mastera w Scrumie jest określana jako $\rightarrow$ **`przywódca służebny`** *(nie: kierownik produktu/projektu, lider zespołu)* `[Q034]`
23. Właściciel Produktu w Scrumie odpowiada za: **`[OK]` wartość biznesową dla klienta** | testowanie | przydzielanie zadań | wydajność pracy `[Q035]`
24. Zadania członkom zespołu Scrum przydziela $\rightarrow$ **`członek zespołu sam sobie`** *(nie: kierownik projektu, SM, PO)* `[Q098]`

### 4. Scrum — wymagania, backlogi, priorytety, szacowanie, pojemność i prędkość
25. Angielski odpowiednik pojęcia „scenariusz” w zwinnym specyfikowaniu wymagań to: **`[OK]` scenario** | epic | user story | use case `[Q065]`
26. Scenariusz (w metodyce Scrum): **`[OK]` opis użytkowania systemu od problemu do rozwiązania / opisuje pracę z systemem z punktu widzenia użytkownika** *(nie: przypadek użycia, user story, pojedyncza funkcja, wiele drobnych scenariuszy)* `[Q075/Q104]`
27. Funkcjonalność produktu w metodyce Scrum **nie jest** specyfikowana przez: **`[OK]` story points** | scenariusze | user stories | cechy (*features*) `[Q121]`
28. Za prowadzenie Rejestru Produktu (*Product Backlog*) odpowiada $\rightarrow$ **`Właściciel Produktu`** *(nie: SM, Deweloperzy, Zespół Scrum)* `[Q069]`
29. *Product backlog* w Scrum zawiera: **`[OK]` funkcje i cechy całego produktu** | zadania zespołu Scrum | harmonogram pracy w sprincie | funkcje części produktu `[Q087]`
30. W *Product Backlog* jednostka produktu **nie może** reprezentować: **`[OK]` zadania** | błędu | testu | historyjki | wymagania `[Q109]`
31. Backlog produktu na końcu projektu w Scrumie: **`[OK]` zawiera niewykonane funkcje** | przechodzi do następnego projektu | jest usuwany | jest pusty `[Q007]`
32. Priorytety w backlogu produktu / Scrumie określa i zarządza nimi $\rightarrow$ **`Właściciel Produktu`** `[Q031/Q102]`
33. Priorytety funkcji produktu w Scrum oznaczają: **`[OK]` wartość biznesową** | trudność w implementacji | kolejność implementacji | numer sprintu `[Q095]`
34. Priorytety jednostek produktu w *product backlog* służą do: **`[OK]` sterowania kolejnością wytwarzania jednostek produktu** | określenia złożoności | szacowania liczby sprintów | podziału zadań `[Q111]`
35. Który poziom priorytetu w Scrumie jest **nieprawdziwy**: **`[OK]` całościowy** | dodatkowy | przydatny | kluczowy `[Q107]`
36. *Story Points* w metodyce Scrum to $\rightarrow$ **`miara złożoności / trudności funkcji (jednostki) produktu`** *(skala M. Cohna — nie: Mohra/Seigela, nie czasochłonność/rozmiar kodu, nie występują w RUP)* `[Q096/Q108]`
37. W *product backlog* w Scrum funkcje produktu szacowane są w $\rightarrow$ **`story points`** *(nie: godzinach, dniach, osobomiesiącach)* `[Q076]`
38. Wpis (zadanie) w *sprint backlog* jest oszacowany w $\rightarrow$ **`godzinach`** *(nie: story points, dniach, tygodniach)* `[Q110]`
39. Backlog sprintu modyfikowany jest podczas: **`[OK]` całego Sprintu** | tylko Planowania Sprintu | Retrospektywy | Przeglądu Sprintu `[Q045]`
40. Pojemność zespołu (*team capacity*) w Scrumie określa $\rightarrow$ **`łączną dostępną liczbę godzin zespołu w sprincie`** *(nie: liczbę zadań, osób, SP)* `[Q042/Q071]`
41. Prędkość zespołu (*velocity*) w Scrumie wylicza się jako $\rightarrow$ **`liczbę story points na sprint`** *(uwaga `[W3]` s. 29–30: na wykładzie stosowana także w ujęciu znormalizowanym godzinowo `SP / godzinę`)* `[Q011]`
42. Prędkość zespołu w Scrumie służy do: **`[OK]` nadzorowania i szacowania projektu** | rywalizacji zespołów | rozliczania pracy | kontroli wydajności `[Q061]`
43. Wykres wypalania (*burndown chart*) w Scrumie pokazuje $\rightarrow$ **`ilość pozostałej pracy do wykonania`** *(nie: liczbę wykonanych zadań, pojemność, motywację)* `[Q013]`

### 5. Scrum — sprint i wydarzenia
44. Scrum zaleca, aby wszystkie sprinty $\rightarrow$ **`miały równą długość`** *(nie: kończyły się w piątek, trwały dokładnie 4 tyg.)* `[Q016]`
45. Sprinty w Scrum powinny być tej samej długości, ponieważ $\rightarrow$ **`powinno się utrzymywać równe tempo pracy`** `[Q056]`
46. W każdym sprincie w Scrumie powstaje: **`[OK]` przyrost produktu** | Zespół Scrum | infrastruktura projektu | wydanie `[Q025]`
47. Przyrost produktu jest wydawany do użytkowania $\rightarrow$ **`gdy tak zdecyduje Właściciel Produktu`** *(nie: automatycznie po każdym sprincie ani na końcu projektu)* `[Q053]`
48. Sprint w Scrumie kończy się, gdy $\rightarrow$ **`upłynie czas przewidziany na sprint` (*timebox*)** *(nie: wykonano wszystkie zadania z backlogu, demo gotowe, decyzja SM; uwaga: na slajdzie `[W4]` s. 31 jest skrótowy dopisek o przerwaniu po wyczerpaniu zadań SB)* `[Q022/Q090]`
49. Element backlogu produktu nieukończony w danym sprincie: **`[OK]` wraca do backlogu produktu** | powoduje wydłużenie sprintu | przechodzi automatycznie do następnego sprintu `[Q038]`
50. Zadania nieimplementowane w danym sprincie Scrum: **`[OK]` wracają do backlogu produktu** *(ściślej wg `[W4]` s. 16: wracają wraz z nieukończonym elementem PB, por. `[Q109]`)* | przechodzą automatycznie do następnego sprintu | wypadają z zakresu | przechodzą do ostatniego sprintu `[Q099]`
51. Dla sprintu długości 4 tygodnie spotkanie planowania sprintu powinno trwać: **`[OK]` maksymalnie 8 h** | dokładnie 8 h | co najmniej 4 h | dokładnie 4 h `[Q050]`
52. Deweloperzy uzgadniają zakres sprintu w Scrumie z $\rightarrow$ **`Właścicielem Produktu`** *(nie: SM, bezpośrednio z interesariuszami/klientem)* `[Q052]`
53. Codzienny Scrum organizuje: **`[OK]` Deweloperzy** *(naprawiono uszkodzoną maskę odpowiedzi w Anki)* | Scrum Master | Właściciel Produktu | Zespół Scrumowy `[Q008]`
54. Celem spotkania Codzienny Scrum jest: **`[OK]` koordynacja pracy** | prezentacja produktu | rozwiązywanie problemów | planowanie zadań `[Q018]`
55. Codzienne spotkanie Scrum powinno: **`[OK]` odbywać się na stojąco i być krótkie** | służyć rozwiązywaniu szczegółowych problemów | odbywać się zawsze na początku dnia pracy | angażować Właściciela Produktu `[Q078]`
56. Codzienny Scrum: **`[OK]` każdy sam przedstawia, co zrobił i co chce zrobić danego dnia** *(nie: „Everyday Scrum”, nie kierownik wyznacza zadania, nie zawsze rano)* `[Q103]`
57. W którym spotkaniu w metodyce Scrum **nie uczestniczy** Właściciel Produktu: **`[OK]` Codzienny Scrum** *(chyba że pracuje też jako Deweloper)* | Planowanie sprintu | Przegląd sprintu | Wydanie produktu | Retrospektywa sprintu `[Q115]`
58. Spotkanie w Scrum służące prezentacji produktu i zebraniu informacji zwrotnej od interesariuszy to $\rightarrow$ **`Przegląd Sprintu`** `[Q020/Q063]`
59. Celem Przeglądu Sprintu jest: **`[OK]` zebranie informacji zwrotnej od interesariuszy** | demonstracja produktu *(to środek, nie cel główny!)* | poprawa procesu | rozliczenie zadań z Backlogu Sprintu `[Q047]`
60. Celem i wartością Retrospektywy (analizy sprintu pod kątem procesu, technik i narzędzi) jest $\rightarrow$ **`poprawa procesu`** `[Q036/Q067]`
61. Retrospektywę w Scrumie prowadzi i facylituje *(wspiera grupę w wypracowaniu rozwiązań zamiast narzucać odpowiedzi)* $\rightarrow$ **`Scrum Master`** `[Q043]`
62. Poprawna kolejność wydarzeń na przełomie sprintów: **`[OK]` Przegląd sprintu $\rightarrow$ Retrospektywa sprintu $\rightarrow$ Planowanie następnego sprintu** `[Q088]`

### 6. Kanban i eXtreme Programming (XP)
63. Proces Kanban charakteryzuje się: **`[OK]` ciągłym wytwarzaniem** | iteracjami równej długości | podziałem na krótkie iteracje | wyróżnionymi fazami testów `[Q060]`
64. Zespół w Kanban składa się z następujących ról $\rightarrow$ **`Kanban nie wyróżnia ról`** `[Q044]`
65. eXtreme Programming słynie z nietypowej praktyki: **`[OK]` programowanie w parach** | standardy programowania | testy przed kodem | refaktoryzacja *(wszystkie są praktykami XP, ale programowanie w parach wyróżnia się jako najbardziej nietypowa)* `[Q030]`
66. Modyfikacji kodu bez zmiany jego zachowania dotyczy praktyka XP $\rightarrow$ **`refaktoryzacja`** `[Q004]`
67. Celem refaktoryzacji w XP **nie jest**: **`[OK]` rozbudowa produktu** | podniesienie jakości kodu | usunięcie „złych zapachów” | uproszczenie projektu `[Q091]`
68. Praktyka XP „Współwłasność kodu” oznacza, że $\rightarrow$ **`każdy może modyfikować cały kod / zmiany wprowadza dowolny członek zespołu`** *(nie: każdy jest autorem całego kodu, nie: nieistotny autor, nie: zgoda autora)* `[Q032/Q080]`

### 7. Rational Unified Process (RUP)
69. Metodyka RUP stosowana jest: **`[OK]` zawsze przycięta do potrzeb projektu** | tylko w całości | tylko w dużych projektach | w projektach zwinnych `[Q112]`
70. Główna różnica między metodyką RUP a Scrum to: **`[OK]` projektowanie architektury** | iteracyjność | automatyczne testowanie | standardy pisania kodu `[Q114]`
71. Dyscypliną w RUP **nie jest**: **`[OK]` marketing produktu** | wymagania | implementacja | zarządzanie projektem `[Q086]`
72. Plan iteracji w metodyce RUP jest opracowywany w fazie $\rightarrow$ **`każdej`** `[Q066]`
73. Przyrosty produktu w RUP mogą być wytwarzane: **`[OK]` w każdej fazie** | w każdej fazie poza Inception | głównie w Elaboration | tylko w Construction `[Q033]`
74. Klient lub użytkownik biorą udział w projekcie w następujących fazach RUP $\rightarrow$ **`we wszystkich fazach`** `[Q074]`
75. Celem fazy *Inception* jest: **`[OK]` określenie głównych scenariuszy i przypadków użycia** | przygotowanie planu iteracji | opracowanie architektury | przygotowanie środowiska dla iteracji `[Q084]`
76. Faza *Inception* RUP służy obniżeniu ryzyka $\rightarrow$ **`niewłaściwego zakresu systemu`** `[Q119]`
77. Opracowanie działającego prototypu architektonicznego jest celem fazy $\rightarrow$ **`Elaboration`** `[Q021]`
78. Faza *Elaboration* RUP służy obniżeniu ryzyka $\rightarrow$ **`niewydolnej architektury systemu`** `[Q120]`
79. Prace projektowe w fazie *Elaboration* RUP prowadzone są na podstawie: **`[OK]` wybranych przypadków użycia** | wszystkich przypadków użycia | przypadków testowych | modeli biznesowych `[Q097]`
80. Celem fazy *Construction* RUP jest $\rightarrow$ **`ukończenie wytwarzania wszystkich funkcji`** `[Q081]`
81. Faza metodyki RUP najbardziej podobna do procesu w metodyce Scrum to $\rightarrow$ **`Construction`** `[Q072]`
82. Nowe wymagania pojawiające się w fazie *Construction* RUP $\rightarrow$ **`przechodzą przez proces zarządzania zmianami`** *(nie: przenoszone do Transition, automatycznie akceptowane/odrzucane)* `[Q092]`
83. W metodyce RUP produkt dostarczany jest do użytkownika w fazie $\rightarrow$ **`Transition`** `[Q068]`
84. Główną pracą Programistów w fazie *Transition* RUP jest $\rightarrow$ **`poprawianie błędów`** *(nie: programowanie/projektowanie klas, testy jednostkowe)* `[Q082]`
85. Artefaktem, który **nie powstaje** *(jako nowy produkt — jest tylko aktualizowany)* w fazie *Transition* RUP jest: **`[OK]` model implementacyjny** | pakiet produktu | informacje o wydaniu | materiały instalacyjne `[Q100]`
86. Materiały wspomagające dla użytkowników w fazie *Transition* RUP przygotowuje $\rightarrow$ **`redaktor techniczny`** *(nie: kierownik wdrożenia/konfiguracji, grafik)* `[Q093]`
87. Kierownik projektu w RUP odpowiada za: **`[OK]` analizę zagrożeń i rejestr ryzyka** | model przypadków użycia | pozyskiwanie wymagań | wdrożenie produktu `[Q070]`
88. Kierownik projektu w RUP opracowuje: **`[OK]` harmonogram** | przypadki użycia | plan integracji | model procesu `[Q117]`
89. `[spoza slajdów 2026]` Rolą kierownika projektu w RUP **nie jest**: **`[OK]` zamykanie budżetu** | czuwanie nad przebiegiem procesu RUP | ocenianie wykonanej iteracji | przygotowanie planu iteracji `[Q105]`
90. `[spoza slajdów 2026]` Rolą kierownika wdrożenia (*Deployment Manager*) w RUP **nie jest**: **`[OK]` przygotowanie zestawu wdrożeniowego** *(wg IBM RUP robi to Configuration Manager)* | kierowanie zestawu wdrożeniowego do produkcji | opracowanie opisu zawartości zestawu (*Bill of Materials*) | przygotowanie planu wdrożenia `[Q106]`
91. `[spoza slajdów 2026]` Statyczną strukturę oprogramowania w RUP opisuje: **`[OK]` diagram klas** | model danych | diagram współpracy | diagram sekwencji `[Q089]`
92. `[spoza slajdów 2026]` Kolejność i sposób integracji systemu w RUP opisuje: **`[OK]` plan integracji** | model implementacyjny | projektowy diagram klas | plan iteracji `[Q077]`
93. `[spoza slajdów 2026]` Plan integracji w RUP zawiera się w: **`[OK wg Anki]` planie wytwarzania oprogramowania** | planie iteracji | planie wdrożenia | procesie wytwórczym *(UWAGA: w oficjalnym RUP Integration Build Plan jest taktycznym planem powiązanym z **Planem iteracji** i dyscypliną Implementation, a nie z SDP)* `[Q079]`
94. `[spoza slajdów 2026]` W której fazie RUP jest przygotowanie planu integracji: **`[OK wg Anki]` Construction** | Elaboration | Inception | Transition *(UWAGA: wg oficjalnego RUP powstaje już od **Elaboration** przy integracji prototypu architektonicznego, a główny ciężar przypada na Construction; dodatkowo SDP z Q079 powstaje w Inception)* `[Q116]`

### 8. Skalowanie Agile (SAFe, DevOps, Spotify, Disciplined Agile)
95. Skuteczne skalowanie podejścia zwinnego w organizacji wymaga $\rightarrow$ **`wprowadzenia zwinnego sposobu myślenia (agile mindset) na wszystkich poziomach organizacji`** `[Q003]`
96. Konfiguracje SAFe *(w Anki mowa o wersjach 4.6–5.0; na slajdach 2026 aktualne jest **Core SAFe 6.0** + równoległy **AI-Native SAFe** od VI 2026)* $\rightarrow$ **`Essential, Large Solution, Portfolio, Full`** `[Q006]`
97. Termin *Agile Release Train (ART)* w metodyce SAFe dotyczy $\rightarrow$ **`dostarczania wspólnej wartości biznesowej przez kilka współpracujących zespołów`** `[Q015]`
98. Rolą odpowiadającą za **ART Backlog** *(w pytaniu Anki dawna nazwa z SAFe 5: **Program Backlog**)* w SAFe jest: **`[OK]` Product Management / Product Manager (PM)** | Product Owner | Business Owner | Release Train Engineer `[Q012/Q058]`
99. DevOps to skrót od $\rightarrow$ **`Development + Operations`** `[Q055]`
100. Relacja między *Continuous Integration* a *Continuous Delivery*: **`[OK]` Continuous Delivery jest rozszerzeniem podejścia Continuous Integration** `[Q019]`
101. `[spoza slajdów 2026]` „Squad” w modelu Spotify *(Squad = zespół, Tribe = plemię/grupa squadów, Chapter = specjaliści jednej dziedziny w Tribe, Guild = społeczność zainteresowań w firmie)* odnosi się do $\rightarrow$ **`Zespołu`** `[Q041]`
102. `[spoza slajdów 2026 — na slajdach tylko nazwa]` *Disciplined Agile Delivery (DAD)* jest podejściem, które $\rightarrow$ **`bazuje na innych metodykach zwinnych`** *(nie: współpraca dev+ops, nie: RTE, nie: Spotify)* `[Q046]`

### 9. Dobór metodyki — zwinne vs klasyczne (sterowane planem)
103. Wybór właściwego podejścia do realizacji projektu zależy od $\rightarrow$ **`wielu różnych czynników`** *(nie tylko od preferencji zespołu, technologii lub czasu)* `[Q054]`
104. Celem metodyk pełnych (sterowanych planem) jest: **`[OK]` przewidywalność procesu** | uwolnienie potencjału twórczego zespołu | szybkie dostarczenie wartości | szybka reakcja na zmiany `[Q094]`
105. Podejście zdyscyplinowane (planistyczne) zakłada $\rightarrow$ **`znane i mało zmienne wymagania`** `[Q057]`
106. Metodyki lekkie znajdują zastosowanie, gdy wymagania: **`[OK]` szybko się zmieniają** | są mało podzielne | pochodzą od bardzo wielu udziałowców | są stabilne `[Q101]`
107. Osoby skłonne do porządku lepiej odnajdą się w metodykach $\rightarrow$ **`tradycyjnych, kaskadowych`** `[Q002]`
108. Kultura pracy w metodykach sterowanych planem charakteryzuje się $\rightarrow$ **`jasnymi zasadami i procedurami`** `[Q083]`
109. Duża liczba specjalistycznych ról o ograniczonym wkładzie w projekt charakteryzuje metodyki $\rightarrow$ **`zdyscyplinowane`** `[Q040]`
110. Podejście planistyczne, zdyscyplinowane **nie sprawdza się**, gdy: **`[OK]` zespół jest mały** | budżet jest wysoki | wymagania są dobrze określone | termin jest odległy `[Q023]`
111. Podejście zdyscyplinowane, klasyczne **nie nadaje się dobrze** do projektów: **`[OK]` innowacyjnych** | krytycznych biznesowo | dużych i drogich | wymagających ścisłego nadzoru `[Q049]`
112. Podejście zwinne (bazowe) **nie nadaje się dobrze** do projektów: **`[OK]` dużych i rozproszonych** *(stąd metody skalowania jak SAFe)* | innowacyjnych | krótkich | start-upowych `[Q059]`
113. Metodyki zwinne **nie są przeznaczone** do stosowania w projektach: **`[OK]` związanych z bezpieczeństwem** *(mission-critical / safety)* | z bezpośrednim kontaktem z użytkownikiem | w jednym miejscu | małych `[Q085]`
