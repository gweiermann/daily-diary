<script setup lang="ts">
import { computed } from 'vue'
import type { Meeting } from '~/types'
import { formatDate } from '~/utils/date'

const props = defineProps<{
  meeting: Meeting
  peopleNames?: string[]
}>()

const sentiment = computed(() => {
  if (props.meeting.sentiment >= 1) return { icon: 'i-lucide-smile', color: 'text-success' }
  if (props.meeting.sentiment <= -1) return { icon: 'i-lucide-frown', color: 'text-error' }
  return { icon: 'i-lucide-meh', color: 'text-muted' }
})
</script>

<template>
  <div class="rounded-lg border border-default bg-default p-3">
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
      <UIcon
        :name="sentiment.icon"
        class="size-5 shrink-0"
        :class="sentiment.color"
      />
    </div>
    <p class="mt-2 text-sm text-default">
      {{ meeting.summary }}
    </p>
  </div>
</template>
