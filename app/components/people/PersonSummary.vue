<script setup lang="ts">
import { computed } from 'vue'
import type { Person, PersonLink } from '~/types'
import {
  closenessLabels,
  personLinkTypeLabels,
  personNoteCategoryLabels,
  relationshipTypeLabels,
  ui
} from '~/constants/labels'
import { initials } from '~/utils/text'
import { daysBetween, daysUntilNextBirthday, formatDate, formatRelativeDay } from '~/utils/date'
import { useChangeLog } from '~/composables/useChangeLog'

const props = defineProps<{
  person: Person
  linkedPeople?: { link: PersonLink, person?: Person }[]
  averageSentiment?: number | null
}>()

const emit = defineEmits<{
  update: [patch: Partial<Person>]
}>()

const { forEntity, openForEntity } = useChangeLog()

function noteTraceable(id: string): boolean {
  return Boolean(forEntity('note', id))
}

function attrTraceable(id: string): boolean {
  return Boolean(forEntity('attribute', id))
}

const reconnectDays = computed(() => {
  if (!props.person.lastInteractionAt) return null
  return daysBetween(props.person.lastInteractionAt)
})

const needsReconnect = computed(() =>
  reconnectDays.value != null && reconnectDays.value >= props.person.contactIntervalDays
)

const birthdayInDays = computed(() =>
  props.person.birthday != null ? daysUntilNextBirthday(props.person.birthday) : null
)

const activeNotes = computed(() => props.person.notes.filter(n => n.active))

// Gift ideas surface only when a birthday is within 21 days.
function isNoteSurfaced(category: string): boolean {
  if (category !== 'gift_idea') return true
  return birthdayInDays.value != null && birthdayInDays.value <= 21
}

const sentimentMeta = computed(() => {
  const value = props.averageSentiment
  if (value == null) return null
  if (value >= 1) return { label: 'Überwiegend positiv', icon: 'i-lucide-trending-up', color: 'text-success' }
  if (value <= -1) return { label: 'Eher angespannt', icon: 'i-lucide-trending-down', color: 'text-error' }
  return { label: 'Neutral', icon: 'i-lucide-minus', color: 'text-muted' }
})

function setCloseness(value: number) {
  emit('update', { closeness: value as Person['closeness'] })
}

function setInterval(value: number) {
  emit('update', { contactIntervalDays: value })
}
</script>

<template>
  <UCard :ui="{ body: 'flex flex-col gap-4' }">
    <div class="flex items-start gap-4">
      <UAvatar
        :text="initials(person.name)"
        :src="person.avatar"
        size="xl"
      />
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <h1 class="text-xl font-semibold text-highlighted">
            {{ person.name }}
          </h1>
          <UBadge
            :label="relationshipTypeLabels[person.relationshipType]"
            color="primary"
            variant="subtle"
          />
        </div>
        <p class="mt-1 text-sm text-muted">
          <template v-if="person.lastInteractionAt">
            Zuletzt Kontakt {{ formatRelativeDay(person.lastInteractionAt) }}
          </template>
          <template v-else>
            Noch kein Kontakt erfasst
          </template>
        </p>
      </div>
    </div>

    <p class="text-default">
      {{ person.summary || 'Noch keine Zusammenfassung. Erzähl mir mehr über diese Person.' }}
    </p>

    <div
      v-if="needsReconnect"
      class="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-sm text-warning"
    >
      <UIcon
        name="i-lucide-heart-handshake"
        class="mt-0.5 size-4 shrink-0"
      />
      <span>
        Seit {{ reconnectDays }} Tagen kein Kontakt – Zeit, dich wieder zu melden.
      </span>
    </div>

    <!-- Closeness + contact interval (both editable) -->
    <div class="grid gap-3 sm:grid-cols-2">
      <div class="rounded-lg border border-default p-3">
        <p class="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
          Nähe
        </p>
        <div class="flex items-center gap-1.5">
          <button
            v-for="value in 5"
            :key="value"
            type="button"
            :aria-label="`Nähe ${value}`"
            @click="setCloseness(value)"
          >
            <UIcon
              :name="value <= person.closeness ? 'i-lucide-heart' : 'i-lucide-heart'"
              class="size-5 transition"
              :class="value <= person.closeness ? 'text-primary' : 'text-muted/30'"
            />
          </button>
          <span class="ml-2 text-sm text-muted">{{ closenessLabels[person.closeness] }}</span>
        </div>
      </div>

      <div class="rounded-lg border border-default p-3">
        <p class="mb-2 text-xs font-medium uppercase tracking-wide text-muted">
          Kontakt-Intervall
        </p>
        <div class="flex items-center gap-2">
          <UInputNumber
            :model-value="person.contactIntervalDays"
            :min="1"
            :max="365"
            size="sm"
            class="w-28"
            @update:model-value="setInterval($event)"
          />
          <span class="text-sm text-muted">Tage</span>
        </div>
      </div>
    </div>

    <!-- Sentiment trend -->
    <div
      v-if="sentimentMeta"
      class="flex items-center gap-2 text-sm"
    >
      <UIcon
        :name="sentimentMeta.icon"
        class="size-4"
        :class="sentimentMeta.color"
      />
      <span class="text-muted">Stimmung der Begegnungen:</span>
      <span :class="sentimentMeta.color">{{ sentimentMeta.label }}</span>
    </div>

    <!-- Key facts -->
    <div
      v-if="person.birthday || person.attributes.length"
      class="flex flex-wrap gap-2"
    >
      <UBadge
        v-if="person.birthday"
        :label="`Geburtstag: ${formatDate(person.birthday)}`"
        icon="i-lucide-cake"
        color="neutral"
        variant="subtle"
      />
      <UBadge
        v-for="attr in person.attributes"
        :key="attr.id"
        :label="`${attr.label}: ${attr.value}${attr.date ? ' (' + formatDate(attr.date) + ')' : ''}`"
        :icon="attrTraceable(attr.id) ? 'i-lucide-history' : undefined"
        :class="attrTraceable(attr.id) ? 'cursor-pointer transition hover:bg-elevated' : ''"
        color="neutral"
        variant="subtle"
        @click="attrTraceable(attr.id) && openForEntity('attribute', attr.id)"
      />
    </div>

    <!-- Linked people -->
    <div
      v-if="linkedPeople?.length"
      class="flex flex-col gap-2"
    >
      <p class="text-xs font-medium uppercase tracking-wide text-muted">
        Verknüpfte Personen
      </p>
      <div class="flex flex-wrap gap-2">
        <component
          :is="entry.person ? resolveComponent('NuxtLink') : 'span'"
          v-for="entry in linkedPeople"
          :key="entry.link.id"
          :to="entry.person ? `/people/${entry.person.id}` : undefined"
          class="inline-flex items-center gap-1.5 rounded-full border border-default px-3 py-1 text-sm transition hover:bg-elevated"
        >
          <UIcon
            name="i-lucide-link"
            class="size-3.5 text-muted"
          />
          <span>{{ entry.person?.name ?? entry.link.label ?? 'Unbekannt' }}</span>
          <span class="text-xs text-muted">· {{ entry.link.label ?? personLinkTypeLabels[entry.link.type] }}</span>
        </component>
      </div>
    </div>

    <!-- Contextual notes (gift ideas surface near birthdays) -->
    <div
      v-if="activeNotes.length"
      class="flex flex-col gap-2"
    >
      <p class="text-xs font-medium uppercase tracking-wide text-muted">
        Notizen & Ideen
      </p>
      <div
        v-for="note in activeNotes"
        :key="note.id"
        class="flex items-start gap-2 rounded-lg border border-default p-2.5 text-sm transition"
        :class="[
          isNoteSurfaced(note.category) ? '' : 'opacity-50',
          noteTraceable(note.id) ? 'cursor-pointer hover:bg-elevated' : ''
        ]"
        :role="noteTraceable(note.id) ? 'button' : undefined"
        :title="noteTraceable(note.id) ? ui.trace.sourceHint : undefined"
        @click="noteTraceable(note.id) && openForEntity('note', note.id)"
      >
        <UIcon
          :name="note.category === 'gift_idea' ? 'i-lucide-gift' : 'i-lucide-sticky-note'"
          class="mt-0.5 size-4 shrink-0 text-primary"
        />
        <div class="min-w-0 flex-1">
          <p class="text-default">
            {{ note.text }}
          </p>
          <span class="text-xs text-muted">
            {{ personNoteCategoryLabels[note.category] }}
            <template v-if="note.category === 'gift_idea' && !isNoteSurfaced(note.category)"> · ruht bis zum Geburtstag</template>
          </span>
        </div>
        <UIcon
          v-if="noteTraceable(note.id)"
          name="i-lucide-history"
          class="mt-0.5 size-4 shrink-0 text-muted"
        />
      </div>
    </div>
  </UCard>
</template>
