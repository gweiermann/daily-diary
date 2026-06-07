<script setup lang="ts">
import { ui } from '~/constants/labels'

withDefaults(defineProps<{
  icon?: string
  title?: string
  description?: string
}>(), {
  icon: 'i-lucide-inbox',
  title: '',
  description: ''
})
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-default px-6 py-10 text-center">
    <UIcon
      :name="icon"
      class="size-7 text-muted"
    />
    <p class="font-medium text-default">
      {{ title || ui.common.nothingHere }}
    </p>
    <p
      v-if="description"
      class="max-w-sm text-sm text-muted"
    >
      {{ description }}
    </p>
    <slot />
  </div>
</template>
