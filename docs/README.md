# AI Diary – Dokumentation

> Hinweis zur Sprache: Die **Benutzeroberfläche** ist auf Deutsch. **Alles
> Technische** (Bezeichner, Typen, Kommentare, Dateinamen, Routen, Enum-Werte)
> ist auf Englisch, damit die App später leicht übersetzt werden kann. Diese
> Dokumentation ist auf Deutsch, weil sie sich an das Produktteam richtet.

Diese App ist ein sprachgesteuertes Tagebuch und leichtgewichtiges
"Beziehungs-CRM": Du sprichst (oder tippst) ein, was passiert ist, und ein
(aktuell **gemockter**) KI-Agent verwandelt den Eintrag in strukturierte
Notizen – Personen, Begegnungen, Kalendereinträge und Aufgaben.

## Dokumente

- [architecture.md](./architecture.md) – Ordnerstruktur, Datenfluss und die drei
  austauschbaren "Mock-Nahtstellen".
- [data-model.md](./data-model.md) – Entitäten und ihre Beziehungen (ER-Diagramm).
- [agent-conversations.md](./agent-conversations.md) – Beispielgespräche mit dem
  Agenten und die daraus erzeugten Einträge.
- [mocking-and-integration.md](./mocking-and-integration.md) – Schritt-für-Schritt:
  wie man Sprache, Agent und Datenbank durch echte Implementierungen ersetzt.

## Schnellstart

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm lint
pnpm typecheck
```

## Produktidee in einem Satz

Erinnere und organisiere alles, was im eigenen Leben passiert – und was bei
Freunden und Kolleg:innen los ist –, um diese Beziehungen aktiv zu pflegen.

## Hauptbereiche der App

| Route        | Zweck |
|--------------|-------|
| `/`          | "Heute" – Briefing für heute, Wieder-melden-Hinweise, kommende Woche |
| `/people`    | Liste aller Personen |
| `/people/:id`| Personendetail: prominente Zusammenfassung + Tabs (Begegnungen/Kalender/Aufgaben) |
| `/me`        | Das eigene Leben (gleiche Bausteine, `scope = 'me'`) |
| `/calendar`  | Alle Termine und Meilensteine |
| `/todos`     | Alle Aufgaben |
| `/history`   | Verlauf aller Sprach-/Texteinträge ("Dumps") |
| `/inbox`     | Posteingang offener KI-Vorschläge |

Der zentrale Mikrofon-Button (mobil mittig in der Bottom-Bar, am Desktop in der
Sidebar) öffnet überall den Aufnahme-Dialog.
