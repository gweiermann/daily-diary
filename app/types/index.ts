// Core domain types for the AI diary app.
// All identifiers and enum string values are English so the app can be
// translated later. German display strings live in app/constants/labels.ts.

export type ID = string

/** Scope of an entry: either the user themselves or a specific person. */
export type Scope = 'me' | (string & {})

export const SELF_SCOPE = 'me' as const

export type RelationshipType
  = | 'friend'
    | 'colleague'
    | 'family'
    | 'partner'
    | 'acquaintance'
    | 'other'

export type PersonLinkType
  = | 'partner'
    | 'spouse'
    | 'parent'
    | 'child'
    | 'sibling'
    | 'friend'
    | 'colleague'
    | 'other'

export type PersonNoteCategory = 'general' | 'gift_idea' | 'interest' | 'open_loop'

export type Priority = 'low' | 'normal' | 'high'

export type CalendarEntryKind
  = | 'appointment'
    | 'milestone'
    | 'birthday'
    | 'meetup'
    | 'invitation'

export type TodoStatus = 'suggested' | 'open' | 'done'

/**
 * Closeness on a 1-5 scale. Higher means a closer relationship, which
 * (together with contactIntervalDays) drives the reconnect nudges.
 */
export type Closeness = 1 | 2 | 3 | 4 | 5

/** Generic fact holder, e.g. "married" with a date, job, hometown, ... */
export interface PersonAttribute {
  id: ID
  label: string
  value: string
  /** Optional ISO date string for date-like attributes (e.g. marriage date). */
  date?: string
}

/** Typed relationship to another person, e.g. "husband", "child". */
export interface PersonLink {
  id: ID
  targetPersonId: ID
  type: PersonLinkType
  /** Optional free-text label shown to the user (e.g. "Ehemann"). */
  label?: string
}

/**
 * Generic holder for contextual notes such as gift ideas. Notes can surface
 * contextually (e.g. when a birthday is near via relatedDate) and soft-hide
 * afterwards by toggling `active`.
 */
export interface PersonNote {
  id: ID
  text: string
  category: PersonNoteCategory
  priority: Priority
  /** Optional ISO date this note is relevant around (e.g. a birthday). */
  relatedDate?: string
  active: boolean
  createdAt: string
}

export interface Person {
  id: ID
  name: string
  /** Optional avatar URL. When omitted the UI falls back to initials. */
  avatar?: string
  relationshipType: RelationshipType
  /** Prominent, human-readable summary of the current relation/situation. */
  summary: string
  /** Optional ISO birthday string (YYYY-MM-DD). */
  birthday?: string
  closeness: Closeness
  /** Configurable reconnect cadence in days (agent-suggestable, user-editable). */
  contactIntervalDays: number
  /** ISO timestamp of the last logged interaction. */
  lastInteractionAt?: string
  attributes: PersonAttribute[]
  links: PersonLink[]
  notes: PersonNote[]
  createdAt: string
}

/** A meetup / encounter, derived from a dump. */
export interface Meeting {
  id: ID
  /** People involved. Empty for self-only entries. */
  personIds: ID[]
  /** ISO date string. */
  date: string
  title: string
  summary: string
  /** Sentiment from -2 (very negative) to 2 (very positive). */
  sentiment: number
  sourceDumpId?: ID
}

export interface CalendarEntry {
  id: ID
  title: string
  /** ISO date string. */
  date: string
  kind: CalendarEntryKind
  scope: Scope
  notes?: string
  sourceDumpId?: ID
}

export interface Todo {
  id: ID
  title: string
  /** Free-text notes. Intentionally no money/amount tracking. */
  notes?: string
  status: TodoStatus
  /** Optional ISO due date string. */
  dueDate?: string
  scope: Scope
  priority: Priority
  sourceDumpId?: ID
}

/** A raw voice/text dump captured by the user. */
export interface Dump {
  id: ID
  createdAt: string
  rawText: string
  processed: boolean
}

export type SuggestionType
  = | 'person'
    | 'meeting'
    | 'calendar'
    | 'todo'
    | 'note'
    | 'summary_update'
    | 'attribute'
    | 'link'

/**
 * A proposed change emitted by the agent. The `payload` is a partial of the
 * target entity; accepting a suggestion writes it to the repository.
 */
export interface Suggestion<T = Record<string, unknown>> {
  id: ID
  type: SuggestionType
  /** Human-readable title for the suggestion card. */
  title: string
  /** Why the agent proposed this (shown as supporting text). */
  rationale?: string
  /** Partial entity data used to create/update the target. */
  payload: T
  /** Optional person this suggestion relates to. */
  personId?: ID
  status: 'pending' | 'accepted' | 'rejected'
  sourceDumpId?: ID
  createdAt: string
}

export type ChatRole = 'user' | 'assistant'

export interface ChatMessage {
  id: ID
  role: ChatRole
  content: string
  /** Suggestions attached to an assistant message. */
  suggestionIds: ID[]
  /** Dump (transcription) this message belongs to, linking a chat to a recording. */
  dumpId?: ID
  createdAt: string
}

/** Result returned by the (mocked) agent when processing a dump. */
export interface AgentResult {
  reply: string
  /** Optional follow-up questions the agent wants to ask. */
  questions: string[]
  suggestions: Suggestion[]
}

export type ChangeAction = 'created' | 'updated' | 'deleted'

/**
 * A single field-level change. For `created`/`deleted` only one side is set;
 * for `updated` both `before` and `after` describe the transition.
 */
export interface ChangeField {
  label: string
  before?: string
  after?: string
}

export type ChangeEntityType
  = | 'person'
    | 'meeting'
    | 'calendar'
    | 'todo'
    | 'note'
    | 'attribute'
    | 'link'
    | 'summary'

/**
 * Provenance record: every change made to a person (or the self scope) is
 * logged so it can be traced back to the decision (`reason`) and the
 * transcription (`sourceDumpId`) that triggered it.
 */
export interface ChangeLogEntry {
  id: ID
  /** Person this change relates to, or `'me'` for the self scope. */
  scope: Scope
  entityType: ChangeEntityType
  /** Id of the affected entity (note/meeting/todo/...; person id for `summary`). */
  entityId: ID
  action: ChangeAction
  /** Short human-readable description of the change. */
  title: string
  /** Why the change was made (typically a suggestion's rationale). */
  reason?: string
  /** Field-level details: created values, or before -> after for updates. */
  changes?: ChangeField[]
  /** Link to the transcription (dump) that triggered the change. */
  sourceDumpId?: ID
  /** Originating suggestion, when the change came from the inbox. */
  sourceSuggestionId?: ID
  createdAt: string
}

/** A single item in the today/upcoming briefing. */
export interface BriefingItem {
  id: ID
  kind: 'reconnect' | 'birthday' | 'calendar' | 'todo' | 'gift_idea'
  title: string
  description?: string
  /** Optional ISO date this item refers to. */
  date?: string
  personId?: ID
  priority: Priority
}
