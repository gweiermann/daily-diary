# Vom Mock zur echten Implementierung

Die App ist so gebaut, dass die gemockte Funktionalität an **drei** klar
getrennten Stellen ersetzt werden kann. Die UI und der restliche Datenfluss
bleiben dabei unverändert.

```mermaid
flowchart LR
  subgraph Mock
    v1["useVoiceInput (Web Speech / Demo)"]
    a1["useDiaryAgent (Regeln)"]
    r1["InMemoryRepository"]
  end
  subgraph Echt
    v2["STT-Provider"]
    a2["LLM-Endpoint"]
    r2["API/DB-Repository"]
  end
  v1 -. ersetzen .-> v2
  a1 -. ersetzen .-> a2
  r1 -. ersetzen .-> r2
```

---

## 1. Spracherkennung (STT)

**Datei:** [`app/composables/useVoiceInput.ts`](../app/composables/useVoiceInput.ts)

Heute: Web Speech API mit Fallback auf ein Demo-Transkript.

So wird es echt:

1. Audio aufnehmen (z. B. `MediaRecorder`) statt/zusätzlich zur Web Speech API.
2. In `stop()` das Audio an deinen STT-Provider (Whisper, Deepgram, …) senden.
3. Den erkannten Text in `transcript` schreiben und zurückgeben.

Der Rückgabevertrag (`isRecording`, `transcript`, `start()`, `stop(): string`,
`reset()`) muss erhalten bleiben – dann funktioniert `VoiceRecorder.vue`
unverändert weiter.

---

## 2. KI-Agent

**Datei:** [`app/composables/useDiaryAgent.ts`](../app/composables/useDiaryAgent.ts)

Heute: deterministische, schlüsselwortbasierte `processDump(text, context)`.

So wird es echt:

1. `processDump` zu `async` machen (Aufrufer in
   [`useCapture.ts`](../app/composables/useCapture.ts) `await`et bereits den Fluss –
   nur `const result = processDump(...)` zu `await processDump(...)` ändern).
2. Im Body einen LLM-Aufruf machen (z. B. über eine Nitro-Server-Route unter
   `server/api/agent.post.ts`, damit der API-Key geheim bleibt).
3. Das Modell anweisen, **dasselbe** `AgentResult` zu liefern:
   ```ts
   interface AgentResult {
     reply: string
     questions: string[]
     suggestions: Suggestion[]   // type + payload wie in den Beispielen
   }
   ```
4. `context.people` (id + name) als Kontext mitschicken, damit der Agent
   bekannte Personen erkennt und neue vorschlägt.

Alles danach – Persistieren der Vorschläge, Chat-Karten, Posteingang,
Übernehmen – bleibt unverändert.

---

## 3. Speicher (Datenbank/API)

**Dateien:** [`app/repositories/`](../app/repositories/)

Heute: `InMemoryRepository` (modul-globaler Zustand, künstliche Latenz).

So wird es echt:

1. Eine neue Klasse `ApiRepository implements DiaryRepository` anlegen, die das
   Interface aus [`types.ts`](../app/repositories/types.ts) erfüllt (alle Methoden
   sind bereits `async`/`Promise`-basiert).
2. In [`repositories/index.ts`](../app/repositories/index.ts) die aktive
   Implementierung umstellen:
   ```ts
   repository = new ApiRepository()   // statt new InMemoryRepository()
   ```
3. `load()` liefert den Anfangs-Snapshot; die `create*`/`update*`-Methoden
   schreiben in die DB und geben die gespeicherte Entität zurück.

`useDiaryStore` ruft ausschließlich diese Methoden auf – kein UI-Code muss
angefasst werden.

### Optional: Persistenz ohne Backend
Für eine schnelle Zwischenstufe kann der `InMemoryRepository`-Snapshot bei jeder
Änderung in `localStorage` gespiegelt und in `load()` wieder eingelesen werden.

---

## Mehrsprachigkeit

Alle deutschen Anzeigetexte liegen in
[`app/constants/labels.ts`](../app/constants/labels.ts). Für weitere Sprachen
diese Maps austauschen oder durch eine i18n-Bibliothek (z. B.
`@nuxtjs/i18n`) ersetzen. Da Enum-Werte und Routen englisch sind, ist keine
Datenmigration nötig.

## Checkliste

- [ ] STT-Provider in `useVoiceInput` eingebunden
- [ ] `useDiaryAgent.processDump` ruft echten LLM-Endpoint auf (async)
- [ ] `ApiRepository` implementiert und in `repositories/index.ts` aktiviert
- [ ] API-Keys serverseitig (Nitro `server/api/...`), nicht im Client
- [ ] (optional) i18n statt statischer Label-Maps
