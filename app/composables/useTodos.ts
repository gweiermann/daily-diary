// Todo access grouped by scope/status with toggle + create helpers.

import { computed } from 'vue'
import type { Priority, Scope, Todo } from '~/types'
import { createId } from '~/utils/id'
import { useDiaryStore } from '~/composables/useDiaryStore'

export function useTodos() {
  const store = useDiaryStore()
  store.ensureLoaded()

  const openTodos = computed(() => store.todos.value.filter(t => t.status === 'open'))
  const doneTodos = computed(() => store.todos.value.filter(t => t.status === 'done'))

  function todosForScope(scope: Scope) {
    return computed(() => store.todos.value.filter(t => t.scope === scope))
  }

  async function toggleTodo(todo: Todo) {
    await store.patchTodo(todo.id, { status: todo.status === 'done' ? 'open' : 'done' })
  }

  async function createTodo(input: {
    title: string
    scope: Scope
    priority?: Priority
    dueDate?: string
    notes?: string
    status?: Todo['status']
  }) {
    const todo: Todo = {
      id: createId('todo'),
      title: input.title,
      notes: input.notes,
      status: input.status ?? 'open',
      dueDate: input.dueDate,
      scope: input.scope,
      priority: input.priority ?? 'normal'
    }
    return store.addTodo(todo)
  }

  return {
    todos: store.todos,
    openTodos,
    doneTodos,
    todosForScope,
    toggleTodo,
    createTodo
  }
}
