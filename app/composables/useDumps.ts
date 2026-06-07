// Voice/text dump history access + create helper.

import { computed } from 'vue'
import type { Dump } from '~/types'
import { createId } from '~/utils/id'
import { useDiaryStore } from '~/composables/useDiaryStore'

export function useDumps() {
  const store = useDiaryStore()
  store.ensureLoaded()

  const history = computed(() =>
    [...store.dumps.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  )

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
    createDump,
    markProcessed
  }
}
