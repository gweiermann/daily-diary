<script setup lang="ts">
import { computed } from 'vue'
import type { Meeting } from '~/types'
import { ui } from '~/constants/labels'
import { formatDate } from '~/utils/date'
import { useChangeLog } from '~/composables/useChangeLog'

const props = defineProps<{
  meeting: Meeting
  peopleNames?: string[]
}>()

const { forEntity, openForEntity } = useChangeLog()

const sentiment = computed(() => {
  if (props.meeting.sentiment >= 1) return { icon: 'i-lucide-smile', color: 'text-success' }
  if (props.meeting.sentiment <= -1) return { icon: 'i-lucide-frown', color: 'text-error' }
  return { icon: 'i-lucide-meh', color: 'text-muted' }
})

const traceable = computed(() => Boolean(forEntity('meeting', props.meeting.id)))

function onClick() {
  if (traceable.value) openForEntity('meeting', props.meeting.id)
}
</script>

<template>
  <div
    class="rounded-lg border border-default bg-default p-3"
    :class="traceable ? 'cursor-pointer transition hover:bg-elevated' : ''"
    :role="traceable ? 'button' : undefined"
    :title="traceable ? ui.trace.sourceHint : undefined"
    @click="onClick"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="font-medium text-highlighted">
          {{ meeting.title }}
        </p>
        <p class="text-xs text-muted">
          {{ formatDate(meeting.date) }}
          <template v-if="peopleNames?.length">
            · {{ peopleNames.join(', ') }}
          </template>
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-1.5">
        <UIcon
          :name="sentiment.icon"
          class="size-5"
          :class="sentiment.color"
        />
        <UIcon
          v-if="traceable"
          name="i-lucide-history"
          class="size-4 text-muted"
        />
      </div>
    </div>
    <p class="mt-2 text-sm text-default">
      {{ meeting.summary }}
    </p>
  </div>
</template>
