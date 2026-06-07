// Orchestrates the capture flow: open/close the capture surface, store a dump,
// run it through the (mocked) agent, persist the resulting suggestions and
// append the chat messages. UI components bind to this; the actual AI lives in
// useDiaryAgent and is the only piece to replace for a real implementation.

import { ref } from 'vue'
import type { ChatMessage, Suggestion } from '~/types'
import { createId } from '~/utils/id'
import { useDiaryStore } from '~/composables/useDiaryStore'
import { useDumps } from '~/composables/useDumps'
import { useDiaryAgent } from '~/composables/useDiaryAgent'

const isOpen = ref(false)
const isProcessing = ref(false)
const messages = ref<ChatMessage[]>([])

export function useCapture() {
  const store = useDiaryStore()
  store.ensureLoaded()
  const { createDump, markProcessed } = useDumps()
  const { processDump } = useDiaryAgent()

  function open() {
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
  }

  function pushMessage(message: Omit<ChatMessage, 'id' | 'createdAt'>): ChatMessage {
    const full: ChatMessage = {
      id: createId('msg'),
      createdAt: new Date().toISOString(),
      ...message
    }
    messages.value.push(full)
    return full
  }

  /** Full pipeline for one dump of text. */
  async function submit(text: string) {
    const clean = text.trim()
    if (!clean) return

    pushMessage({ role: 'user', content: clean, suggestionIds: [] })
    isProcessing.value = true

    const dump = await createDump(clean)

    const result = processDump(
      clean,
      { people: store.people.value.map(p => ({ id: p.id, name: p.name })) },
      dump.id
    )

    // Persist suggestions so they appear in the inbox and can be accepted.
    const persisted: Suggestion[] = []
    for (const suggestion of result.suggestions) {
      persisted.push(await store.addSuggestion(suggestion))
    }

    const replyText = result.questions.length
      ? `${result.reply}\n\n${result.questions.join('\n')}`
      : result.reply

    pushMessage({
      role: 'assistant',
      content: replyText,
      suggestionIds: persisted.map(s => s.id)
    })

    await markProcessed(dump.id)
    isProcessing.value = false
  }

  function reset() {
    messages.value = []
  }

  return {
    isOpen,
    isProcessing,
    messages,
    open,
    close,
    submit,
    reset
  }
}
