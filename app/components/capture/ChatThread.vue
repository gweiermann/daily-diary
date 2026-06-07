<script setup lang="ts">
import { computed } from 'vue'
import type { ChatMessage, Suggestion } from '~/types'
import { ui } from '~/constants/labels'
import { useSuggestions } from '~/composables/useSuggestions'

const props = defineProps<{
  messages: ChatMessage[]
  isProcessing?: boolean
}>()

const { suggestions, acceptSuggestion, rejectSuggestion } = useSuggestions()

function suggestionsFor(message: ChatMessage): Suggestion[] {
  return message.suggestionIds
    .map(id => suggestions.value.find(s => s.id === id))
    .filter((s): s is Suggestion => Boolean(s))
}

const isEmpty = computed(() => props.messages.length === 0)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div
      v-if="isEmpty"
      class="rounded-xl border border-dashed border-default p-6 text-center text-muted"
    >
      <UIcon
        name="i-lucide-sparkles"
        class="mx-auto mb-2 size-6 text-primary"
      />
      <p class="text-sm">
        Erzähl mir von deinem Tag. Ich erkenne Personen, Termine und Aufgaben
        und schlage dir passende Einträge vor.
      </p>
    </div>

    <div
      v-for="message in messages"
      :key="message.id"
      class="flex flex-col gap-2"
      :class="message.role === 'user' ? 'items-end' : 'items-start'"
    >
      <div
        class="max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2 text-sm"
        :class="message.role === 'user'
          ? 'bg-primary text-inverted rounded-br-sm'
          : 'bg-elevated text-default rounded-bl-sm'"
      >
        {{ message.content }}
      </div>

      <div
        v-if="message.role === 'assistant' && suggestionsFor(message).length"
        class="flex w-full max-w-[95%] flex-col gap-2"
      >
        <SuggestionCard
          v-for="suggestion in suggestionsFor(message)"
          :key="suggestion.id"
          :suggestion="suggestion"
          @accept="acceptSuggestion"
          @reject="rejectSuggestion"
        />
      </div>
    </div>

    <div
      v-if="isProcessing"
      class="flex items-center gap-2 text-sm text-muted"
    >
      <UIcon
        name="i-lucide-loader-circle"
        class="size-4 animate-spin"
      />
      {{ ui.capture.processing }}
    </div>
  </div>
</template>
