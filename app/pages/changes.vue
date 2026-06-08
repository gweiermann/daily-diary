<script setup lang="ts">
import { computed } from 'vue'
import { ui } from '~/constants/labels'
import { useChangeLog } from '~/composables/useChangeLog'
import { usePeople } from '~/composables/usePeople'

const route = useRoute()
const personId = computed(() => {
  const value = route.query.person
  return typeof value === 'string' && value ? value : undefined
})

const { feed, forScope } = useChangeLog()
const { getPerson } = usePeople()

const person = computed(() => (personId.value ? getPerson(personId.value) : undefined))

const scopedChanges = forScope(computed(() => personId.value ?? ''))
const entries = computed(() => (personId.value ? scopedChanges.value : feed.value))

const subtitle = computed(() =>
  person.value
    ? `${ui.history.changesForPerson} ${person.value.name}`
    : ui.history.allChangesSubtitle
)

const backTo = computed(() => (personId.value ? `/people/${personId.value}` : '/history'))
const backLabel = computed(() => (person.value ? person.value.name : ui.nav.history))
</script>

<template>
  <PageContainer
    :title="ui.history.changesTitle"
    :subtitle="subtitle"
  >
    <template #header>
      <UButton
        :to="backTo"
        icon="i-lucide-arrow-left"
        :label="backLabel"
        color="neutral"
        variant="ghost"
        size="sm"
      />
    </template>

    <div
      v-if="entries.length"
      class="flex flex-col gap-3"
    >
      <ChangeLogItem
        v-for="entry in entries"
        :key="entry.id"
        :entry="entry"
        :show-scope="!personId"
      />
    </div>

    <EmptyState
      v-else
      icon="i-lucide-history"
      :title="ui.history.noChanges"
    />
  </PageContainer>
</template>
