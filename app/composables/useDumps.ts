// Voice/text dump history access + create helper.

import { computed, unref, type MaybeRef } from 'vue'
import type { ChatMessage, Dump } from '~/types'
import { createId } from '~/utils/id'
import { useDiaryStore } from '~/composables/useDiaryStore'

export function useDumps() {
  const store = useDiaryStore()
  store.ensureLoaded()

  const history = computed(() =>
    [...store.dumps.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  )

  function getDump(id: string): Dump | undefined {
    return store.dumps.value.find(d => d.id === id)
  }

  /** The agent conversation for a dump, oldest message first. */
  function messagesForDump(id: MaybeRef<string>) {
    return computed<ChatMessage[]>(() => {
      const dumpId = unref(id)
      return store.messages.value
        .filter(m => m.dumpId === dumpId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    })
  }

  async function createDump(rawText: string): Promise<Dump> {
    const dump: Dump = {
      id: createId('dump'),
      createdAt: new Date().toISOString(),
      rawText,
      processed: false
    }
    return store.addDump(dump)
  }

  async function markProcessed(id: string) {
    return store.patchDump(id, { processed: true })
  }

  return {
    dumps: store.dumps,
    history,
    getDump,
    messagesForDump,
    createDump,
    markProcessed
  }
}
