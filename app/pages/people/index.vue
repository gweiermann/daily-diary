<script setup lang="ts">
import { ref } from 'vue'
import { ui } from '~/constants/labels'
import { usePeople } from '~/composables/usePeople'

const { searchPeople, isReady } = usePeople()
const query = ref('')
const results = searchPeople(query)
</script>

<template>
  <PageContainer
    :title="ui.nav.people"
    subtitle="Alle Menschen in deinem Leben"
  >
    <div class="mb-4">
      <UInput
        v-model="query"
        icon="i-lucide-search"
        :placeholder="ui.common.search"
        size="lg"
        class="w-full"
      />
    </div>

    <div
      v-if="!isReady"
      class="flex flex-col gap-3"
    >
      <USkeleton
        v-for="i in 4"
        :key="i"
        class="h-24 w-full rounded-xl"
      />
    </div>

    <div
      v-else-if="results.length"
      class="flex flex-col gap-3"
    >
      <PersonCard
        v-for="person in results"
        :key="person.id"
        :person="person"
      />
    </div>

    <EmptyState
      v-else
      icon="i-lucide-users"
      title="Keine Personen gefunden"
      description="Nimm einen Eintrag auf und erwähne eine Person – ich lege sie für dich an."
    />
  </PageContainer>
</template>
