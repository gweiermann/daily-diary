<script setup lang="ts">
import { primaryNav, secondaryNav } from '~/constants/navigation'
import { ui } from '~/constants/labels'
import { useSuggestions } from '~/composables/useSuggestions'

const { pendingCount } = useSuggestions()
</script>

<template>
  <aside class="flex w-64 shrink-0 flex-col gap-6 border-r border-default bg-elevated/30 p-4">
    <NuxtLink
      to="/"
      class="flex items-center gap-2 px-2 py-1"
    >
      <span class="flex size-9 items-center justify-center rounded-xl bg-primary text-inverted">
        <UIcon
          name="i-lucide-notebook-pen"
          class="size-5"
        />
      </span>
      <span class="flex flex-col leading-tight">
        <span class="font-semibold">{{ ui.appName }}</span>
        <span class="text-xs text-muted">{{ ui.appTagline }}</span>
      </span>
    </NuxtLink>

    <RecordButton variant="block" />

    <nav class="flex flex-1 flex-col gap-1">
      <UButton
        v-for="item in primaryNav"
        :key="item.key"
        :to="item.to"
        :icon="item.icon"
        :label="item.label"
        color="neutral"
        variant="ghost"
        class="justify-start"
        active-class="bg-elevated text-highlighted"
      />

      <USeparator class="my-2" />

      <UButton
        v-for="item in secondaryNav"
        :key="item.key"
        :to="item.to"
        :icon="item.icon"
        :label="item.label"
        color="neutral"
        variant="ghost"
        class="justify-start"
        active-class="bg-elevated text-highlighted"
      >
        <template #trailing>
          <UBadge
            v-if="item.key === 'inbox' && pendingCount > 0"
            :label="String(pendingCount)"
            color="primary"
            size="sm"
          />
        </template>
      </UButton>
    </nav>

    <div class="flex items-center justify-between px-2">
      <span class="text-xs text-muted">Design-Modus (Mock)</span>
      <UColorModeButton />
    </div>
  </aside>
</template>
