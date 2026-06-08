// Mock seed data used by the InMemoryRepository. Content (names, summaries,
// notes) is German because it is user data, not UI chrome. Dates are computed
// relative to "now" so the briefing and calendar always look alive.

import type {
  CalendarEntry,
  ChangeLogEntry,
  ChatMessage,
  Dump,
  Meeting,
  Person,
  Suggestion,
  Todo
} from '~/types'
import type { DiarySnapshot } from './types'
import { formatDate, isoDaysFromToday, isoTimestampDaysAgo } from '~/utils/date'

const PERSON_LENA = 'person_lena'
const PERSON_MAX = 'person_max'
const PERSON_ERIKA = 'person_erika'
const PERSON_TOM = 'person_tom'

const DUMP_1 = 'dump_seed_1'
const DUMP_2 = 'dump_seed_2'

function thisYearBirthday(month: number, day: number, daysOffsetIfPast = 0): string {
  // Build a YYYY-MM-DD for the current year; only used for display of birthday.
  const year = new Date().getFullYear() - 30 + daysOffsetIfPast
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function people(): Person[] {
  const now = new Date()
  // Lena's birthday in 5 days (in the current year, born 1994).
  const lenaBday = new Date(now)
  lenaBday.setDate(lenaBday.getDate() + 5)
  const lenaBdayIso = `1994-${String(lenaBday.getMonth() + 1).padStart(2, '0')}-${String(lenaBday.getDate()).padStart(2, '0')}`

  return [
    {
      id: PERSON_LENA,
      name: 'Lena Berger',
      relationshipType: 'friend',
      summary:
        'Beste Freundin seit dem Studium. Arbeitet als Architektin, gerade viel Stress mit einem Großprojekt. Wir treffen uns meist zum Brunch am Wochenende.',
      birthday: lenaBdayIso,
      closeness: 5,
      contactIntervalDays: 7,
      lastInteractionAt: isoTimestampDaysAgo(3),
      createdAt: isoTimestampDaysAgo(400),
      attributes: [
        { id: 'attr_lena_job', label: 'Beruf', value: 'Architektin' },
        { id: 'attr_lena_city', label: 'Wohnort', value: 'Berlin' }
      ],
      links: [
        { id: 'link_lena_tom', targetPersonId: PERSON_TOM, type: 'partner', label: 'Partner' }
      ],
      notes: [
        {
          id: 'note_lena_gift',
          text: 'Wünscht sich die Keramik-Tasse aus dem Laden in der Kastanienallee.',
          category: 'gift_idea',
          priority: 'high',
          relatedDate: lenaBdayIso,
          active: true,
          createdAt: isoTimestampDaysAgo(10)
        },
        {
          id: 'note_lena_interest',
          text: 'Liebt Bouldern und italienischen Wein.',
          category: 'interest',
          priority: 'normal',
          active: true,
          createdAt: isoTimestampDaysAgo(60)
        }
      ]
    },
    {
      id: PERSON_MAX,
      name: 'Max Hoffmann',
      relationshipType: 'colleague',
      summary:
        'Kollege aus dem Produktteam. Sehr hilfsbereit, hat mir beim Release geholfen. Verhandelt bald sein Gehalt neu.',
      closeness: 3,
      contactIntervalDays: 21,
      lastInteractionAt: isoTimestampDaysAgo(25),
      createdAt: isoTimestampDaysAgo(200),
      attributes: [
        { id: 'attr_max_team', label: 'Team', value: 'Produkt' }
      ],
      links: [],
      notes: [
        {
          id: 'note_max_loop',
          text: 'Hat mir 50€ fürs Mittagessen ausgelegt.',
          category: 'open_loop',
          priority: 'normal',
          active: true,
          createdAt: isoTimestampDaysAgo(4)
        }
      ]
    },
    {
      id: PERSON_ERIKA,
      name: 'Oma Erika',
      relationshipType: 'family',
      summary:
        'Meine Großmutter. Wohnt in Dresden, freut sich immer über Anrufe. Gesundheitlich stabil, aber wir sollten öfter telefonieren.',
      birthday: thisYearBirthday(3, 12),
      closeness: 4,
      contactIntervalDays: 14,
      lastInteractionAt: isoTimestampDaysAgo(20),
      createdAt: isoTimestampDaysAgo(800),
      attributes: [
        { id: 'attr_erika_city', label: 'Wohnort', value: 'Dresden' }
      ],
      links: [],
      notes: []
    },
    {
      id: PERSON_TOM,
      name: 'Tom Berger',
      relationshipType: 'acquaintance',
      summary: 'Lenas Partner. Kennengelernt bei einer Grillparty, sehr entspannt.',
      closeness: 2,
      contactIntervalDays: 60,
      lastInteractionAt: isoTimestampDaysAgo(40),
      createdAt: isoTimestampDaysAgo(120),
      attributes: [],
      links: [
        { id: 'link_tom_lena', targetPersonId: PERSON_LENA, type: 'partner', label: 'Partnerin' }
      ],
      notes: []
    }
  ]
}

function meetings(): Meeting[] {
  return [
    {
      id: 'meeting_1',
      personIds: [PERSON_LENA],
      date: isoDaysFromToday(-3),
      title: 'Brunch mit Lena',
      summary: 'Langer Brunch im Café Nord. Sie hat von ihrem Projektstress erzählt, war aber gut gelaunt.',
      sentiment: 2,
      sourceDumpId: DUMP_1
    },
    {
      id: 'meeting_2',
      personIds: [PERSON_MAX],
      date: isoDaysFromToday(-4),
      title: 'Mittagessen mit Max',
      summary: 'Schnelles Mittagessen, Max hat ausgelegt. Über das anstehende Release gesprochen.',
      sentiment: 1,
      sourceDumpId: DUMP_2
    },
    {
      id: 'meeting_3',
      personIds: [PERSON_LENA, PERSON_TOM],
      date: isoDaysFromToday(-40),
      title: 'Grillparty',
      summary: 'Grillen bei Lena und Tom. Erstes Mal Tom richtig kennengelernt.',
      sentiment: 2
    }
  ]
}

function calendar(): CalendarEntry[] {
  return [
    {
      id: 'cal_lena_bday',
      title: 'Lenas Geburtstag',
      date: isoDaysFromToday(5),
      kind: 'birthday',
      scope: PERSON_LENA
    },
    {
      id: 'cal_max_salary',
      title: 'Gehaltsverhandlung von Max',
      date: isoDaysFromToday(14),
      kind: 'milestone',
      scope: PERSON_MAX,
      notes: 'Daran denken, ihm viel Erfolg zu wünschen.'
    },
    {
      id: 'cal_me_exam',
      title: 'Zertifizierungsprüfung',
      date: isoDaysFromToday(9),
      kind: 'milestone',
      scope: 'me',
      notes: 'Cloud-Zertifizierung, noch lernen.'
    },
    {
      id: 'cal_party',
      title: 'Lenas Geburtstagsparty',
      date: isoDaysFromToday(6),
      kind: 'invitation',
      scope: PERSON_LENA,
      notes: '19 Uhr, bei ihr zuhause.'
    },
    {
      id: 'cal_brunch',
      title: 'Brunch mit Lena',
      date: isoDaysFromToday(2),
      kind: 'meetup',
      scope: PERSON_LENA
    }
  ]
}

function todos(): Todo[] {
  return [
    {
      id: 'todo_repay_max',
      title: 'Geld an Max zurückzahlen',
      notes: 'Er hat das Mittagessen ausgelegt.',
      status: 'open',
      scope: PERSON_MAX,
      priority: 'normal',
      dueDate: isoDaysFromToday(2)
    },
    {
      id: 'todo_gift_lena',
      title: 'Geschenk für Lena besorgen',
      notes: 'Keramik-Tasse aus der Kastanienallee.',
      status: 'open',
      scope: PERSON_LENA,
      priority: 'high',
      dueDate: isoDaysFromToday(4)
    },
    {
      id: 'todo_call_erika',
      title: 'Oma Erika anrufen',
      status: 'open',
      scope: PERSON_ERIKA,
      priority: 'normal'
    },
    {
      id: 'todo_study',
      title: 'Für die Zertifizierung lernen',
      status: 'open',
      scope: 'me',
      priority: 'high',
      dueDate: isoDaysFromToday(8)
    }
  ]
}

function dumps(): Dump[] {
  return [
    {
      id: DUMP_1,
      createdAt: isoTimestampDaysAgo(3),
      rawText:
        'Hatte heute einen schönen Brunch mit Lena im Café Nord. Sie hat viel über ihr Großprojekt erzählt, ist ziemlich gestresst aber gut drauf. Ihr Geburtstag ist auch bald.',
      processed: true
    },
    {
      id: DUMP_2,
      createdAt: isoTimestampDaysAgo(4),
      rawText:
        'Kurzes Mittagessen mit Max. Er hat bezahlt, ich schulde ihm noch fürs Essen. Außerdem hat er erzählt, dass er bald sein Gehalt neu verhandelt.',
      processed: true
    }
  ]
}

function suggestions(): Suggestion[] {
  // One pending suggestion so the inbox is not empty on first load.
  return [
    {
      id: 'sugg_seed_1',
      type: 'todo',
      title: 'Aufgabe: Oma Erika eine Karte schreiben',
      rationale: 'Du wolltest dich wieder öfter bei ihr melden.',
      payload: {
        title: 'Oma Erika eine Karte schreiben',
        scope: PERSON_ERIKA,
        priority: 'low'
      },
      personId: PERSON_ERIKA,
      status: 'pending',
      createdAt: isoTimestampDaysAgo(1)
    }
  ]
}

// Backfilled provenance for the seed data so existing entries are traceable
// to a transcription on first load (mirrors what acceptSuggestion writes).
function changeLog(): ChangeLogEntry[] {
  return [
    // --- From DUMP_1: Brunch mit Lena ---
    {
      id: 'change_seed_meeting_lena',
      scope: PERSON_LENA,
      entityType: 'meeting',
      entityId: 'meeting_1',
      action: 'created',
      title: 'Begegnung: Brunch mit Lena',
      reason: 'Du hast von einem schönen Brunch im Café Nord erzählt.',
      changes: [
        { label: 'Titel', after: 'Brunch mit Lena' },
        { label: 'Datum', after: formatDate(isoDaysFromToday(-3)) },
        { label: 'Zusammenfassung', after: 'Langer Brunch im Café Nord. Sie hat von ihrem Projektstress erzählt, war aber gut gelaunt.' }
      ],
      sourceDumpId: DUMP_1,
      createdAt: isoTimestampDaysAgo(3)
    },
    {
      id: 'change_seed_summary_lena',
      scope: PERSON_LENA,
      entityType: 'summary',
      entityId: PERSON_LENA,
      action: 'updated',
      title: 'Zusammenfassung aktualisiert',
      reason: 'Lena ist wegen ihres Großprojekts gestresst, war aber gut gelaunt.',
      changes: [
        {
          label: 'Zusammenfassung',
          before: 'Beste Freundin seit dem Studium. Arbeitet als Architektin.',
          after: 'Beste Freundin seit dem Studium. Arbeitet als Architektin, gerade viel Stress mit einem Großprojekt. Wir treffen uns meist zum Brunch am Wochenende.'
        }
      ],
      sourceDumpId: DUMP_1,
      createdAt: isoTimestampDaysAgo(3)
    },
    {
      id: 'change_seed_note_lena_gift',
      scope: PERSON_LENA,
      entityType: 'note',
      entityId: 'note_lena_gift',
      action: 'created',
      title: 'Geschenkidee festgehalten',
      reason: 'Ihr Geburtstag steht bald an – du wolltest ihr die Keramik-Tasse schenken.',
      changes: [
        { label: 'Geschenkidee', after: 'Wünscht sich die Keramik-Tasse aus dem Laden in der Kastanienallee.' }
      ],
      sourceDumpId: DUMP_1,
      createdAt: isoTimestampDaysAgo(3)
    },
    {
      id: 'change_seed_todo_gift_lena',
      scope: PERSON_LENA,
      entityType: 'todo',
      entityId: 'todo_gift_lena',
      action: 'created',
      title: 'Aufgabe: Geschenk für Lena besorgen',
      reason: 'Damit du das Geschenk rechtzeitig vor ihrem Geburtstag hast.',
      changes: [
        { label: 'Aufgabe', after: 'Geschenk für Lena besorgen' },
        { label: 'Fällig', after: formatDate(isoDaysFromToday(4)) }
      ],
      sourceDumpId: DUMP_1,
      createdAt: isoTimestampDaysAgo(3)
    },
    // --- From DUMP_2: Mittagessen mit Max ---
    {
      id: 'change_seed_meeting_max',
      scope: PERSON_MAX,
      entityType: 'meeting',
      entityId: 'meeting_2',
      action: 'created',
      title: 'Begegnung: Mittagessen mit Max',
      reason: 'Du hast von einem kurzen Mittagessen mit Max berichtet.',
      changes: [
        { label: 'Titel', after: 'Mittagessen mit Max' },
        { label: 'Datum', after: formatDate(isoDaysFromToday(-4)) },
        { label: 'Zusammenfassung', after: 'Schnelles Mittagessen, Max hat ausgelegt. Über das anstehende Release gesprochen.' }
      ],
      sourceDumpId: DUMP_2,
      createdAt: isoTimestampDaysAgo(4)
    },
    {
      id: 'change_seed_note_max_loop',
      scope: PERSON_MAX,
      entityType: 'note',
      entityId: 'note_max_loop',
      action: 'created',
      title: 'Offener Punkt festgehalten',
      reason: 'Max hat das Essen ausgelegt – du schuldest ihm noch das Geld.',
      changes: [
        { label: 'Offener Punkt', after: 'Hat mir 50€ fürs Mittagessen ausgelegt.' }
      ],
      sourceDumpId: DUMP_2,
      createdAt: isoTimestampDaysAgo(4)
    },
    {
      id: 'change_seed_todo_repay_max',
      scope: PERSON_MAX,
      entityType: 'todo',
      entityId: 'todo_repay_max',
      action: 'created',
      title: 'Aufgabe: Geld an Max zurückzahlen',
      reason: 'Du wolltest den offenen Betrag fürs Mittagessen ausgleichen.',
      changes: [
        { label: 'Aufgabe', after: 'Geld an Max zurückzahlen' },
        { label: 'Fällig', after: formatDate(isoDaysFromToday(2)) }
      ],
      sourceDumpId: DUMP_2,
      createdAt: isoTimestampDaysAgo(4)
    },
    {
      id: 'change_seed_cal_max_salary',
      scope: PERSON_MAX,
      entityType: 'calendar',
      entityId: 'cal_max_salary',
      action: 'created',
      title: 'Kalendereintrag: Gehaltsverhandlung von Max',
      reason: 'Max erzählte, dass er bald sein Gehalt neu verhandelt.',
      changes: [
        { label: 'Titel', after: 'Gehaltsverhandlung von Max' },
        { label: 'Art', after: 'Meilenstein' },
        { label: 'Datum', after: formatDate(isoDaysFromToday(14)) }
      ],
      sourceDumpId: DUMP_2,
      createdAt: isoTimestampDaysAgo(4)
    }
  ]
}

// Persisted agent conversations per dump, so the transcription page can show
// the full chat that produced the changes.
function messages(): ChatMessage[] {
  return [
    {
      id: 'msg_seed_1_user',
      role: 'user',
      content:
        'Hatte heute einen schönen Brunch mit Lena im Café Nord. Sie hat viel über ihr Großprojekt erzählt, ist ziemlich gestresst aber gut drauf. Ihr Geburtstag ist auch bald.',
      suggestionIds: [],
      dumpId: DUMP_1,
      createdAt: isoTimestampDaysAgo(3)
    },
    {
      id: 'msg_seed_1_assistant',
      role: 'assistant',
      content:
        'Ich habe eine Begegnung mit Lena notiert und ihre Zusammenfassung aktualisiert. Den nahenden Geburtstag merke ich vor und habe eine Geschenkidee festgehalten. Schau dir meine Vorschläge an und übernimm, was passt.',
      suggestionIds: [],
      dumpId: DUMP_1,
      createdAt: isoTimestampDaysAgo(3)
    },
    {
      id: 'msg_seed_2_user',
      role: 'user',
      content:
        'Kurzes Mittagessen mit Max. Er hat bezahlt, ich schulde ihm noch fürs Essen. Außerdem hat er erzählt, dass er bald sein Gehalt neu verhandelt.',
      suggestionIds: [],
      dumpId: DUMP_2,
      createdAt: isoTimestampDaysAgo(4)
    },
    {
      id: 'msg_seed_2_assistant',
      role: 'assistant',
      content:
        'Ich habe die Begegnung mit Max notiert, einen offenen Punkt fürs Zurückzahlen vermerkt und seine Gehaltsverhandlung vorgemerkt. Soll ich dich am Tag davor daran erinnern?',
      suggestionIds: [],
      dumpId: DUMP_2,
      createdAt: isoTimestampDaysAgo(4)
    }
  ]
}

export function createSeedSnapshot(): DiarySnapshot {
  return {
    people: people(),
    meetings: meetings(),
    calendar: calendar(),
    todos: todos(),
    dumps: dumps(),
    suggestions: suggestions(),
    changeLog: changeLog(),
    messages: messages()
  }
}

export const seedPersonIds = {
  lena: PERSON_LENA,
  max: PERSON_MAX,
  erika: PERSON_ERIKA,
  tom: PERSON_TOM
}
