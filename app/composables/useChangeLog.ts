// Change-log (provenance) access + shared drawer state. Reads from the central
// store. Every accepted suggestion writes a ChangeLogEntry (see useSuggestions),
// so the feed lets the user trace any entry back to the decision (`reason`) and
// the transcription (`sourceDumpId`). The `selected` ref drives a single global
// detail drawer (mounted once in app.vue), mirroring the useCapture pattern.

import { computed, ref, unref, type MaybeRef } from 'vue'
import type { ChangeEntityType, ChangeLogEntry } from '~/types'
import { useDiaryStore } from '~/composables/useDiaryStore'

const selected = ref<ChangeLogEntry | null>(null)
const isOpen = ref(false)

export function useChangeLog() {
  const store = useDiaryStore()
  store.ensureLoaded()

  /** All changes, newest first. */
  const feed = computed(() =>
    [...store.changeLog.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  )

  /** Changes for a given scope (person id or 'me'), newest first. */
  function forScope(scope: MaybeRef<string>) {
    return computed(() => {
      const id = unref(scope)
      return feed.value.filter(entry => entry.scope === id)
    })
  }

  /** The most recent `count` changes for a scope. */
  function recentForScope(scope: MaybeRef<string>, count = 3) {
    return computed(() => forScope(scope).value.slice(0, count))
  }

  /** Newest change that produced a specific entity, if any. */
  function forEntity(type: ChangeEntityType, entityId: string): ChangeLogEntry | undefined {
    return feed.value.find(entry => entry.entityType === type && entry.entityId === entityId)
  }

  /** All changes that originated from a given transcription (dump). */
  function forDump(dumpId: MaybeRef<string>) {
    return computed(() => {
      const id = unref(dumpId)
      return feed.value.filter(entry => entry.sourceDumpId === id)
    })
  }

  function openEntry(entry: ChangeLogEntry) {
    selected.value = entry
    isOpen.value = true
  }

  /** Open the drawer for the entry that produced an entity. */
  function openForEntity(type: ChangeEntityType, entityId: string) {
    selected.value = forEntity(type, entityId) ?? null
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
  }

  return {
    changeLog: store.changeLog,
    feed,
    forScope,
    recentForScope,
    forEntity,
    forDump,
    // drawer state
    selected,
    isOpen,
    openEntry,
    openForEntity,
    close
  }
}
