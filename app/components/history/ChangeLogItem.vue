<script setup lang="ts">
import { computed } from 'vue'
import type { ChangeLogEntry } from '~/types'
import { SELF_SCOPE } from '~/types'
import { changeEntityTypeLabels, ui } from '~/constants/labels'
import { formatDateTime } from '~/utils/date'
import { useChangeLog } from '~/composables/useChangeLog'
import { useDiaryStore } from '~/composables/useDiaryStore'

const props = defineProps<{
  entry: ChangeLogEntry
  /** Show which person/scope the change belongs to (used on the global feed). */
  showScope?: boolean
  /** De-emphasised, smaller row used in the person-page footer. */
  compact?: boolean
}>()

const { openEntry } = useChangeLog()
const store = useDiaryStore()

const entityIcon: Record<ChangeLogEntry['entityType'], string> = {
  person: 'i-lucide-user-plus',
  meeting: 'i-lucide-handshake',
  calendar: 'i-lucide-calendar',
  todo: 'i-lucide-check-check',
  note: 'i-lucide-sticky-note',
  attribute: 'i-lucide-tag',
  link: 'i-lucide-link',
  summary: 'i-lucide-file-text'
}

const scopeName = computed(() => {
  if (props.entry.scope === SELF_SCOPE) return ui.nav.me
  return store.people.value.find(p => p.id === props.entry.scope)?.name
})

const hasTranscription = computed(() => Boolean(props.entry.sourceDumpId))
</script>

<template>
  <!-- Compact: de-emphasised single-line row for the person-page footer. -->
  <button
    v-if="compact"
    type="button"
    class="group flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition hover:bg-elevated"
    @click="openEntry(entry)"
  >
    <UIcon
      :name="entityIcon[entry.entityType]"
      class="size-4 shrink-0 text-muted"
    />
    <span class="min-w-0 flex-1 truncate text-sm text-muted group-hover:text-default">
      {{ entry.title }}
    </span>
    <span class="inline-flex shrink-0 items-center gap-1.5 text-xs text-dimmed">
      <UIcon
        v-if="hasTranscription"
        name="i-lucide-mic"
        class="size-3"
      />
      {{ formatDateTime(entry.createdAt) }}
    </span>
  </button>

  <button
    v-else
    type="button"
    class="flex w-full items-start gap-3 rounded-lg border border-default bg-default p-3 text-left transition hover:bg-elevated"
    @click="openEntry(entry)"
  >
    <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-elevated text-primary">
      <UIcon
        :name="entityIcon[entry.entityType]"
        class="size-5"
      />
    </span>
    <div class="min-w-0 flex-1">
      <p class="truncate font-medium text-highlighted">
        {{ entry.title }}
      </p>
      <p
        v-if="entry.reason"
        class="mt-0.5 line-clamp-2 text-sm text-muted"
      >
        {{ entry.reason }}
      </p>
      <div class="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
        <UBadge
          :label="changeEntityTypeLabels[entry.entityType]"
          color="neutral"
          variant="subtle"
          size="sm"
        />
        <span
          v-if="showScope && scopeName"
          class="inline-flex items-center gap-1"
        >
          <UIcon
            name="i-lucide-user"
            class="size-3"
          /> {{ scopeName }}
        </span>
        <span class="inline-flex items-center gap-1">
          <UIcon
            name="i-lucide-clock"
            class="size-3"
          /> {{ formatDateTime(entry.createdAt) }}
        </span>
        <span
          v-if="hasTranscription"
          class="inline-flex items-center gap-1 text-primary"
        >
          <UIcon
            name="i-lucide-mic"
            class="size-3"
          /> {{ ui.trace.transcription }}
        </span>
      </div>
    </div>
    <UIcon
      name="i-lucide-chevron-right"
      class="mt-1 size-4 shrink-0 text-muted"
    />
  </button>
</template>
