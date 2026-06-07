<script setup lang="ts">
import { computed } from 'vue'
import type { Person } from '~/types'
import { relationshipTypeLabels } from '~/constants/labels'
import { initials } from '~/utils/text'
import { daysBetween, daysUntilNextBirthday } from '~/utils/date'

const props = defineProps<{
  person: Person
}>()

const needsReconnect = computed(() => {
  if (!props.person.lastInteractionAt) return false
  return daysBetween(props.person.lastInteractionAt) >= props.person.contactIntervalDays
})

const birthdaySoon = computed(() =>
  props.person.birthday != null && daysUntilNextBirthday(props.person.birthday) <= 14
)
</script>

<template>
  <NuxtLink
    :to="`/people/${person.id}`"
    class="flex gap-3 rounded-xl border border-default bg-default p-4 transition hover:border-primary/40 hover:bg-elevated/40"
  >
    <UAvatar
      :text="initials(person.name)"
      :src="person.avatar"
      size="lg"
    />
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-2">
        <p class="truncate font-semibold text-highlighted">
          {{ person.name }}
        </p>
        <UBadge
          :label="relationshipTypeLabels[person.relationshipType]"
          color="neutral"
          variant="subtle"
          size="sm"
        />
      </div>
      <p class="mt-1 line-clamp-2 text-sm text-muted">
        {{ person.summary || 'Noch keine Zusammenfassung.' }}
      </p>
      <div class="mt-2 flex flex-wrap gap-1.5">
        <UBadge
          v-if="needsReconnect"
          label="Melde dich"
          icon="i-lucide-heart-handshake"
          color="warning"
          variant="subtle"
          size="sm"
        />
        <UBadge
          v-if="birthdaySoon"
          label="Geburtstag bald"
          icon="i-lucide-cake"
          color="primary"
          variant="subtle"
          size="sm"
        />
      </div>
    </div>
  </NuxtLink>
</template>
