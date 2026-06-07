# Beispielgespräche mit dem Agenten

Diese Beispiele zeigen, wie ein gesprochener/getippter Eintrag ("Dump") in
strukturierte Vorschläge umgewandelt wird. Die unten gezeigten JSON-Objekte
entsprechen den `Suggestion.payload`-Daten, die nach dem Übernehmen zu echten
Entitäten werden.

> Der aktuell ausgelieferte Agent ([`useDiaryAgent.ts`](../app/composables/useDiaryAgent.ts))
> ist **regelbasiert** (Schlüsselwörter). Die Beispiele 1–3 spiegeln genau das
> heutige Verhalten wider. Beispiel 4 skizziert, wie ein echter LLM-Agent
> reichhaltiger reagieren könnte (gleiches Ausgabeformat).

---

## Beispiel 1 – Treffen mit bekannter Person

**Du sagst:**

> "Hatte heute einen schönen Brunch mit Lena. Sie war richtig gut drauf."

**Agent antwortet:**

> "Ich habe eine Begegnung notiert. Schau dir meine Vorschläge unten an und
> übernimm, was passt."

**Erzeugte Vorschläge:**

```jsonc
// type: "meeting"
{
  "personIds": ["person_lena"],
  "date": "2026-06-07",
  "title": "Treffen mit Lena",
  "summary": "Hatte heute einen schönen Brunch mit Lena. Sie war richtig gut drauf.",
  "sentiment": 2            // "schön"/"gut" erkannt -> positiv
}
```
```jsonc
// type: "summary_update"  (frischt den letzten Kontakt auf)
{ "id": "person_lena", "lastInteractionAt": "2026-06-07T10:12:00.000Z" }
```

---

## Beispiel 2 – Neue Person + Geburtstag + Interesse

**Du sagst:**

> "Treffe morgen einen neuen Kollegen, Jonas aus dem Designteam. Er hat nächsten
> Monat Geburtstag und mag anscheinend Vinyl-Schallplatten."

**Agent antwortet (mit Rückfragen):**

> "Ich habe Jonas als neue Person erkannt. Ich habe eine Begegnung notiert. Den
> Geburtstag merke ich vor.
>
> Wie würdest du deine Beziehung zu Jonas beschreiben?
> Weißt du, wann Jonas Geburtstag hat?
> An welchem Datum hat Jonas Geburtstag?"

**Erzeugte Vorschläge:**

```jsonc
// type: "person"
{ "name": "Jonas", "relationshipType": "colleague", "summary": "" }
```
```jsonc
// type: "meeting"
{ "personIds": [], "date": "2026-06-07", "title": "Treffen mit Jonas",
  "summary": "Treffe morgen einen neuen Kollegen, Jonas …", "sentiment": 1 }
```
```jsonc
// type: "calendar"
{ "title": "Geburtstag von Jonas", "date": "2026-06-21",
  "kind": "birthday", "scope": "me" }
```

> Idee für den echten Agenten: aus "mag Vinyl-Schallplatten" zusätzlich eine
> `note` mit `category: "gift_idea"` ableiten (siehe Beispiel 4).

---

## Beispiel 3 – Offener Punkt (Geld) + wichtiger Termin

**Du sagst:**

> "Kurzes Mittagessen mit Max. Er hat bezahlt, ich schulde ihm noch was. Außerdem
> verhandelt er bald sein Gehalt neu."

**Agent antwortet:**

> "Ich habe eine Begegnung notiert. Ich schlage eine Aufgabe für den offenen
> Punkt vor. Den wichtigen Termin habe ich vorgemerkt.
>
> Soll ich dich am Tag davor daran erinnern?"

**Erzeugte Vorschläge:**

```jsonc
// type: "meeting"
{ "personIds": ["person_max"], "date": "2026-06-07",
  "title": "Treffen mit Max", "summary": "Kurzes Mittagessen mit Max …", "sentiment": 1 }
```
```jsonc
// type: "todo"  (reiner Text, keine Geldbeträge)
{ "title": "Geld mit Max klären", "scope": "person_max",
  "priority": "normal", "dueDate": "2026-06-10" }
```
```jsonc
// type: "calendar"
{ "title": "Wichtiger Termin von Max", "date": "2026-06-14",
  "kind": "milestone", "scope": "person_max" }
```
```jsonc
// type: "todo"  (kleine Geste stärkt die Beziehung)
{ "title": "Max viel Erfolg wünschen", "scope": "person_max",
  "priority": "low", "dueDate": "2026-06-14" }
```

---

## Beispiel 4 – Wie ein echter LLM-Agent reicher reagieren könnte

**Du sagst:**

> "War bei Lena und Tom zum Grillen. Tom hat erzählt, dass die beiden im August
> heiraten. Ich sollte mir langsam ein Geschenk überlegen, Lena liebt ja Keramik."

**Mögliche Agent-Antwort:**

> "Schön! Ich habe die Begegnung mit Lena und Tom festgehalten und vermerkt,
> dass ihr im August heiratet. Soll ich Tom als Lenas Partner verknüpfen?"

**Mögliche Vorschläge (gleiches Format):**

```jsonc
// type: "meeting"
{ "personIds": ["person_lena", "person_tom"], "date": "2026-06-07",
  "title": "Grillen bei Lena & Tom", "summary": "…", "sentiment": 2 }
```
```jsonc
// type: "attribute"  (generischer Fakten-Container)
{ "personId": "person_lena", "label": "Hochzeit", "value": "mit Tom",
  "date": "2026-08-15" }
```
```jsonc
// type: "link"  (typisierte Beziehung)
{ "personId": "person_lena", "targetPersonId": "person_tom",
  "type": "spouse", "label": "Verlobter" }
```
```jsonc
// type: "note"  (Geschenkidee – taucht nahe der Hochzeit/Geburtstag auf)
{ "personId": "person_lena", "text": "Etwas aus Keramik schenken",
  "category": "gift_idea", "priority": "high", "relatedDate": "2026-08-15" }
```
```jsonc
// type: "calendar"
{ "title": "Hochzeit von Lena & Tom", "date": "2026-08-15",
  "kind": "milestone", "scope": "person_lena" }
```

---

## Vom Vorschlag zur Entität

Akzeptierte Vorschläge werden in
[`useSuggestions.acceptSuggestion()`](../app/composables/useSuggestions.ts)
je nach `type` materialisiert:

| Suggestion-Typ    | Ergebnis |
|-------------------|----------|
| `person`          | neue `Person` |
| `meeting`         | neue `Meeting` |
| `calendar`        | neuer `CalendarEntry` |
| `todo`            | neues `Todo` |
| `summary_update`  | `Person.summary` / `lastInteractionAt` aktualisiert |
| `note`            | `PersonNote` an Person angehängt |
| `attribute`       | `PersonAttribute` an Person angehängt |
| `link`            | `PersonLink` an Person angehängt |
