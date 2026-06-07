# Architektur

## Tech-Stack

- **Nuxt 4** (SPA-Modus, `ssr: false`) – die Daten liegen aktuell im
  Client-Speicher, daher bringt SSR keinen Mehrwert und würde nur
  Hydration-Probleme mit zeitrelativen Mock-Daten erzeugen.
- **Nuxt UI 4** + **Tailwind CSS 4** für Komponenten und Styling.
- **TypeScript** durchgängig.

## Ordnerstruktur

```
app/
  types/index.ts          # Alle Domänentypen (englische Enum-Werte)
  constants/
    labels.ts             # Deutsche Anzeigetexte (i18n-Haken)
    navigation.ts         # Navigationsdefinition (Sidebar + Mobile)
  utils/                  # Reine Helfer (Datum, IDs, Text) – auto-importiert
  repositories/           # SPEICHER-NAHTSTELLE
    types.ts              # DiaryRepository-Interface + DiarySnapshot
    seed.ts               # Mock-Startdaten
    inMemory.ts           # In-Memory-Implementierung
    index.ts              # Wählt die aktive Implementierung (useRepository)
  composables/            # Reaktiver Zustand + Geschäftslogik (auto-importiert)
    useDiaryStore.ts      # Zentraler Store über dem Repository
    useVoiceInput.ts      # SPRACH-NAHTSTELLE (Web Speech API + Mock)
    useDiaryAgent.ts      # KI-NAHTSTELLE (processDump, gemockt)
    useCapture.ts         # Orchestriert Aufnahme -> Agent -> Vorschläge -> Chat
    usePeople / usePerson / useMeetings / useCalendar / useTodos /
    useDumps / useSuggestions / useBriefing
  components/             # UI-Komponenten (pathPrefix: false)
    layout/               # Sidebar, Topbar, MobileNav, RecordButton
    capture/              # CaptureDrawer, VoiceRecorder, ChatThread, SuggestionCard
    people/               # PersonCard, PersonSummary, EntryTabs
    *.vue                 # Wiederverwendbare Items (Todo/Calendar/Meeting/Briefing)
  pages/                  # Routen
docs/                     # Diese Dokumentation
```

## Datenfluss

```mermaid
flowchart TD
  mic["Mikrofon-Button (RecordButton)"] --> drawer["CaptureDrawer"]
  drawer --> voice["useVoiceInput<br/>(Web Speech API / Mock)"]
  voice --> capture["useCapture.submit(text)"]
  capture --> dump["Dump speichern (useDumps)"]
  capture --> agent["useDiaryAgent.processDump()<br/>(gemockte KI)"]
  agent --> sugg["Suggestions (status: pending)"]
  sugg --> inbox["Posteingang / Chat-Karten"]
  inbox -->|"Übernehmen"| apply["useSuggestions.acceptSuggestion()"]
  apply --> store["useDiaryStore"]
  store --> repo["DiaryRepository (InMemory)"]
  store --> views["Personen / Kalender / Aufgaben / Briefing"]
```

## Die drei Mock-Nahtstellen

Die App ist absichtlich so gebaut, dass man sie an genau **drei** Stellen
"echt" machen kann, ohne den Rest anzufassen:

1. **Sprache** – [`app/composables/useVoiceInput.ts`](../app/composables/useVoiceInput.ts)
   Nutzt die Web Speech API des Browsers, fällt sonst auf ein Demo-Transkript
   zurück. Für echtes STT hier die Provider-Anbindung einsetzen.

2. **KI-Agent** – [`app/composables/useDiaryAgent.ts`](../app/composables/useDiaryAgent.ts)
   `processDump(text, context)` ist eine deterministische, schlüsselwortbasierte
   Attrappe. Sie ist die **einzige** Stelle, die einen Eintrag "versteht".
   Für echte KI hier einen LLM-Aufruf einsetzen, der dasselbe `AgentResult`
   (reply, questions, suggestions) zurückgibt.

3. **Speicher** – [`app/repositories/`](../app/repositories/)
   `DiaryRepository` ist ein Interface; `InMemoryRepository` ist die Attrappe.
   Composables sprechen nie direkt mit dem Speicher, nur über
   `useDiaryStore`. Für eine echte DB/API eine neue Implementierung schreiben
   und in [`repositories/index.ts`](../app/repositories/index.ts) einhängen.

## Zustandsverwaltung

`useDiaryStore` hält den reaktiven Spiegel der Repository-Daten (people,
meetings, calendar, todos, dumps, suggestions) als modul-globale `ref`s und
bietet Schreib-Aktionen, die Repository **und** lokalen Zustand synchron halten.
`ensureLoaded()` ist idempotent und wird von jedem Composable beim ersten
Zugriff aufgerufen.
