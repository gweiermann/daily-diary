<script setup lang="ts">
import { ui } from '~/constants/labels'
import { useDumps } from '~/composables/useDumps'
import { useCapture } from '~/composables/useCapture'
import { formatDateTime } from '~/utils/date'

const { history } = useDumps()
const { open } = useCapture()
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
      v-if="history.length"
      class="flex flex-col gap-3"
    >
      <UCard
        v-for="dump in history"
        :key="dump.id"
        :ui="{ body: 'flex flex-col gap-2' }"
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
        <p class="whitespace-pre-line text-sm text-default">
          {{ dump.rawText }}
        </p>
      </UCard>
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
