<script setup lang="ts">
import { computed } from 'vue'
import { ui } from '~/constants/labels'
import { useBriefing } from '~/composables/useBriefing'
import { useDiaryStore } from '~/composables/useDiaryStore'

const { todayItems, upcomingItems, reconnectItems } = useBriefing()
const store = useDiaryStore()
store.ensureLoaded()

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 11) return 'Guten Morgen'
  if (hour < 18) return 'Hallo'
  return 'Guten Abend'
})

const today = new Date().toLocaleDateString('de-DE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long'
})
</script>

<template>
  <PageContainer>
    <!-- Hero / capture CTA -->
    <UCard
      class="mb-6 overflow-hidden"
      :ui="{ body: 'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between' }"
    >
      <div>
        <p class="text-sm text-muted">
          {{ today }}
        </p>
        <h1 class="text-2xl font-bold text-highlighted">
          {{ greeting }}!
        </h1>
        <p class="mt-1 max-w-md text-sm text-muted">
          Erzähl mir, was heute passiert ist. Ich kümmere mich um Personen,
          Termine und Aufgaben.
        </p>
      </div>
      <div class="sm:w-44">
        <RecordButton variant="block" />
      </div>
    </UCard>

    <div
      v-if="!store.isReady.value"
      class="flex flex-col gap-3"
    >
      <USkeleton
        v-for="i in 5"
        :key="i"
        class="h-16 w-full rounded-lg"
      />
    </div>

    <template v-else>
      <!-- Today -->
      <section class="mb-6">
        <h2 class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
          <UIcon
            name="i-lucide-sun"
            class="size-5 text-primary"
          /> {{ ui.common.today }}
        </h2>
        <div
          v-if="todayItems.length"
          class="flex flex-col gap-2"
        >
          <BriefingItem
            v-for="item in todayItems"
            :key="item.id"
            :item="item"
          />
        </div>
        <EmptyState
          v-else
          icon="i-lucide-coffee"
          title="Heute steht nichts an"
          description="Genieß den Tag."
        />
      </section>

      <!-- Reconnect nudges -->
      <section
        v-if="reconnectItems.length"
        class="mb-6"
      >
        <h2 class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
          <UIcon
            name="i-lucide-heart-handshake"
            class="size-5 text-pink-500"
          /> Wieder melden
        </h2>
        <div class="flex flex-col gap-2">
          <BriefingItem
            v-for="item in reconnectItems"
            :key="item.id"
            :item="item"
          />
        </div>
      </section>

      <!-- Upcoming week -->
      <section>
        <h2 class="mb-3 flex items-center gap-2 text-lg font-semibold text-highlighted">
          <UIcon
            name="i-lucide-calendar-clock"
            class="size-5 text-blue-500"
          /> {{ ui.common.upcoming }}
        </h2>
        <div
          v-if="upcomingItems.length"
          class="flex flex-col gap-2"
        >
          <BriefingItem
            v-for="item in upcomingItems"
            :key="item.id"
            :item="item"
          />
        </div>
        <EmptyState
          v-else
          icon="i-lucide-calendar"
          title="Nichts in den nächsten Tagen"
        />
      </section>
    </template>
  </PageContainer>
</template>
