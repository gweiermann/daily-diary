<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ui } from '~/constants/labels'
import { useVoiceInput } from '~/composables/useVoiceInput'

const props = defineProps<{
  isProcessing?: boolean
}>()

const emit = defineEmits<{
  submit: [text: string]
}>()

const { isRecording, isSupported, interim, transcript, error, seconds, start, stop, reset } = useVoiceInput()

// The editable text the user will send (prefilled by the transcript).
const text = ref('')

// Mirror the live transcript into the editable field while recording.
watch([transcript, interim], () => {
  if (isRecording.value) {
    text.value = (transcript.value + ' ' + interim.value).trim()
  }
})

function toggleRecording() {
  if (isRecording.value) {
    const finalText = stop()
    if (finalText) text.value = finalText
  } else {
    text.value = ''
    reset()
    start()
  }
}

function submit() {
  if (isRecording.value) stop()
  const value = text.value.trim()
  if (!value) return
  emit('submit', value)
  text.value = ''
  reset()
}

const formattedTime = computed(() => {
  const m = Math.floor(seconds.value / 60)
  const s = seconds.value % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

const waveBars = Array.from({ length: 28 })
</script>

<template>
  <div class="flex flex-col gap-3">
    <div
      v-if="isRecording"
      class="flex items-center gap-3 rounded-xl border border-primary/40 bg-primary/5 px-4 py-3"
    >
      <span class="flex size-2.5 shrink-0 animate-pulse rounded-full bg-error" />
      <div class="flex flex-1 items-center gap-0.5 overflow-hidden">
        <span
          v-for="(_, i) in waveBars"
          :key="i"
          class="w-1 rounded-full bg-primary/70"
          :style="{
            height: `${8 + Math.abs(Math.sin((i + seconds) * 0.7)) * 22}px`,
            animationDelay: `${i * 40}ms`
          }"
        />
      </div>
      <span class="shrink-0 font-mono text-sm text-muted">{{ formattedTime }}</span>
    </div>

    <UTextarea
      v-model="text"
      :rows="isRecording ? 2 : 3"
      autoresize
      :placeholder="ui.capture.placeholder"
      :disabled="props.isProcessing"
      class="w-full"
    />

    <p
      v-if="error"
      class="text-xs text-warning"
    >
      {{ error }}
    </p>
    <p
      v-else-if="!isSupported"
      class="text-xs text-muted"
    >
      Hinweis: Spracherkennung wird in diesem Browser nicht unterstützt – es wird ein Demo-Transkript erzeugt.
    </p>

    <div class="flex items-center gap-2">
      <UButton
        :icon="isRecording ? 'i-lucide-square' : 'i-lucide-mic'"
        :label="isRecording ? ui.capture.stop : ui.capture.start"
        :color="isRecording ? 'error' : 'neutral'"
        :variant="isRecording ? 'solid' : 'outline'"
        :disabled="props.isProcessing"
        @click="toggleRecording"
      />
      <UButton
        icon="i-lucide-send"
        :label="ui.capture.send"
        color="primary"
        class="ml-auto"
        :loading="props.isProcessing"
        :disabled="!text.trim()"
        @click="submit"
      />
    </div>
  </div>
</template>
