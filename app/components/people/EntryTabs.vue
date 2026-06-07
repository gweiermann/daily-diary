<script setup lang="ts">
import { computed } from 'vue'
import type { CalendarEntry, Meeting, Todo } from '~/types'
import type { TabsItem } from '@nuxt/ui'

const props = defineProps<{
  meetings: Meeting[]
  calendar: CalendarEntry[]
  todos: Todo[]
  /** Resolves a person id to a display name (for meeting participants). */
  resolveName?: (id: string) => string | undefined
}>()

const emit = defineEmits<{
  toggleTodo: [todo: Todo]
}>()

const items = computed<TabsItem[]>(() => [
  { label: 'Begegnungen', icon: 'i-lucide-handshake', slot: 'meetings', badge: props.meetings.length || undefined },
  { label: 'Kalender', icon: 'i-lucide-calendar', slot: 'calendar', badge: props.calendar.length || undefined },
  { label: 'Aufgaben', icon: 'i-lucide-check-check', slot: 'todos', badge: props.todos.length || undefined }
])

function namesFor(meeting: Meeting): string[] {
  if (!props.resolveName) return []
  return meeting.personIds
    .map(id => props.resolveName!(id))
    .filter((n): n is string => Boolean(n))
}
</script>

<template>
  <UTabs
    :items="items"
    variant="link"
    class="w-full"
  >
    <template #meetings>
      <div class="flex flex-col gap-3 pt-4">
        <MeetingItem
          v-for="meeting in meetings"
          :key="meeting.id"
          :meeting="meeting"
          :people-names="namesFor(meeting)"
        />
        <EmptyState
          v-if="!meetings.length"
          icon="i-lucide-handshake"
          title="Keine Begegnungen"
          description="Begegnungen entstehen automatisch aus deinen Einträgen."
        />
      </div>
    </template>

    <template #calendar>
      <div class="flex flex-col gap-3 pt-4">
        <CalendarEntryItem
          v-for="entry in calendar"
          :key="entry.id"
          :entry="entry"
        />
        <EmptyState
          v-if="!calendar.length"
          icon="i-lucide-calendar"
          title="Keine Termine"
        />
      </div>
    </template>

    <template #todos>
      <div class="flex flex-col gap-3 pt-4">
        <TodoItem
          v-for="todo in todos"
          :key="todo.id"
          :todo="todo"
          @toggle="emit('toggleTodo', $event)"
        />
        <EmptyState
          v-if="!todos.length"
          icon="i-lucide-check-check"
          title="Keine Aufgaben"
        />
      </div>
    </template>
  </UTabs>
</template>
