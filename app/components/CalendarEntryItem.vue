<script setup lang="ts">
import { computed } from 'vue'
import type { CalendarEntry } from '~/types'
import { calendarEntryKindLabels, ui } from '~/constants/labels'
import { formatDate, formatRelativeDay } from '~/utils/date'
import { useChangeLog } from '~/composables/useChangeLog'

const props = defineProps<{
  entry: CalendarEntry
  personName?: string
}>()

const { forEntity, openForEntity } = useChangeLog()

const kindIcon: Record<CalendarEntry['kind'], string> = {
  appointment: 'i-lucide-calendar-clock',
  milestone: 'i-lucide-flag',
  birthday: 'i-lucide-cake',
  meetup: 'i-lucide-coffee',
  invitation: 'i-lucide-party-popper'
}

const traceable = computed(() => Boolean(forEntity('calendar', props.entry.id)))

function onClick() {
  if (traceable.value) openForEntity('calendar', props.entry.id)
}
</script>

<template>
  <div
    class="flex items-start gap-3 rounded-lg border border-default bg-default p-3"
    :class="traceable ? 'cursor-pointer transition hover:bg-elevated' : ''"
    :role="traceable ? 'button' : undefined"
    :title="traceable ? ui.trace.sourceHint : undefined"
    @click="onClick"
  >
    <span class="flex size-10 shrink-0 flex-col items-center justify-center rounded-lg bg-elevated text-primary">
      <UIcon
        :name="kindIcon[entry.kind]"
        class="size-5"
      />
    </span>
    <div class="min-w-0 flex-1">
      <p class="font-medium text-highlighted">
        {{ entry.title }}
      </p>
      <p
        v-if="entry.notes"
        class="text-sm text-muted"
      >
        {{ entry.notes }}
      </p>
      <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
        <UBadge
          :label="calendarEntryKindLabels[entry.kind]"
          color="neutral"
          variant="subtle"
          size="sm"
        />
        <span
          v-if="personName"
          class="inline-flex items-center gap-1"
        >
          <UIcon
            name="i-lucide-user"
            class="size-3"
          /> {{ personName }}
        </span>
      </div>
    </div>
    <div class="flex shrink-0 items-start gap-1.5">
      <div class="text-right">
        <p class="text-sm font-medium text-highlighted">
          {{ formatRelativeDay(entry.date) }}
        </p>
        <p class="text-xs text-muted">
          {{ formatDate(entry.date) }}
        </p>
      </div>
      <UIcon
        v-if="traceable"
        name="i-lucide-history"
        class="mt-0.5 size-4 text-muted"
      />
    </div>
  </div>
</template>
