<script setup lang="ts">
import { ui } from '~/constants/labels'
import { useSuggestions } from '~/composables/useSuggestions'
import { useCapture } from '~/composables/useCapture'

const { pending, acceptSuggestion, rejectSuggestion } = useSuggestions()
const { open } = useCapture()
</script>

<template>
  <PageContainer
    :title="ui.nav.inbox"
    subtitle="Vorschläge der KI – übernimm, was passt"
  >
    <div
      v-if="pending.length"
      class="flex flex-col gap-3"
    >
      <SuggestionCard
        v-for="suggestion in pending"
        :key="suggestion.id"
        :suggestion="suggestion"
        @accept="acceptSuggestion"
        @reject="rejectSuggestion"
      />
    </div>

    <EmptyState
      v-else
      icon="i-lucide-inbox"
      :title="ui.suggestions.emptyInbox"
      description="Neue Vorschläge erscheinen hier, sobald du etwas aufnimmst."
    >
      <UButton
        class="mt-3"
        icon="i-lucide-mic"
        :label="ui.capture.open"
        @click="open"
      />
    </EmptyState>
  </PageContainer>
</template>
