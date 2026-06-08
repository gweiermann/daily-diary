<script setup lang="ts">
import { computed } from 'vue'
import { SELF_SCOPE } from '~/types'
import { changeActionLabels, changeEntityTypeLabels, ui } from '~/constants/labels'
import { formatDateTime } from '~/utils/date'
import { useChangeLog } from '~/composables/useChangeLog'
import { useDiaryStore } from '~/composables/useDiaryStore'

const { selected, isOpen, close } = useChangeLog()
const store = useDiaryStore()

const dump = computed(() => {
  const id = selected.value?.sourceDumpId
  if (!id) return undefined
  return store.dumps.value.find(d => d.id === id)
})

const scopeName = computed(() => {
  const scope = selected.value?.scope
  if (!scope) return undefined
  if (scope === SELF_SCOPE) return ui.nav.me
  return store.people.value.find(p => p.id === scope)?.name
})
</script>

<template>
  <USlideover
    :open="isOpen"
    :title="ui.trace.title"
    @update:open="isOpen = $event"
  >
    <template #body>
      <div
        v-if="selected"
        class="flex flex-col gap-5"
      >
        <div class="flex flex-col gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <UBadge
              :label="changeEntityTypeLabels[selected.entityType]"
              color="primary"
              variant="subtle"
              size="sm"
            />
            <UBadge
              :label="changeActionLabels[selected.action]"
              color="neutral"
              variant="subtle"
              size="sm"
            />
            <UBadge
              v-if="scopeName"
              :label="scopeName"
              icon="i-lucide-user"
              color="neutral"
              variant="outline"
              size="sm"
            />
          </div>
          <h3 class="text-base font-semibold text-highlighted">
            {{ selected.title }}
          </h3>
          <p class="inline-flex items-center gap-1 text-xs text-muted">
            <UIcon
              name="i-lucide-clock"
              class="size-3.5"
            />
            {{ formatDateTime(selected.createdAt) }}
          </p>
        </div>

        <div class="flex flex-col gap-1.5">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            {{ ui.trace.why }}
          </p>
          <div class="flex items-start gap-2 rounded-lg bg-primary/5 p-3 text-sm text-default">
            <UIcon
              name="i-lucide-lightbulb"
              class="mt-0.5 size-4 shrink-0 text-primary"
            />
            <span>{{ selected.reason || ui.trace.noReason }}</span>
          </div>
        </div>

        <div
          v-if="selected.changes?.length"
          class="flex flex-col gap-1.5"
        >
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            {{ ui.trace.what }}
          </p>
          <div class="flex flex-col divide-y divide-default rounded-lg border border-default">
            <div
              v-for="(field, index) in selected.changes"
              :key="index"
              class="flex flex-col gap-1 p-3"
            >
              <p class="text-xs font-medium text-muted">
                {{ field.label }}
              </p>
              <div class="flex flex-wrap items-center gap-1.5 text-sm">
                <template v-if="field.before != null && field.after != null">
                  <span class="text-muted line-through">{{ field.before || ui.trace.empty }}</span>
                  <UIcon
                    name="i-lucide-arrow-right"
                    class="size-3.5 shrink-0 text-muted"
                  />
                  <span class="font-medium text-highlighted">{{ field.after || ui.trace.empty }}</span>
                </template>
                <template v-else-if="field.after != null">
                  <UIcon
                    name="i-lucide-plus"
                    class="size-3.5 shrink-0 text-success"
                  />
                  <span class="text-default">{{ field.after || ui.trace.empty }}</span>
                </template>
                <template v-else>
                  <UIcon
                    name="i-lucide-minus"
                    class="size-3.5 shrink-0 text-error"
                  />
                  <span class="text-muted line-through">{{ field.before || ui.trace.empty }}</span>
                </template>
              </div>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            {{ ui.trace.transcription }}
          </p>
          <div
            v-if="dump"
            class="flex flex-col gap-2 rounded-lg border border-default p-3"
          >
            <p class="inline-flex items-center gap-1 text-xs text-muted">
              <UIcon
                name="i-lucide-mic"
                class="size-3.5"
              />
              {{ formatDateTime(dump.createdAt) }}
            </p>
            <p class="whitespace-pre-line text-sm text-default">
              {{ dump.rawText }}
            </p>
            <UButton
              :to="`/transcription/${dump.id}`"
              :label="ui.trace.toTranscription"
              icon="i-lucide-arrow-right"
              trailing
              color="neutral"
              variant="link"
              size="sm"
              class="self-start px-0"
              @click="close"
            />
          </div>
          <p
            v-else
            class="rounded-lg border border-dashed border-default p-3 text-sm text-muted"
          >
            {{ ui.trace.manual }}
          </p>
        </div>
      </div>
    </template>
  </USlideover>
</template>
