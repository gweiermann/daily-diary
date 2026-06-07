// Calendar access: upcoming/past split, per-scope filtering, create helper.

import { computed } from 'vue'
import type { CalendarEntry, CalendarEntryKind, Scope } from '~/types'
import { createId } from '~/utils/id'
import { daysBetween, startOfToday } from '~/utils/date'
import { useDiaryStore } from '~/composables/useDiaryStore'

export function useCalendar() {
  const store = useDiaryStore()
  store.ensureLoaded()

  const sorted = computed(() =>
    [...store.calendar.value].sort((a, b) => a.date.localeCompare(b.date))
  )

  const upcoming = computed(() =>
    sorted.value.filter(c => daysBetween(startOfToday(), new Date(c.date)) >= 0)
  )

  const past = computed(() =>
    [...sorted.value]
      .filter(c => daysBetween(startOfToday(), new Date(c.date)) < 0)
      .reverse()
  )

  function entriesForScope(scope: Scope) {
    return computed(() => sorted.value.filter(c => c.scope === scope))
  }

  async function createEntry(input: {
    title: string
    date: string
    kind: CalendarEntryKind
    scope: Scope
    notes?: string
  }) {
    const entry: CalendarEntry = {
      id: createId('cal'),
      title: input.title,
      date: input.date,
      kind: input.kind,
      scope: input.scope,
      notes: input.notes
    }
    return store.addCalendarEntry(entry)
  }

  return {
    calendar: store.calendar,
    sorted,
    upcoming,
    past,
    entriesForScope,
    createEntry
  }
}
