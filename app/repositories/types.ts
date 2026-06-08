// The repository is the single storage seam. Composables depend only on this
// interface, never on a concrete storage mechanism. To go from mock to real,
// implement DiaryRepository against an API/DB and swap it in repositories/index.ts.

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

/** Full snapshot of all data, loaded once into the reactive store. */
export interface DiarySnapshot {
  people: Person[]
  meetings: Meeting[]
  calendar: CalendarEntry[]
  todos: Todo[]
  dumps: Dump[]
  suggestions: Suggestion[]
  changeLog: ChangeLogEntry[]
  messages: ChatMessage[]
}

export interface DiaryRepository {
  /** Load the full data snapshot (mimics an initial fetch). */
  load(): Promise<DiarySnapshot>

  createPerson(person: Person): Promise<Person>
  updatePerson(id: string, patch: Partial<Person>): Promise<Person>
  deletePerson(id: string): Promise<void>

  createMeeting(meeting: Meeting): Promise<Meeting>

  createCalendarEntry(entry: CalendarEntry): Promise<CalendarEntry>

  createTodo(todo: Todo): Promise<Todo>
  updateTodo(id: string, patch: Partial<Todo>): Promise<Todo>

  createDump(dump: Dump): Promise<Dump>
  updateDump(id: string, patch: Partial<Dump>): Promise<Dump>

  createSuggestion(suggestion: Suggestion): Promise<Suggestion>
  updateSuggestion(id: string, patch: Partial<Suggestion>): Promise<Suggestion>

  createChangeLogEntry(entry: ChangeLogEntry): Promise<ChangeLogEntry>

  createChatMessage(message: ChatMessage): Promise<ChatMessage>
}
