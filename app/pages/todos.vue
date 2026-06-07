<script setup lang="ts">
import { computed } from 'vue'
import type { TabsItem } from '@nuxt/ui'
import { todoStatusLabels, ui } from '~/constants/labels'
import { useTodos } from '~/composables/useTodos'
import { usePeople } from '~/composables/usePeople'
import { firstName } from '~/utils/text'

const { openTodos, doneTodos, toggleTodo } = useTodos()
const { getPerson } = usePeople()

function personName(scope: string): string | undefined {
  if (scope === 'me') return 'Ich'
  const person = getPerson(scope)
  return person ? firstName(person.name) : undefined
}

const items = computed<TabsItem[]>(() => [
  { label: todoStatusLabels.open, icon: 'i-lucide-circle', slot: 'open', badge: openTodos.value.length || undefined },
  { label: 'Erledigt', icon: 'i-lucide-circle-check', slot: 'done', badge: doneTodos.value.length || undefined }
])
</script>

<template>
  <PageContainer
    :title="ui.nav.todos"
    subtitle="Alles, was du nicht vergessen möchtest"
  >
    <UTabs
      :items="items"
      variant="link"
    >
      <template #open>
        <div class="flex flex-col gap-3 pt-4">
          <TodoItem
            v-for="todo in openTodos"
            :key="todo.id"
            :todo="todo"
            :person-name="personName(todo.scope)"
            @toggle="toggleTodo"
          />
          <EmptyState
            v-if="!openTodos.length"
            icon="i-lucide-party-popper"
            title="Alles erledigt!"
          />
        </div>
      </template>
      <template #done>
        <div class="flex flex-col gap-3 pt-4">
          <TodoItem
            v-for="todo in doneTodos"
            :key="todo.id"
            :todo="todo"
            :person-name="personName(todo.scope)"
            @toggle="toggleTodo"
          />
          <EmptyState
            v-if="!doneTodos.length"
            icon="i-lucide-check"
            title="Noch nichts erledigt"
          />
        </div>
      </template>
    </UTabs>
  </PageContainer>
</template>
