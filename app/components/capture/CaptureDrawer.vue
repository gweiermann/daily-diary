<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { ui } from '~/constants/labels'
import { useCapture } from '~/composables/useCapture'

const { isOpen, isProcessing, messages, submit, close } = useCapture()

// Close the capture surface whenever the route changes.
const route = useRoute()
watch(() => route.fullPath, () => {
  if (isOpen.value) close()
})

const scrollEl = ref<HTMLElement | null>(null)

async function scrollToBottom() {
  await nextTick()
  if (scrollEl.value) scrollEl.value.scrollTop = scrollEl.value.scrollHeight
}

watch(() => messages.value.length, scrollToBottom)
watch(isProcessing, scrollToBottom)

async function onSubmit(text: string) {
  await submit(text)
}
</script>

<template>
  <UDrawer
    :open="isOpen"
    :ui="{ content: 'max-h-[92vh]' }"
    @update:open="isOpen = $event"
  >
    <template #header>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UIcon
              name="i-lucide-sparkles"
              class="size-4"
            />
          </span>
          <h2 class="text-base font-semibold">
            {{ ui.capture.title }}
          </h2>
        </div>
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          :aria-label="ui.common.cancel"
          @click="isOpen = false"
        />
      </div>
    </template>

    <template #body>
      <div
        ref="scrollEl"
        class="flex max-h-[55vh] min-h-[30vh] flex-col overflow-y-auto px-1 pb-2"
      >
        <ChatThread
          :messages="messages"
          :is-processing="isProcessing"
        />
      </div>
    </template>

    <template #footer>
      <VoiceRecorder
        :is-processing="isProcessing"
        @submit="onSubmit"
      />
    </template>
  </UDrawer>
</template>
