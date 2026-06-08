// Central reactive store. Holds the in-memory mirror of the repository data and
// exposes write actions that keep the repository and local state in sync.
// Components/composables read from these refs; they never touch the repository
// directly. Swapping the repository implementation (repositories/index.ts) is
// all that is needed to go from mock to real.

import { computed, ref } from 'vue'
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
import { useRepository } from '~/repositories'

const people = ref<Person[]>([])
const meetings = ref<Meeting[]>([])
const calendar = ref<CalendarEntry[]>([])
const todos = ref<Todo[]>([])
const dumps = ref<Dump[]>([])
const suggestions = ref<Suggestion[]>([])
const changeLog = ref<ChangeLogEntry[]>([])
const messages = ref<ChatMessage[]>([])

const isLoading = ref(false)
const isReady = ref(false)
let loadPromise: Promise<void> | null = null

export function useDiaryStore() {
  const repo = useRepository()

  async function load() {
    isLoading.value = true
    const snapshot = await repo.load()
    people.value = snapshot.people
    meetings.value = snapshot.meetings
    calendar.value = snapshot.calendar
    todos.value = snapshot.todos
    dumps.value = snapshot.dumps
    suggestions.value = snapshot.suggestions
    changeLog.value = snapshot.changeLog
    messages.value = snapshot.messages
    isLoading.value = false
    isReady.value = true
  }

  /** Idempotent loader: safe to call from many components. */
  function ensureLoaded(): Promise<void> {
    if (!loadPromise) loadPromise = load()
    return loadPromise
  }

  async function addPerson(person: Person) {
    const created = await repo.createPerson(person)
    people.value.push(created)
    return created
  }

  async function patchPerson(id: string, patch: Partial<Person>) {
    const updated = await repo.updatePerson(id, patch)
    const index = people.value.findIndex(p => p.id === id)
    if (index !== -1) people.value[index] = { ...people.value[index]!, ...updated }
    return updated
  }

  async function addMeeting(meeting: Meeting) {
    const created = await repo.createMeeting(meeting)
    meetings.value.push(created)
    return created
  }

  async function addCalendarEntry(entry: CalendarEntry) {
    const created = await repo.createCalendarEntry(entry)
    calendar.value.push(created)
    return created
  }

  async function addTodo(todo: Todo) {
    const created = await repo.createTodo(todo)
    todos.value.push(created)
    return created
  }

  async function patchTodo(id: string, patch: Partial<Todo>) {
    const updated = await repo.updateTodo(id, patch)
    const index = todos.value.findIndex(t => t.id === id)
    if (index !== -1) todos.value[index] = { ...todos.value[index]!, ...updated }
    return updated
  }

  async function addDump(dump: Dump) {
    const created = await repo.createDump(dump)
    dumps.value.unshift(created)
    return created
  }

  async function patchDump(id: string, patch: Partial<Dump>) {
    const updated = await repo.updateDump(id, patch)
    const index = dumps.value.findIndex(d => d.id === id)
    if (index !== -1) dumps.value[index] = { ...dumps.value[index]!, ...updated }
    return updated
  }

  async function addSuggestion(suggestion: Suggestion) {
    const created = await repo.createSuggestion(suggestion)
    suggestions.value.push(created)
    return created
  }

  async function patchSuggestion(id: string, patch: Partial<Suggestion>) {
    const updated = await repo.updateSuggestion(id, patch)
    const index = suggestions.value.findIndex(s => s.id === id)
    if (index !== -1) suggestions.value[index] = { ...suggestions.value[index]!, ...updated }
    return updated
  }

  async function addChangeLogEntry(entry: ChangeLogEntry) {
    const created = await repo.createChangeLogEntry(entry)
    changeLog.value.unshift(created)
    return created
  }

  async function addChatMessage(message: ChatMessage) {
    const created = await repo.createChatMessage(message)
    messages.value.push(created)
    return created
  }

  return {
    // state
    people,
    meetings,
    calendar,
    todos,
    dumps,
    suggestions,
    changeLog,
    messages,
    isLoading,
    isReady,
    pendingSuggestionCount: computed(
      () => suggestions.value.filter(s => s.status === 'pending').length
    ),
    // actions
    ensureLoaded,
    reload: load,
    addPerson,
    patchPerson,
    addMeeting,
    addCalendarEntry,
    addTodo,
    patchTodo,
    addDump,
    patchDump,
    addSuggestion,
    patchSuggestion,
    addChangeLogEntry,
    addChatMessage
  }
}
