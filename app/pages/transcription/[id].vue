<script setup lang="ts">
import { computed } from 'vue'
import { ui } from '~/constants/labels'
import { useDumps } from '~/composables/useDumps'
import { useChangeLog } from '~/composables/useChangeLog'
import { formatDateTime } from '~/utils/date'

const route = useRoute()
const dumpId = computed(() => String(route.params.id))

const { getDump, messagesForDump } = useDumps()
const { forDump } = useChangeLog()

const dump = computed(() => getDump(dumpId.value))
const messages = messagesForDump(dumpId)
const changes = forDump(dumpId)
</script>

<template>
  <PageContainer>
    <template #header>
      <UButton
        to="/history"
        icon="i-lucide-arrow-left"
        :label="ui.transcription.back"
        color="neutral"
        variant="ghost"
        size="sm"
      />
    </template>

    <div
      v-if="dump"
      class="flex flex-col gap-8"
    >
      <section class="flex flex-col gap-3">
        <div class="flex flex-col gap-0.5">
          <h1 class="text-2xl font-bold text-highlighted">
            {{ ui.transcription.title }}
          </h1>
          <p class="inline-flex items-center gap-1 text-sm text-muted">
            <UIcon
              name="i-lucide-mic"
              class="size-3.5"
            />
            {{ formatDateTime(dump.createdAt) }}
          </p>
        </div>
        <UCard :ui="{ body: 'flex flex-col gap-2' }">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            {{ ui.transcription.transcript }}
          </p>
          <p class="whitespace-pre-line text-sm text-default">
            {{ dump.rawText }}
          </p>
        </UCard>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="text-sm font-semibold text-highlighted">
          {{ ui.transcription.conversation }}
        </h2>
        <ChatThread
          v-if="messages.length"
          :messages="messages"
        />
        <p
          v-else
          class="rounded-lg border border-dashed border-default p-3 text-sm text-muted"
        >
          {{ ui.transcription.noConversation }}
        </p>
      </section>

      <section class="flex flex-col gap-3">
        <h2 class="text-sm font-semibold text-highlighted">
          {{ ui.transcription.resulting }}
        </h2>
        <template v-if="changes.length">
          <ChangeLogItem
            v-for="entry in changes"
            :key="entry.id"
            :entry="entry"
            show-scope
          />
        </template>
        <p
          v-else
          class="rounded-lg border border-dashed border-default p-3 text-sm text-muted"
        >
          {{ ui.transcription.noResulting }}
        </p>
      </section>
    </div>

    <EmptyState
      v-else
      icon="i-lucide-file-x"
      :title="ui.transcription.notFound"
    />
  </PageContainer>
</template>
