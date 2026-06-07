<script setup lang="ts">
import { computed } from 'vue'
import type { TabsItem } from '@nuxt/ui'
import { ui } from '~/constants/labels'
import { useCalendar } from '~/composables/useCalendar'
import { usePeople } from '~/composables/usePeople'
import { firstName } from '~/utils/text'

const { upcoming, past } = useCalendar()
const { getPerson } = usePeople()

function personName(scope: string): string | undefined {
  if (scope === 'me') return 'Ich'
  const person = getPerson(scope)
  return person ? firstName(person.name) : undefined
}

const items = computed<TabsItem[]>(() => [
  { label: ui.common.upcoming, icon: 'i-lucide-calendar-clock', slot: 'upcoming', badge: upcoming.value.length || undefined },
  { label: 'Vergangen', icon: 'i-lucide-history', slot: 'past', badge: past.value.length || undefined }
])
</script>

<template>
  <PageContainer
    :title="ui.nav.calendar"
    subtitle="Alle Termine und Meilensteine"
  >
    <UTabs
      :items="items"
      variant="link"
    >
      <template #upcoming>
        <div class="flex flex-col gap-3 pt-4">
          <CalendarEntryItem
            v-for="entry in upcoming"
            :key="entry.id"
            :entry="entry"
            :person-name="personName(entry.scope)"
          />
          <EmptyState
            v-if="!upcoming.length"
            icon="i-lucide-calendar"
            title="Keine anstehenden Termine"
          />
        </div>
      </template>
      <template #past>
        <div class="flex flex-col gap-3 pt-4">
          <CalendarEntryItem
            v-for="entry in past"
            :key="entry.id"
            :entry="entry"
            :person-name="personName(entry.scope)"
          />
          <EmptyState
            v-if="!past.length"
            icon="i-lucide-calendar"
            title="Keine vergangenen Termine"
          />
        </div>
      </template>
    </UTabs>
  </PageContainer>
</template>
