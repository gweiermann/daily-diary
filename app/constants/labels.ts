// Central German display strings. This is the single i18n hook: to add another
// language, swap these maps (or back them with a real i18n library). No German
// text should live in components/composables directly.

import type {
  CalendarEntryKind,
  ChangeAction,
  ChangeEntityType,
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

export const changeEntityTypeLabels: Record<ChangeEntityType, string> = {
  person: 'Person',
  meeting: 'Begegnung',
  calendar: 'Kalendereintrag',
  todo: 'Aufgabe',
  note: 'Notiz',
  attribute: 'Detail',
  link: 'Beziehung',
  summary: 'Zusammenfassung'
}

export const changeActionLabels: Record<ChangeAction, string> = {
  created: 'Hinzugefügt',
  updated: 'Aktualisiert',
  deleted: 'Entfernt'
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
  trace: {
    title: 'Herkunft',
    why: 'Warum',
    what: 'Was sich geändert hat',
    transcription: 'Transkription',
    toTranscription: 'Zur Aufnahme',
    noReason: 'Kein Grund hinterlegt.',
    noTranscription: 'Keine Transkription verknüpft.',
    manual: 'Manuell hinzugefügt – keine Aufnahme verknüpft.',
    sourceHint: 'Herkunft ansehen',
    empty: 'Leer'
  },
  history: {
    changesTitle: 'Änderungen',
    changesSubtitle: 'Was zuletzt aus deinen Aufnahmen entstanden ist',
    recordingsTitle: 'Aufnahmen',
    recentChanges: 'Letzte Änderungen',
    noChanges: 'Noch keine Änderungen protokolliert.',
    allChangesSubtitle: 'Alle protokollierten Änderungen',
    changesForPerson: 'Alle Änderungen zu'
  },
  transcription: {
    title: 'Aufnahme',
    back: 'Verlauf',
    transcript: 'Transkript',
    conversation: 'Gespräch mit dem Agenten',
    noConversation: 'Für diese Aufnahme ist kein Gespräch gespeichert.',
    resulting: 'Daraus entstanden',
    noResulting: 'Aus dieser Aufnahme sind keine Änderungen entstanden.',
    notFound: 'Aufnahme nicht gefunden'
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
