// Derives the "today + upcoming" briefing from the raw data: reconnect nudges
// (closeness + contactIntervalDays), birthdays, surfaced gift ideas, due todos
// and upcoming calendar entries.

import { computed } from 'vue'
import type { BriefingItem } from '~/types'
import { daysBetween, daysUntilNextBirthday, isWithinNextDays } from '~/utils/date'
import { useDiaryStore } from '~/composables/useDiaryStore'

const UPCOMING_WINDOW_DAYS = 7
const GIFT_IDEA_SURFACE_DAYS = 21

export function useBriefing() {
  const store = useDiaryStore()
  store.ensureLoaded()

  // People we are "overdue" to reach out to, based on their cadence.
  const reconnectItems = computed<BriefingItem[]>(() =>
    store.people.value
      .filter((p) => {
        if (!p.lastInteractionAt) return false
        const since = daysBetween(p.lastInteractionAt)
        return since >= p.contactIntervalDays
      })
      .map((p) => {
        const since = daysBetween(p.lastInteractionAt!)
        return {
          id: `reconnect_${p.id}`,
          kind: 'reconnect' as const,
          title: `Melde dich bei ${p.name.split(' ')[0]}`,
          description: `Seit ${since} Tagen kein Kontakt (Intervall ${p.contactIntervalDays} Tage).`,
          personId: p.id,
          priority: p.closeness >= 4 ? 'high' : 'normal'
        }
      })
  )

  const birthdayItems = computed<BriefingItem[]>(() =>
    store.people.value
      .filter(p => p.birthday && daysUntilNextBirthday(p.birthday) <= UPCOMING_WINDOW_DAYS)
      .map((p) => {
        const inDays = daysUntilNextBirthday(p.birthday!)
        return {
          id: `birthday_${p.id}`,
          kind: 'birthday' as const,
          title: `${p.name.split(' ')[0]} hat ${inDays === 0 ? 'heute' : `in ${inDays} Tagen`} Geburtstag`,
          personId: p.id,
          priority: 'high' as const
        }
      })
  )

  // Gift ideas surface only when the related date (e.g. birthday) is near.
  const giftIdeaItems = computed<BriefingItem[]>(() => {
    const items: BriefingItem[] = []
    for (const person of store.people.value) {
      const near = person.birthday && daysUntilNextBirthday(person.birthday) <= GIFT_IDEA_SURFACE_DAYS
      if (!near) continue
      for (const note of person.notes) {
        if (note.active && note.category === 'gift_idea') {
          items.push({
            id: `gift_${note.id}`,
            kind: 'gift_idea',
            title: `Geschenkidee für ${person.name.split(' ')[0]}`,
            description: note.text,
            personId: person.id,
            priority: note.priority
          })
        }
      }
    }
    return items
  })

  const dueTodoItems = computed<BriefingItem[]>(() =>
    store.todos.value
      .filter(t => t.status === 'open' && t.dueDate && isWithinNextDays(t.dueDate, UPCOMING_WINDOW_DAYS))
      .map(t => ({
        id: `todo_${t.id}`,
        kind: 'todo' as const,
        title: t.title,
        date: t.dueDate,
        personId: t.scope !== 'me' ? t.scope : undefined,
        priority: t.priority
      }))
  )

  const calendarItems = computed<BriefingItem[]>(() =>
    store.calendar.value
      .filter(c => isWithinNextDays(c.date, UPCOMING_WINDOW_DAYS))
      .map(c => ({
        id: `cal_${c.id}`,
        kind: 'calendar' as const,
        title: c.title,
        date: c.date,
        personId: c.scope !== 'me' ? c.scope : undefined,
        priority: 'normal' as const
      }))
  )

  const priorityRank = { high: 0, normal: 1, low: 2 }

  const todayItems = computed<BriefingItem[]>(() => {
    const isToday = (date?: string) => date != null && daysBetween(date) === 0
    return [...birthdayItems.value, ...dueTodoItems.value, ...calendarItems.value]
      .filter(item => item.kind === 'birthday' || isToday(item.date))
  })

  const upcomingItems = computed<BriefingItem[]>(() =>
    [...birthdayItems.value, ...calendarItems.value, ...dueTodoItems.value, ...giftIdeaItems.value]
      .filter(item => item.date == null || daysBetween(item.date) !== 0)
      .sort((a, b) => {
        if (a.date && b.date) return a.date.localeCompare(b.date)
        return priorityRank[a.priority] - priorityRank[b.priority]
      })
  )

  return {
    reconnectItems,
    birthdayItems,
    giftIdeaItems,
    dueTodoItems,
    calendarItems,
    todayItems,
    upcomingItems
  }
}
