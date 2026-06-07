<script setup lang="ts">
import { secondaryNav } from '~/constants/navigation'
import { ui } from '~/constants/labels'
import { useSuggestions } from '~/composables/useSuggestions'

const { pendingCount } = useSuggestions()
</script>

<template>
  <header class="sticky top-0 z-30 flex items-center justify-between border-b border-default bg-default/80 px-4 py-3 backdrop-blur">
    <NuxtLink
      to="/"
      class="flex items-center gap-2"
    >
      <span class="flex size-8 items-center justify-center rounded-lg bg-primary text-inverted">
        <UIcon
          name="i-lucide-notebook-pen"
          class="size-4"
        />
      </span>
      <span class="font-semibold">{{ ui.appName }}</span>
    </NuxtLink>

    <div class="flex items-center gap-1">
      <UChip
        :show="pendingCount > 0"
        :text="pendingCount"
        size="2xl"
        color="primary"
      >
        <UButton
          :to="secondaryNav[0]?.to"
          icon="i-lucide-inbox"
          color="neutral"
          variant="ghost"
          :aria-label="ui.nav.inbox"
        />
      </UChip>
      <UButton
        :to="secondaryNav[1]?.to"
        icon="i-lucide-history"
        color="neutral"
        variant="ghost"
        :aria-label="ui.nav.history"
      />
      <UColorModeButton />
    </div>
  </header>
</template>
