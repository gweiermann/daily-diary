// People list access + search + create helper. Reads from the central store.

import { computed, ref, unref, type MaybeRef } from 'vue'
import type { Person, RelationshipType } from '~/types'
import { createId } from '~/utils/id'
import { useDiaryStore } from '~/composables/useDiaryStore'

export function usePeople() {
  const store = useDiaryStore()
  store.ensureLoaded()

  function getPerson(id: string): Person | undefined {
    return store.people.value.find(p => p.id === id)
  }

  function searchPeople(query: MaybeRef<string>) {
    return computed(() => {
      const q = unref(query).trim().toLowerCase()
      const list = [...store.people.value].sort((a, b) => a.name.localeCompare(b.name))
      if (!q) return list
      return list.filter(p =>
        p.name.toLowerCase().includes(q)
        || p.summary.toLowerCase().includes(q)
      )
    })
  }

  async function createPerson(input: {
    name: string
    relationshipType?: RelationshipType
    summary?: string
    birthday?: string
  }) {
    const now = new Date().toISOString()
    const person: Person = {
      id: createId('person'),
      name: input.name,
      relationshipType: input.relationshipType ?? 'acquaintance',
      summary: input.summary ?? '',
      birthday: input.birthday,
      closeness: 3,
      contactIntervalDays: 30,
      lastInteractionAt: now,
      attributes: [],
      links: [],
      notes: [],
      createdAt: now
    }
    return store.addPerson(person)
  }

  return {
    people: store.people,
    isLoading: store.isLoading,
    isReady: store.isReady,
    getPerson,
    searchPeople,
    createPerson,
    updatePerson: store.patchPerson
  }
}

export function usePerson(personId: MaybeRef<string>) {
  const store = useDiaryStore()
  store.ensureLoaded()

  const id = computed(() => unref(personId))
  const person = computed(() => store.people.value.find(p => p.id === id.value))

  const meetings = computed(() =>
    store.meetings.value
      .filter(m => m.personIds.includes(id.value))
      .sort((a, b) => b.date.localeCompare(a.date))
  )

  const calendar = computed(() =>
    store.calendar.value
      .filter(c => c.scope === id.value)
      .sort((a, b) => a.date.localeCompare(b.date))
  )

  const todos = computed(() =>
    store.todos.value
      .filter(t => t.scope === id.value)
      .sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done'))
  )

  // Linked people resolved to actual Person records (when known).
  const linkedPeople = computed(() =>
    (person.value?.links ?? []).map(link => ({
      link,
      person: store.people.value.find(p => p.id === link.targetPersonId)
    }))
  )

  const averageSentiment = computed(() => {
    const list = meetings.value
    if (!list.length) return null
    return list.reduce((sum, m) => sum + m.sentiment, 0) / list.length
  })

  return {
    person,
    meetings,
    calendar,
    todos,
    linkedPeople,
    averageSentiment,
    updatePerson: store.patchPerson
  }
}

// Re-exported to allow a quick ref-based query without arguments.
export function usePersonSearchQuery() {
  return ref('')
}
