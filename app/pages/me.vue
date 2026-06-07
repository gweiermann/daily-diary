<script setup lang="ts">
import { computed } from 'vue'
import { SELF_SCOPE } from '~/types'
import { ui } from '~/constants/labels'
import { useCalendar } from '~/composables/useCalendar'
import { useTodos } from '~/composables/useTodos'
import { useMeetings } from '~/composables/useMeetings'

const { entriesForScope } = useCalendar()
const { todosForScope, toggleTodo } = useTodos()
const { recent } = useMeetings()

const calendar = entriesForScope(SELF_SCOPE)
const todos = todosForScope(SELF_SCOPE)
// Self-only meetings have no other participants.
const meetings = computed(() => recent.value.filter(m => m.personIds.length === 0))

const openTodoCount = computed(() => todos.value.filter(t => t.status === 'open').length)
const upcomingCount = computed(() => calendar.value.length)
</script>

<template>
  <PageContainer
    :title="ui.nav.me"
    subtitle="Dein eigenes Leben, Termine und Aufgaben"
  >
    <div class="flex flex-col gap-6">
      <UCard :ui="{ body: 'flex items-center gap-4' }">
        <span class="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UIcon
            name="i-lucide-user-round"
            class="size-6"
          />
        </span>
        <div class="flex-1">
          <p class="font-semibold text-highlighted">
            Hallo!
          </p>
          <p class="text-sm text-muted">
            {{ openTodoCount }} offene Aufgaben · {{ upcomingCount }} eigene Termine
          </p>
        </div>
        <RecordButton
          variant="block"
          class="hidden w-40 sm:block"
        />
      </UCard>

      <EntryTabs
        :meetings="meetings"
        :calendar="calendar"
        :todos="todos"
        @toggle-todo="toggleTodo"
      />
    </div>
  </PageContainer>
</template>
