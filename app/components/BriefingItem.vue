<script setup lang="ts">
import type { BriefingItem } from '~/types'
import { formatRelativeDay } from '~/utils/date'

defineProps<{
  item: BriefingItem
}>()

const kindMeta: Record<BriefingItem['kind'], { icon: string, color: string }> = {
  reconnect: { icon: 'i-lucide-heart-handshake', color: 'text-pink-500' },
  birthday: { icon: 'i-lucide-cake', color: 'text-primary' },
  calendar: { icon: 'i-lucide-calendar', color: 'text-blue-500' },
  todo: { icon: 'i-lucide-circle-check', color: 'text-amber-500' },
  gift_idea: { icon: 'i-lucide-gift', color: 'text-purple-500' }
}
</script>

<template>
  <component
    :is="item.personId ? resolveComponent('NuxtLink') : 'div'"
    :to="item.personId ? `/people/${item.personId}` : undefined"
    class="flex items-center gap-3 rounded-lg border border-default bg-default p-3 transition hover:bg-elevated/50"
  >
    <span
      class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-elevated"
      :class="kindMeta[item.kind].color"
    >
      <UIcon
        :name="kindMeta[item.kind].icon"
        class="size-5"
      />
    </span>
    <div class="min-w-0 flex-1">
      <p class="font-medium text-highlighted">
        {{ item.title }}
      </p>
      <p
        v-if="item.description"
        class="truncate text-sm text-muted"
      >
        {{ item.description }}
      </p>
    </div>
    <span
      v-if="item.date"
      class="shrink-0 text-xs text-muted"
    >
      {{ formatRelativeDay(item.date) }}
    </span>
  </component>
</template>
