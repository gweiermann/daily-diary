<script setup lang="ts">
import { computed } from 'vue'
import type { Suggestion } from '~/types'
import { suggestionTypeLabels, ui } from '~/constants/labels'

const props = defineProps<{
  suggestion: Suggestion
}>()

const emit = defineEmits<{
  accept: [suggestion: Suggestion]
  reject: [suggestion: Suggestion]
}>()

const typeIcon: Record<string, string> = {
  person: 'i-lucide-user-plus',
  meeting: 'i-lucide-handshake',
  calendar: 'i-lucide-calendar-plus',
  todo: 'i-lucide-list-plus',
  note: 'i-lucide-sticky-note',
  summary_update: 'i-lucide-refresh-cw',
  attribute: 'i-lucide-tag',
  link: 'i-lucide-link'
}

const isResolved = computed(() => props.suggestion.status !== 'pending')
</script>

<template>
  <div
    class="rounded-lg border border-default bg-default p-3"
    :class="{ 'opacity-60': isResolved }"
  >
    <div class="flex items-start gap-3">
      <span class="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-primary">
        <UIcon
          :name="typeIcon[suggestion.type] ?? 'i-lucide-sparkles'"
          class="size-4"
        />
      </span>

      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <UBadge
            :label="suggestionTypeLabels[suggestion.type]"
            color="neutral"
            variant="subtle"
            size="sm"
          />
        </div>
        <p class="mt-1 font-medium text-highlighted">
          {{ suggestion.title }}
        </p>
        <p
          v-if="suggestion.rationale"
          class="text-sm text-muted"
        >
          {{ suggestion.rationale }}
        </p>
      </div>
    </div>

    <div
      v-if="!isResolved"
      class="mt-3 flex items-center gap-2"
    >
      <UButton
        icon="i-lucide-check"
        :label="ui.suggestions.accept"
        color="primary"
        size="sm"
        @click="emit('accept', suggestion)"
      />
      <UButton
        icon="i-lucide-x"
        :label="ui.suggestions.reject"
        color="neutral"
        variant="ghost"
        size="sm"
        @click="emit('reject', suggestion)"
      />
    </div>

    <div
      v-else
      class="mt-2"
    >
      <UBadge
        :label="suggestion.status === 'accepted' ? ui.suggestions.accepted : ui.suggestions.rejected"
        :color="suggestion.status === 'accepted' ? 'success' : 'neutral'"
        variant="subtle"
        size="sm"
      />
    </div>
  </div>
</template>
