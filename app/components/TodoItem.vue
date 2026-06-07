<script setup lang="ts">
import type { Todo } from '~/types'
import { priorityLabels } from '~/constants/labels'
import { formatRelativeDay } from '~/utils/date'

defineProps<{
  todo: Todo
  personName?: string
}>()

const emit = defineEmits<{
  toggle: [todo: Todo]
}>()

const priorityColor: Record<Todo['priority'], 'error' | 'warning' | 'neutral'> = {
  high: 'error',
  normal: 'warning',
  low: 'neutral'
}
</script>

<template>
  <div class="flex items-start gap-3 rounded-lg border border-default bg-default p-3">
    <UCheckbox
      :model-value="todo.status === 'done'"
      class="mt-0.5"
      @update:model-value="emit('toggle', todo)"
    />
    <div class="min-w-0 flex-1">
      <p
        class="font-medium"
        :class="todo.status === 'done' ? 'text-muted line-through' : 'text-highlighted'"
      >
        {{ todo.title }}
      </p>
      <p
        v-if="todo.notes"
        class="text-sm text-muted"
      >
        {{ todo.notes }}
      </p>
      <div class="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
        <span
          v-if="personName"
          class="inline-flex items-center gap-1"
        >
          <UIcon
            name="i-lucide-user"
            class="size-3"
          /> {{ personName }}
        </span>
        <span
          v-if="todo.dueDate"
          class="inline-flex items-center gap-1"
        >
          <UIcon
            name="i-lucide-calendar"
            class="size-3"
          /> {{ formatRelativeDay(todo.dueDate) }}
        </span>
      </div>
    </div>
    <UBadge
      v-if="todo.priority !== 'normal'"
      :label="priorityLabels[todo.priority]"
      :color="priorityColor[todo.priority]"
      variant="subtle"
      size="sm"
    />
  </div>
</template>
