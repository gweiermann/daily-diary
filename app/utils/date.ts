// Date helpers. All stored dates are ISO strings; these helpers format them
// for the German UI and compute the relative ranges used by the briefing.

const DAY_MS = 24 * 60 * 60 * 1000

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function startOfToday(): Date {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return now
}

/** Returns an ISO date string offset by `days` from today (negative = past). */
export function isoDaysFromToday(days: number): string {
  const date = startOfToday()
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

/** Returns an ISO timestamp offset by `days` from now. */
export function isoTimestampDaysAgo(days: number): string {
  return new Date(Date.now() - days * DAY_MS).toISOString()
}

export function daysBetween(a: string | Date, b: string | Date = new Date()): number {
  const dateA = typeof a === 'string' ? new Date(a) : a
  const dateB = typeof b === 'string' ? new Date(b) : b
  return Math.round((dateB.getTime() - dateA.getTime()) / DAY_MS)
}

/** True if `iso` falls within the next `days` days (inclusive of today). */
export function isWithinNextDays(iso: string, days: number): boolean {
  const diff = daysBetween(startOfToday(), new Date(iso))
  return diff >= 0 && diff <= days
}

export function formatDate(iso?: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

export function formatDateTime(iso?: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleString('de-DE', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatRelativeDay(iso?: string): string {
  if (!iso) return ''
  const diff = daysBetween(startOfToday(), new Date(iso))
  if (diff === 0) return 'Heute'
  if (diff === 1) return 'Morgen'
  if (diff === -1) return 'Gestern'
  if (diff > 1 && diff <= 7) return `in ${diff} Tagen`
  if (diff < -1 && diff >= -7) return `vor ${Math.abs(diff)} Tagen`
  return formatDate(iso)
}

/**
 * Returns the number of days until the next occurrence of a birthday
 * (month/day), ignoring the year. Negative is not possible by definition.
 */
export function daysUntilNextBirthday(birthdayIso: string): number {
  const today = startOfToday()
  const birthday = new Date(birthdayIso)
  const next = new Date(today.getFullYear(), birthday.getMonth(), birthday.getDate())
  if (next.getTime() < today.getTime()) {
    next.setFullYear(today.getFullYear() + 1)
  }
  return daysBetween(today, next)
}
