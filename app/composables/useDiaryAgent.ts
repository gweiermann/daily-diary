// Mocked AI agent. `processDump` is a deterministic, keyword-based stand-in for
// a real LLM call. It is intentionally the ONLY place that "understands" a dump:
// to go real, replace the body of `processDump` with an API call that returns
// the same `AgentResult` shape (reply, questions, suggestions). Everything
// downstream (chat, inbox, accepting suggestions) stays unchanged.

import type { AgentResult, Person, Suggestion } from '~/types'
import { createId } from '~/utils/id'
import { isoDaysFromToday } from '~/utils/date'

export interface AgentContext {
  /** Known people, used to detect mentions of existing vs. new contacts. */
  people: Pick<Person, 'id' | 'name'>[]
}

function makeSuggestion(partial: Omit<Suggestion, 'id' | 'status' | 'createdAt'>): Suggestion {
  return {
    id: createId('sugg'),
    status: 'pending',
    createdAt: new Date().toISOString(),
    ...partial
  }
}

const MEETING_KEYWORDS = ['getroffen', 'treffen', 'brunch', 'mittagessen', 'kaffee', 'gegessen', 'gesehen', 'party', 'date']
const BIRTHDAY_KEYWORDS = ['geburtstag', 'geboren']
const MONEY_KEYWORDS = ['geld', 'schulde', 'zurück', 'ausgelegt', 'bezahlt', 'leihen', 'geliehen']
const EVENT_KEYWORDS = ['prüfung', 'präsentation', 'verhandlung', 'termin', 'meeting', 'exam', 'gehalt', 'umzug', 'hochzeit']

function findKnownPerson(text: string, people: AgentContext['people']) {
  const lower = text.toLowerCase()
  return people.find((p) => {
    const first = p.name.split(' ')[0]?.toLowerCase()
    return first ? lower.includes(first) : false
  })
}

/** Extracts a likely new person name following meeting verbs (very naive). */
function extractNewName(text: string, knownName?: string): string | null {
  // Look for a capitalised first name after a meeting verb.
  const match = text.match(/(?:getroffen|treffe|kennengelernt|kollege|kollegin|freund|freundin)\s+(?:einen\s+|eine\s+|den\s+|die\s+|neuen\s+|neue\s+)*([A-ZÄÖÜ][a-zäöüß]+)/)
  const name = match?.[1] ?? null
  if (name && name.toLowerCase() !== knownName?.split(' ')[0]?.toLowerCase()) return name
  return null
}

export function useDiaryAgent() {
  /**
   * Turns a raw dump into a chat reply, optional follow-up questions and a list
   * of pending suggestions. Pure function of (text, context).
   */
  function processDump(text: string, context: AgentContext, sourceDumpId?: string): AgentResult {
    const lower = text.toLowerCase()
    const suggestions: Suggestion[] = []
    const questions: string[] = []
    const replyParts: string[] = []

    const known = findKnownPerson(text, context.people)
    const newName = extractNewName(text, known?.name)

    // New person introduced -> suggest creating them and ask for details.
    if (newName) {
      suggestions.push(makeSuggestion({
        type: 'person',
        title: `Neue Person: ${newName}`,
        rationale: 'Diese Person wurde noch nicht erwähnt.',
        payload: {
          name: newName,
          relationshipType: lower.includes('kolleg') ? 'colleague' : 'acquaintance',
          summary: ''
        },
        sourceDumpId
      }))
      questions.push(`Wie würdest du deine Beziehung zu ${newName} beschreiben?`)
      questions.push(`Weißt du, wann ${newName} Geburtstag hat?`)
      replyParts.push(`Ich habe ${newName} als neue Person erkannt.`)
    }

    // Meeting detected -> meeting + summary refresh for the involved person.
    if (MEETING_KEYWORDS.some(k => lower.includes(k))) {
      const personId = known?.id
      const personName = known?.name?.split(' ')[0] ?? newName ?? undefined
      suggestions.push(makeSuggestion({
        type: 'meeting',
        title: personName ? `Begegnung mit ${personName}` : 'Begegnung festhalten',
        rationale: 'Aus deinem Eintrag abgeleitet.',
        payload: {
          personIds: personId ? [personId] : [],
          date: isoDaysFromToday(0),
          title: personName ? `Treffen mit ${personName}` : 'Treffen',
          summary: text.slice(0, 200),
          sentiment: lower.includes('schön') || lower.includes('gut') || lower.includes('toll') ? 2 : 1
        },
        personId,
        sourceDumpId
      }))
      if (personId) {
        suggestions.push(makeSuggestion({
          type: 'summary_update',
          title: `Zusammenfassung von ${personName} aktualisieren`,
          rationale: 'Neue Information aus der Begegnung.',
          payload: { id: personId, lastInteractionAt: new Date().toISOString() },
          personId,
          sourceDumpId
        }))
      }
      replyParts.push('Ich habe eine Begegnung notiert.')
    }

    // Birthday detected -> calendar entry + gift idea note.
    if (BIRTHDAY_KEYWORDS.some(k => lower.includes(k))) {
      const personId = known?.id
      const personName = known?.name?.split(' ')[0] ?? newName ?? 'die Person'
      suggestions.push(makeSuggestion({
        type: 'calendar',
        title: `Geburtstag von ${personName}`,
        rationale: 'Geburtstag im Eintrag erwähnt.',
        payload: {
          title: `Geburtstag von ${personName}`,
          date: isoDaysFromToday(14),
          kind: 'birthday',
          scope: personId ?? 'me'
        },
        personId,
        sourceDumpId
      }))
      questions.push(`An welchem Datum hat ${personName} Geburtstag?`)
      replyParts.push('Den Geburtstag merke ich vor.')
    }

    // Money/open loop -> a plain-text todo.
    if (MONEY_KEYWORDS.some(k => lower.includes(k))) {
      const personId = known?.id
      const personName = known?.name?.split(' ')[0]
      suggestions.push(makeSuggestion({
        type: 'todo',
        title: personName ? `Aufgabe: Geld mit ${personName} klären` : 'Aufgabe: Offenen Punkt klären',
        rationale: 'Es klingt nach einem offenen finanziellen Punkt.',
        payload: {
          title: personName ? `Geld mit ${personName} klären` : 'Offenen Punkt klären',
          scope: personId ?? 'me',
          priority: 'normal',
          dueDate: isoDaysFromToday(3)
        },
        personId,
        sourceDumpId
      }))
      replyParts.push('Ich schlage eine Aufgabe für den offenen Punkt vor.')
    }

    // Upcoming event/milestone -> calendar milestone + a supportive todo.
    if (EVENT_KEYWORDS.some(k => lower.includes(k))) {
      const personId = known?.id
      const personName = known?.name?.split(' ')[0]
      suggestions.push(makeSuggestion({
        type: 'calendar',
        title: personName ? `Wichtiger Termin von ${personName}` : 'Wichtiger Termin',
        rationale: 'Ein wichtiges Ereignis wurde erwähnt.',
        payload: {
          title: personName ? `Wichtiger Termin von ${personName}` : 'Wichtiger Termin',
          date: isoDaysFromToday(7),
          kind: 'milestone',
          scope: personId ?? 'me'
        },
        personId,
        sourceDumpId
      }))
      if (personId) {
        suggestions.push(makeSuggestion({
          type: 'todo',
          title: `Aufgabe: ${personName} viel Erfolg wünschen`,
          rationale: 'Eine kleine Geste stärkt die Beziehung.',
          payload: {
            title: `${personName} viel Erfolg wünschen`,
            scope: personId,
            priority: 'low',
            dueDate: isoDaysFromToday(7)
          },
          personId,
          sourceDumpId
        }))
      }
      questions.push('Soll ich dich am Tag davor daran erinnern?')
      replyParts.push('Den wichtigen Termin habe ich vorgemerkt.')
    }

    if (suggestions.length === 0) {
      replyParts.push('Danke für deinen Eintrag! Ich habe ihn gespeichert. Magst du mir mehr Details geben, z. B. wer dabei war oder was ansteht?')
    } else {
      replyParts.push('Schau dir meine Vorschläge unten an und übernimm, was passt.')
    }

    return {
      reply: replyParts.join(' '),
      questions,
      suggestions
    }
  }

  return { processDump }
}
