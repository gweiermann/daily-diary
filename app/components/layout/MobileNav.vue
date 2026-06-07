<script setup lang="ts">
import { mobileNavLeft, mobileNavRight } from '~/constants/navigation'

const route = useRoute()

function isActive(to: string): boolean {
  if (to === '/') return route.path === '/'
  return route.path.startsWith(to)
}
</script>

<template>
  <nav class="fixed inset-x-0 bottom-0 z-30 border-t border-default bg-default/90 backdrop-blur">
    <div class="mx-auto flex max-w-md items-end justify-between px-4 pb-[env(safe-area-inset-bottom)]">
      <NuxtLink
        v-for="item in mobileNavLeft"
        :key="item.key"
        :to="item.to"
        class="flex flex-1 flex-col items-center gap-1 py-2 text-xs"
        :class="isActive(item.to) ? 'text-primary' : 'text-muted'"
      >
        <UIcon
          :name="item.icon"
          class="size-5"
        />
        <span>{{ item.label }}</span>
      </NuxtLink>

      <div class="flex flex-1 justify-center">
        <RecordButton variant="fab" />
      </div>

      <NuxtLink
        v-for="item in mobileNavRight"
        :key="item.key"
        :to="item.to"
        class="flex flex-1 flex-col items-center gap-1 py-2 text-xs"
        :class="isActive(item.to) ? 'text-primary' : 'text-muted'"
      >
        <UIcon
          :name="item.icon"
          class="size-5"
        />
        <span>{{ item.label }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>
