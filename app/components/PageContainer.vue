<script setup lang="ts">
defineProps<{
  title?: string
  subtitle?: string
}>()
</script>

<template>
  <div class="mx-auto w-full max-w-3xl px-4 py-5 lg:py-8">
    <header
      v-if="title || $slots.actions || $slots.header"
      class="mb-5 flex items-start justify-between gap-3"
    >
      <div v-if="title">
        <h1 class="text-2xl font-bold text-highlighted">
          {{ title }}
        </h1>
        <p
          v-if="subtitle"
          class="mt-1 text-sm text-muted"
        >
          {{ subtitle }}
        </p>
      </div>
      <slot name="header" />
      <div
        v-if="$slots.actions"
        class="shrink-0"
      >
        <slot name="actions" />
      </div>
    </header>

    <slot />
  </div>
</template>
