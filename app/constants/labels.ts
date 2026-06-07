// Central German display strings. This is the single i18n hook: to add another
// language, swap these maps (or back them with a real i18n library). No German
// text should live in components/composables directly.

import type {
  CalendarEntryKind,
  PersonLinkType,
  PersonNoteCategory,
  Priority,
  RelationshipType,
  SuggestionType,
  TodoStatus
} from '~/types'

export const relationshipTypeLabels: Record<RelationshipType, string> = {
  friend: 'Freund/in',
  colleague: 'Kollege/in',
  family: 'Familie',
  partner: 'Partner/in',
  acquaintance: 'Bekannte/r',
  other: 'Sonstige'
}

export const personLinkTypeLabels: Record<PersonLinkType, string> = {
  partner: 'Partner/in',
  spouse: 'Ehepartner/in',
  parent: 'Elternteil',
  child: 'Kind',
  sibling: 'Geschwister',
  friend: 'Freund/in',
  colleague: 'Kollege/in',
  other: 'Sonstige'
}

export const personNoteCategoryLabels: Record<PersonNoteCategory, string> = {
  general: 'Notiz',
  gift_idea: 'Geschenkidee',
  interest: 'Interesse',
  open_loop: 'Offener Punkt'
}

export const priorityLabels: Record<Priority, string> = {
  low: 'Niedrig',
  normal: 'Normal',
  high: 'Hoch'
}

export const calendarEntryKindLabels: Record<CalendarEntryKind, string> = {
  appointment: 'Termin',
  milestone: 'Meilenstein',
  birthday: 'Geburtstag',
  meetup: 'Treffen',
  invitation: 'Einladung'
}

export const todoStatusLabels: Record<TodoStatus, string> = {
  suggested: 'Vorgeschlagen',
  open: 'Offen',
  done: 'Erledigt'
}

export const suggestionTypeLabels: Record<SuggestionType, string> = {
  person: 'Neue Person',
  meeting: 'Begegnung',
  calendar: 'Kalendereintrag',
  todo: 'Aufgabe',
  note: 'Notiz',
  summary_update: 'Zusammenfassung',
  attribute: 'Detail',
  link: 'Beziehung'
}

export const closenessLabels: Record<number, string> = {
  1: 'Lose',
  2: 'Locker',
  3: 'Vertraut',
  4: 'Eng',
  5: 'Sehr eng'
}

// Static UI strings used across the app.
export const ui = {
  appName: 'Tagebuch',
  appTagline: 'Dein Leben, erinnert und organisiert',
  nav: {
    today: 'Heute',
    people: 'Personen',
    me: 'Ich',
    calendar: 'Kalender',
    todos: 'Aufgaben',
    history: 'Verlauf',
    inbox: 'Posteingang'
  },
  capture: {
    open: 'Eintragen',
    title: 'Was ist passiert?',
    recording: 'Aufnahme läuft …',
    start: 'Aufnehmen',
    stop: 'Stoppen',
    placeholder: 'Erzähl, was passiert ist – oder tippe es ein …',
    send: 'Senden',
    processing: 'Wird verarbeitet …',
    transcriptHint: 'Transkript (bearbeitbar)'
  },
  suggestions: {
    accept: 'Übernehmen',
    edit: 'Bearbeiten',
    reject: 'Verwerfen',
    accepted: 'Übernommen',
    rejected: 'Verworfen',
    emptyInbox: 'Keine offenen Vorschläge'
  },
  common: {
    save: 'Speichern',
    cancel: 'Abbrechen',
    add: 'Hinzufügen',
    search: 'Suchen …',
    today: 'Heute',
    upcoming: 'Demnächst',
    nothingHere: 'Hier ist noch nichts.',
    showMore: 'Mehr anzeigen',
    showLess: 'Weniger anzeigen'
  }
} as const
