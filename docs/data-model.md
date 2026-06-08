# Datenmodell

Alle Typen sind in [`app/types/index.ts`](../app/types/index.ts) definiert.
Enum-Werte sind **englisch** (z. B. `relationshipType: 'friend'`); die deutsche
Anzeige kommt aus [`app/constants/labels.ts`](../app/constants/labels.ts).

## ER-Diagramm

```mermaid
erDiagram
  PERSON ||--o{ PERSON_ATTRIBUTE : has
  PERSON ||--o{ PERSON_LINK : has
  PERSON ||--o{ PERSON_NOTE : has
  PERSON ||--o{ MEETING : "participates (personIds)"
  PERSON ||--o{ CALENDAR_ENTRY : "scope"
  PERSON ||--o{ TODO : "scope"
  DUMP ||--o{ SUGGESTION : "produces"
  DUMP ||--o{ MEETING : "sourceDumpId"
  DUMP ||--o{ CALENDAR_ENTRY : "sourceDumpId"
  DUMP ||--o{ TODO : "sourceDumpId"
  DUMP ||--o{ CHANGE_LOG_ENTRY : "sourceDumpId"
  SUGGESTION }o--|| PERSON : "personId (optional)"
  SUGGESTION ||--o{ CHANGE_LOG_ENTRY : "sourceSuggestionId"
  PERSON ||--o{ CHANGE_LOG_ENTRY : "scope"

  PERSON {
    string id
    string name
    string relationshipType
    string summary
    string birthday
    int closeness
    int contactIntervalDays
    string lastInteractionAt
  }
  PERSON_ATTRIBUTE {
    string id
    string label
    string value
    string date
  }
  PERSON_LINK {
    string id
    string targetPersonId
    string type
    string label
  }
  PERSON_NOTE {
    string id
    string text
    string category
    string priority
    string relatedDate
    bool active
  }
  MEETING {
    string id
    string date
    string title
    string summary
    int sentiment
  }
  CALENDAR_ENTRY {
    string id
    string title
    string date
    string kind
    string scope
  }
  TODO {
    string id
    string title
    string status
    string dueDate
    string scope
    string priority
  }
  DUMP {
    string id
    string createdAt
    string rawText
    bool processed
  }
  SUGGESTION {
    string id
    string type
    string title
    string status
  }
  CHANGE_LOG_ENTRY {
    string id
    string scope
    string entityType
    string entityId
    string action
    string title
    string reason
    string sourceDumpId
    string sourceSuggestionId
    string createdAt
  }
```

## Zentrale Konzepte

### Scope (`me` vs. Person)
`CalendarEntry` und `Todo` haben ein `scope`-Feld. Es ist entweder der String
`'me'` (eigenes Leben) oder eine `personId`. Dadurch teilen sich das eigene
Profil (`/me`) und Personendetails dieselben Bausteine.

### Person als generischer Container
Eine `Person` ist bewusst flexibel:

- **`attributes`** – generischer Fakten-Container (`label`/`value` + optionales
  `date`). Beispiel: "verheiratet" mit Datum, Beruf, Wohnort.
- **`links`** – typisierte Beziehungen zu anderen Personen
  (`partner|spouse|parent|child|sibling|...`), z. B. "Ehemann", "Kind".
- **`notes`** – generischer Container für Notizen/Ideen mit `category`,
  `priority` und optionalem `relatedDate`. Geschenkideen (`gift_idea`) tauchen
  kontextabhängig auf (wenn ein Geburtstag näher rückt) und "ruhen" danach
  wieder (Anzeige gedimmt).

### Beziehungspflege
- **`closeness`** (1–5) und **`contactIntervalDays`** steuern die
  "Wieder melden"-Hinweise. Der Agent kann ein Intervall vorschlagen; die
  Nutzer:in kann es jederzeit ändern (siehe `PersonSummary`).
- **`lastInteractionAt`** wird durch akzeptierte `summary_update`-Vorschläge
  aktualisiert.

### Stimmung
`Meeting.sentiment` (-2…2) erlaubt einen einfachen Stimmungstrend pro Person
(`usePerson().averageSentiment`).

### Vom Dump zur Struktur
Ein `Dump` (Rohtext) erzeugt `Suggestion`s. Jede `Suggestion` trägt einen
`type` und ein `payload`. Wird sie übernommen, materialisiert
`useSuggestions.acceptSuggestion()` daraus die echte Entität.

### Nachvollziehbarkeit (`ChangeLogEntry`)
Jede übernommene Änderung wird als `ChangeLogEntry` protokolliert. Der Eintrag
verweist über `entityType`/`entityId` auf die betroffene Entität, hält den Grund
(`reason`, i. d. R. die `rationale` des Vorschlags) fest und verlinkt per
`sourceDumpId` die auslösende Transkription (sowie optional die Quelle
`sourceSuggestionId`). Dadurch ist jeder Eintrag (Notiz, Begegnung, Aufgabe …)
anklickbar und bis zur Aufnahme zurückverfolgbar:

- `useSuggestions.acceptSuggestion()` schreibt den Log-Eintrag beim Übernehmen.
- `useChangeLog()` liefert den globalen Feed (`feed`), die letzten Änderungen pro
  Person (`recentForScope`) und die Herkunft einer Entität (`forEntity`); zudem
  steuert es den globalen Detail-Drawer (`ChangeDetailDrawer`).
- Seed-Daten sind in [`seed.ts`](../app/repositories/seed.ts) rückwirkend mit
  Log-Einträgen verknüpft, damit auch der Erststart nachvollziehbar ist.
