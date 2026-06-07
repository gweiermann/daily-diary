// Meeting access: recent list + per-person filtering + create helper.

import { computed } from 'vue'
import type { Meeting } from '~/types'
import { createId } from '~/utils/id'
import { useDiaryStore } from '~/composables/useDiaryStore'

export function useMeetings() {
  const store = useDiaryStore()
  store.ensureLoaded()

  const recent = computed(() =>
    [...store.meetings.value].sort((a, b) => b.date.localeCompare(a.date))
  )

  function meetingsForPerson(personId: string) {
    return computed(() => recent.value.filter(m => m.personIds.includes(personId)))
  }

  async function createMeeting(input: Omit<Meeting, 'id'>) {
    const meeting: Meeting = { id: createId('meeting'), ...input }
    return store.addMeeting(meeting)
  }

  return {
    meetings: store.meetings,
    recent,
    meetingsForPerson,
    createMeeting
  }
}
