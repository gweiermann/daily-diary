// Suggestions inbox. Accepting a suggestion materialises its payload into the
// matching entity (person/meeting/calendar/todo/...) and marks it accepted.
// This is the single bridge from agent output to real entries.

import { computed } from 'vue'
import type {
  CalendarEntry,
  Meeting,
  Person,
  PersonAttribute,
  PersonLink,
  PersonNote,
  Suggestion,
  Todo
} from '~/types'
import { createId } from '~/utils/id'
import { useDiaryStore } from '~/composables/useDiaryStore'

export function useSuggestions() {
  const store = useDiaryStore()
  store.ensureLoaded()

  const pending = computed(() =>
    store.suggestions.value
      .filter(s => s.status === 'pending')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  )

  async function applyPayload(suggestion: Suggestion) {
    const payload = suggestion.payload as Record<string, unknown>
    const now = new Date().toISOString()

    switch (suggestion.type) {
      case 'person': {
        const person: Person = {
          id: createId('person'),
          name: String(payload.name ?? 'Neue Person'),
          relationshipType: (payload.relationshipType as Person['relationshipType']) ?? 'acquaintance',
          summary: String(payload.summary ?? ''),
          birthday: payload.birthday as string | undefined,
          closeness: (payload.closeness as Person['closeness']) ?? 3,
          contactIntervalDays: (payload.contactIntervalDays as number) ?? 30,
          lastInteractionAt: now,
          attributes: [],
          links: [],
          notes: [],
          createdAt: now
        }
        await store.addPerson(person)
        break
      }
      case 'meeting': {
        const meeting: Meeting = {
          id: createId('meeting'),
          personIds: (payload.personIds as string[]) ?? [],
          date: String(payload.date ?? now.slice(0, 10)),
          title: String(payload.title ?? 'Begegnung'),
          summary: String(payload.summary ?? ''),
          sentiment: (payload.sentiment as number) ?? 0,
          sourceDumpId: suggestion.sourceDumpId
        }
        await store.addMeeting(meeting)
        break
      }
      case 'calendar': {
        const entry: CalendarEntry = {
          id: createId('cal'),
          title: String(payload.title ?? 'Termin'),
          date: String(payload.date),
          kind: (payload.kind as CalendarEntry['kind']) ?? 'appointment',
          scope: String(payload.scope ?? 'me'),
          notes: payload.notes as string | undefined,
          sourceDumpId: suggestion.sourceDumpId
        }
        await store.addCalendarEntry(entry)
        break
      }
      case 'todo': {
        const todo: Todo = {
          id: createId('todo'),
          title: String(payload.title ?? 'Aufgabe'),
          notes: payload.notes as string | undefined,
          status: 'open',
          dueDate: payload.dueDate as string | undefined,
          scope: String(payload.scope ?? 'me'),
          priority: (payload.priority as Todo['priority']) ?? 'normal',
          sourceDumpId: suggestion.sourceDumpId
        }
        await store.addTodo(todo)
        break
      }
      case 'summary_update': {
        const id = String(payload.id)
        const patch: Partial<Person> = {}
        if (typeof payload.summary === 'string') patch.summary = payload.summary
        if (typeof payload.lastInteractionAt === 'string') patch.lastInteractionAt = payload.lastInteractionAt
        if (Object.keys(patch).length) await store.patchPerson(id, patch)
        break
      }
      case 'note': {
        const id = String(payload.personId)
        const person = store.people.value.find(p => p.id === id)
        if (person) {
          const note: PersonNote = {
            id: createId('note'),
            text: String(payload.text ?? ''),
            category: (payload.category as PersonNote['category']) ?? 'general',
            priority: (payload.priority as PersonNote['priority']) ?? 'normal',
            relatedDate: payload.relatedDate as string | undefined,
            active: true,
            createdAt: now
          }
          await store.patchPerson(id, { notes: [...person.notes, note] })
        }
        break
      }
      case 'attribute': {
        const id = String(payload.personId)
        const person = store.people.value.find(p => p.id === id)
        if (person) {
          const attribute: PersonAttribute = {
            id: createId('attr'),
            label: String(payload.label ?? ''),
            value: String(payload.value ?? ''),
            date: payload.date as string | undefined
          }
          await store.patchPerson(id, { attributes: [...person.attributes, attribute] })
        }
        break
      }
      case 'link': {
        const id = String(payload.personId)
        const person = store.people.value.find(p => p.id === id)
        if (person) {
          const link: PersonLink = {
            id: createId('link'),
            targetPersonId: String(payload.targetPersonId),
            type: (payload.type as PersonLink['type']) ?? 'other',
            label: payload.label as string | undefined
          }
          await store.patchPerson(id, { links: [...person.links, link] })
        }
        break
      }
    }
  }

  async function acceptSuggestion(suggestion: Suggestion) {
    await applyPayload(suggestion)
    await store.patchSuggestion(suggestion.id, { status: 'accepted' })
  }

  async function rejectSuggestion(suggestion: Suggestion) {
    await store.patchSuggestion(suggestion.id, { status: 'rejected' })
  }

  return {
    suggestions: store.suggestions,
    pending,
    pendingCount: store.pendingSuggestionCount,
    acceptSuggestion,
    rejectSuggestion
  }
}
