<script setup lang="ts">
import { computed } from 'vue'
import type { Person } from '~/types'
import { usePerson, usePeople } from '~/composables/usePeople'
import { useTodos } from '~/composables/useTodos'

const route = useRoute()
const personId = computed(() => String(route.params.id))

const { person, meetings, calendar, todos, linkedPeople, averageSentiment, updatePerson } = usePerson(personId)
const { getPerson } = usePeople()
const { toggleTodo } = useTodos()

function resolveName(id: string): string | undefined {
  return getPerson(id)?.name
}

function onUpdate(patch: Partial<Person>) {
  updatePerson(personId.value, patch)
}
</script>

<template>
  <PageContainer>
    <template #header>
      <UButton
        to="/people"
        icon="i-lucide-arrow-left"
        label="Personen"
        color="neutral"
        variant="ghost"
        size="sm"
      />
    </template>

    <div
      v-if="person"
      class="flex flex-col gap-6"
    >
      <PersonSummary
        :person="person"
        :linked-people="linkedPeople"
        :average-sentiment="averageSentiment"
        @update="onUpdate"
      />

      <EntryTabs
        :meetings="meetings"
        :calendar="calendar"
        :todos="todos"
        :resolve-name="resolveName"
        @toggle-todo="toggleTodo"
      />
    </div>

    <EmptyState
      v-else
      icon="i-lucide-user-x"
      title="Person nicht gefunden"
    />
  </PageContainer>
</template>
