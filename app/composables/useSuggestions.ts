// Suggestions inbox. Accepting a suggestion materialises its payload into the
// matching entity (person/meeting/calendar/todo/...) and marks it accepted.
// This is the single bridge from agent output to real entries.

import { computed } from 'vue'
import type {
  CalendarEntry,
  ChangeAction,
  ChangeEntityType,
  ChangeLogEntry,
  Meeting,
  Person,
  PersonAttribute,
  PersonLink,
  PersonNote,
  Scope,
  Suggestion,
  Todo
} from '~/types'
import { createId } from '~/utils/id'
import { useDiaryStore } from '~/composables/useDiaryStore'

/** What `applyPayload` materialised, used to write a traceable change log entry. */
interface AppliedChange {
  entityType: ChangeEntityType
  entityId: string
  scope: Scope
  action: ChangeAction
}

export function useSuggestions() {
  const store = useDiaryStore()
  store.ensureLoaded()

  const pending = computed(() =>
    store.suggestions.value
      .filter(s => s.status === 'pending')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  )

  async function applyPayload(suggestion: Suggestion): Promise<AppliedChange | null> {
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
        return { entityType: 'person', entityId: person.id, scope: person.id, action: 'created' }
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
        return {
          entityType: 'meeting',
          entityId: meeting.id,
          scope: meeting.personIds[0] ?? 'me',
          action: 'created'
        }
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
        return { entityType: 'calendar', entityId: entry.id, scope: entry.scope, action: 'created' }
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
        return { entityType: 'todo', entityId: todo.id, scope: todo.scope, action: 'created' }
      }
      case 'summary_update': {
        const id = String(payload.id)
        const patch: Partial<Person> = {}
        if (typeof payload.summary === 'string') patch.summary = payload.summary
        if (typeof payload.lastInteractionAt === 'string') patch.lastInteractionAt = payload.lastInteractionAt
        if (Object.keys(patch).length) {
          await store.patchPerson(id, patch)
          return { entityType: 'summary', entityId: id, scope: id, action: 'updated' }
        }
        return null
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
          return { entityType: 'note', entityId: note.id, scope: id, action: 'created' }
        }
        return null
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
          return { entityType: 'attribute', entityId: attribute.id, scope: id, action: 'created' }
        }
        return null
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
          return { entityType: 'link', entityId: link.id, scope: id, action: 'created' }
        }
        return null
      }
    }

    return null
  }

  async function acceptSuggestion(suggestion: Suggestion) {
    const applied = await applyPayload(suggestion)
    await store.patchSuggestion(suggestion.id, { status: 'accepted' })

    if (applied) {
      const entry: ChangeLogEntry = {
        id: createId('change'),
        scope: applied.scope,
        entityType: applied.entityType,
        entityId: applied.entityId,
        action: applied.action,
        title: suggestion.title,
        reason: suggestion.rationale,
        sourceDumpId: suggestion.sourceDumpId,
        sourceSuggestionId: suggestion.id,
        createdAt: new Date().toISOString()
      }
      await store.addChangeLogEntry(entry)
    }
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
