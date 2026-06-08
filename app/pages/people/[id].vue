<script setup lang="ts">
import { computed } from 'vue'
import type { Person } from '~/types'
import { ui } from '~/constants/labels'
import { usePerson, usePeople } from '~/composables/usePeople'
import { useTodos } from '~/composables/useTodos'
import { useChangeLog } from '~/composables/useChangeLog'

const route = useRoute()
const personId = computed(() => String(route.params.id))

const { person, meetings, calendar, todos, linkedPeople, averageSentiment, updatePerson } = usePerson(personId)
const { getPerson } = usePeople()
const { toggleTodo } = useTodos()
const { forScope } = useChangeLog()

const HISTORY_PREVIEW = 3
const changes = forScope(personId)
const visibleChanges = computed(() => changes.value.slice(0, HISTORY_PREVIEW))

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

      <section
        v-if="changes.length"
        class="mt-6 flex flex-col gap-2"
      >
        <USeparator
          :label="ui.history.recentChanges"
          :ui="{ label: 'text-xs font-medium uppercase tracking-wide text-muted' }"
        />
        <div class="flex flex-col gap-0.5">
          <ChangeLogItem
            v-for="change in visibleChanges"
            :key="change.id"
            :entry="change"
            compact
          />
        </div>
        <UButton
          v-if="changes.length > HISTORY_PREVIEW"
          :to="`/changes?person=${personId}`"
          :label="ui.common.showMore"
          icon="i-lucide-arrow-right"
          trailing
          color="neutral"
          variant="link"
          size="xs"
          class="self-center"
        />
      </section>
    </div>

    <EmptyState
      v-else
      icon="i-lucide-user-x"
      title="Person nicht gefunden"
    />
  </PageContainer>
</template>
