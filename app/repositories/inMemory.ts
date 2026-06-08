// In-memory mock implementation of DiaryRepository. State lives in module scope
// for the lifetime of the client session. The artificial latency makes the
// async swap to a real backend realistic. To persist across reloads, this could
// be backed by localStorage; to go fully real, replace with API calls.

import type {
  CalendarEntry,
  ChangeLogEntry,
  ChatMessage,
  Dump,
  Meeting,
  Person,
  Suggestion,
  Todo
} from '~/types'
import type { DiaryRepository, DiarySnapshot } from './types'
import { createSeedSnapshot } from './seed'

const LATENCY_MS = 120

function delay<T>(value: T): Promise<T> {
  return new Promise(resolve => setTimeout(() => resolve(value), LATENCY_MS))
}

export class InMemoryRepository implements DiaryRepository {
  private snapshot: DiarySnapshot = createSeedSnapshot()

  load(): Promise<DiarySnapshot> {
    // Return clones so callers cannot mutate internal state directly.
    return delay(structuredClone(this.snapshot))
  }

  createPerson(person: Person): Promise<Person> {
    this.snapshot.people.push(person)
    return delay(person)
  }

  updatePerson(id: string, patch: Partial<Person>): Promise<Person> {
    const person = this.snapshot.people.find(p => p.id === id)
    if (!person) throw new Error(`Person ${id} not found`)
    Object.assign(person, patch)
    return delay(person)
  }

  deletePerson(id: string): Promise<void> {
    this.snapshot.people = this.snapshot.people.filter(p => p.id !== id)
    return delay(undefined)
  }

  createMeeting(meeting: Meeting): Promise<Meeting> {
    this.snapshot.meetings.push(meeting)
    return delay(meeting)
  }

  createCalendarEntry(entry: CalendarEntry): Promise<CalendarEntry> {
    this.snapshot.calendar.push(entry)
    return delay(entry)
  }

  createTodo(todo: Todo): Promise<Todo> {
    this.snapshot.todos.push(todo)
    return delay(todo)
  }

  updateTodo(id: string, patch: Partial<Todo>): Promise<Todo> {
    const todo = this.snapshot.todos.find(t => t.id === id)
    if (!todo) throw new Error(`Todo ${id} not found`)
    Object.assign(todo, patch)
    return delay(todo)
  }

  createDump(dump: Dump): Promise<Dump> {
    this.snapshot.dumps.push(dump)
    return delay(dump)
  }

  updateDump(id: string, patch: Partial<Dump>): Promise<Dump> {
    const dump = this.snapshot.dumps.find(d => d.id === id)
    if (!dump) throw new Error(`Dump ${id} not found`)
    Object.assign(dump, patch)
    return delay(dump)
  }

  createSuggestion(suggestion: Suggestion): Promise<Suggestion> {
    this.snapshot.suggestions.push(suggestion)
    return delay(suggestion)
  }

  updateSuggestion(id: string, patch: Partial<Suggestion>): Promise<Suggestion> {
    const suggestion = this.snapshot.suggestions.find(s => s.id === id)
    if (!suggestion) throw new Error(`Suggestion ${id} not found`)
    Object.assign(suggestion, patch)
    return delay(suggestion)
  }

  createChangeLogEntry(entry: ChangeLogEntry): Promise<ChangeLogEntry> {
    this.snapshot.changeLog.push(entry)
    return delay(entry)
  }

  createChatMessage(message: ChatMessage): Promise<ChatMessage> {
    this.snapshot.messages.push(message)
    return delay(message)
  }
}
