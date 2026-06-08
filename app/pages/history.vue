<script setup lang="ts">
import { computed } from 'vue'
import { ui } from '~/constants/labels'
import { useDumps } from '~/composables/useDumps'
import { useCapture } from '~/composables/useCapture'
import { useChangeLog } from '~/composables/useChangeLog'
import { formatDateTime } from '~/utils/date'

const { history } = useDumps()
const { open } = useCapture()
const { feed } = useChangeLog()

const CHANGES_PREVIEW = 3
const visibleChanges = computed(() => feed.value.slice(0, CHANGES_PREVIEW))
</script>

<template>
  <PageContainer
    :title="ui.nav.history"
    subtitle="Alle deine aufgenommenen Einträge"
  >
    <template #actions>
      <RecordButton
        variant="block"
        class="w-36"
      />
    </template>

    <div
      v-if="feed.length || history.length"
      class="flex flex-col gap-8"
    >
      <section
        v-if="feed.length"
        class="flex flex-col gap-3"
      >
        <div class="flex flex-col gap-0.5">
          <h2 class="text-sm font-semibold text-highlighted">
            {{ ui.history.changesTitle }}
          </h2>
          <p class="text-xs text-muted">
            {{ ui.history.changesSubtitle }}
          </p>
        </div>
        <ChangeLogItem
          v-for="entry in visibleChanges"
          :key="entry.id"
          :entry="entry"
          show-scope
        />
        <UButton
          v-if="feed.length > CHANGES_PREVIEW"
          to="/changes"
          :label="ui.common.showMore"
          icon="i-lucide-arrow-right"
          trailing
          color="neutral"
          variant="ghost"
          size="sm"
          class="self-center"
        />
      </section>

      <section
        v-if="history.length"
        class="flex flex-col gap-3"
      >
        <h2 class="text-sm font-semibold text-highlighted">
          {{ ui.history.recordingsTitle }}
        </h2>
        <NuxtLink
          v-for="dump in history"
          :key="dump.id"
          :to="`/transcription/${dump.id}`"
          class="flex flex-col gap-2 rounded-lg bg-default p-4 ring ring-default transition hover:bg-elevated sm:p-6"
        >
          <div class="flex items-center justify-between text-xs text-muted">
            <span class="inline-flex items-center gap-1">
              <UIcon
                name="i-lucide-mic"
                class="size-3.5"
              />
              {{ formatDateTime(dump.createdAt) }}
            </span>
            <UBadge
              :label="dump.processed ? 'Verarbeitet' : 'Offen'"
              :color="dump.processed ? 'success' : 'warning'"
              variant="subtle"
              size="sm"
            />
          </div>
          <p class="line-clamp-3 whitespace-pre-line text-sm text-default">
            {{ dump.rawText }}
          </p>
        </NuxtLink>
      </section>
    </div>

    <EmptyState
      v-else
      icon="i-lucide-mic-off"
      title="Noch keine Einträge"
      description="Tippe auf das Mikrofon, um deinen ersten Eintrag aufzunehmen."
    >
      <UButton
        class="mt-3"
        icon="i-lucide-mic"
        :label="ui.capture.open"
        @click="open"
      />
    </EmptyState>
  </PageContainer>
</template>
