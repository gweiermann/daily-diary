<script setup lang="ts">
import { ui } from '~/constants/labels'
import { useCapture } from '~/composables/useCapture'

withDefaults(defineProps<{
  variant?: 'fab' | 'block'
}>(), {
  variant: 'block'
})

const { open } = useCapture()
</script>

<template>
  <UButton
    v-if="variant === 'block'"
    icon="i-lucide-mic"
    color="primary"
    size="lg"
    block
    :label="ui.capture.open"
    @click="open"
  />

  <button
    v-else
    type="button"
    :aria-label="ui.capture.open"
    class="relative -mt-8 flex size-16 items-center justify-center rounded-full bg-primary text-inverted shadow-lg shadow-primary/30 ring-4 ring-default transition active:scale-95"
    @click="open"
  >
    <UIcon
      name="i-lucide-mic"
      class="size-7"
    />
  </button>
</template>
