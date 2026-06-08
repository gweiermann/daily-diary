<script setup lang="ts">
import { ui } from '~/constants/labels'

useHead({
  htmlAttrs: { lang: 'de' },
  link: [{ rel: 'icon', href: '/favicon.ico' }]
})

useSeoMeta({
  title: `${ui.appName} – ${ui.appTagline}`,
  description: 'Sprich, was passiert ist. Dein KI-Tagebuch organisiert Personen, Termine und Aufgaben automatisch.'
})
</script>

<template>
  <UApp>
    <div class="flex min-h-screen bg-default text-default">
      <AppSidebar class="hidden lg:flex" />

      <div class="flex min-w-0 flex-1 flex-col">
        <AppTopbar class="lg:hidden" />

        <main class="flex-1 pb-24 lg:pb-0">
          <NuxtPage />
        </main>
      </div>
    </div>

    <MobileNav class="lg:hidden" />

    <CaptureDrawer />
    <ChangeDetailDrawer />
  </UApp>
</template>
