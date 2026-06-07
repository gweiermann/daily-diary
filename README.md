# AI Diary

Ein sprachgesteuertes Tagebuch und leichtgewichtiges Beziehungs-CRM. Du sprichst
ein, was passiert ist – ein KI-Agent organisiert den Eintrag in strukturierte
Notizen: Personen, Begegnungen, Kalendereinträge und Aufgaben.

> Status: **UI mit gemockter Funktionalität.** Sprache, KI-Agent und Speicher
> sind hinter klaren Nahtstellen gekapselt und lassen sich einzeln durch echte
> Implementierungen ersetzen. Details in [`docs/`](./docs/README.md).

- UI auf **Deutsch**, alles Technische (Code, Typen, Routen, Enum-Werte) auf
  **Englisch** – vorbereitet für Übersetzung.
- Optimiert für **mobil**, gut nutzbar am **Desktop**.

## Setup

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

## Skripte

```bash
pnpm dev         # Entwicklungsserver
pnpm build       # Produktionsbuild
pnpm preview     # Build lokal ansehen
pnpm lint        # ESLint
pnpm typecheck   # vue-tsc
```

## Dokumentation

- [Überblick](./docs/README.md)
- [Architektur & Mock-Nahtstellen](./docs/architecture.md)
- [Datenmodell](./docs/data-model.md)
- [Beispielgespräche mit dem Agenten](./docs/agent-conversations.md)
- [Vom Mock zur echten Implementierung](./docs/mocking-and-integration.md)
