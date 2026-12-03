<script setup lang="ts">
import { t } from '@/shared/i18n'

// Open source code that ships in the extension. Copyright lines stay in English: they are
// legal text. The full license texts are in THIRD_PARTY_LICENSES.txt.
const software = [
  {
    name: 'Vue',
    url: 'https://vuejs.org',
    license: 'MIT',
    copyright: 'Copyright (c) 2018-present, Yuxi (Evan) You',
  },
  {
    name: 'Vue Router',
    url: 'https://router.vuejs.org',
    license: 'MIT',
    copyright: 'Copyright (c) 2019-present Eduardo San Martin Morote',
  },
  {
    name: 'Tailwind CSS',
    url: 'https://tailwindcss.com',
    license: 'MIT',
    copyright: 'Copyright (c) Tailwind Labs, Inc.',
  },
  {
    name: 'Lucide',
    url: 'https://lucide.dev',
    license: 'ISC',
    copyright: 'Copyright (c) Lucide Contributors 2022, portions Cole Bemis 2013-2022 (Feather)',
  },
]
</script>

<template>
  <div class="max-w-2xl space-y-8">
    <h1 class="text-2xl font-semibold">{{ t('nav.credits') }}</h1>
    <p class="text-sm text-neutral-400">{{ t('credits.intro') }}</p>

    <section class="space-y-3">
      <h2 class="text-lg font-medium">{{ t('credits.software') }}</h2>
      <div v-for="item in software" :key="item.name" class="rounded bg-panel p-3 text-sm">
        <div class="flex items-baseline justify-between gap-3">
          <a :href="item.url" target="_blank" class="font-medium hover:underline">{{
            item.name
          }}</a>
          <span class="text-xs text-neutral-400">{{
            t('credits.license', { license: item.license })
          }}</span>
        </div>
        <div class="text-neutral-400">{{ item.copyright }}</div>
      </div>
    </section>

    <section class="space-y-2">
      <h2 class="text-lg font-medium">{{ t('credits.notAffiliated') }}</h2>
      <p class="text-sm text-neutral-400">{{ t('credits.notAffiliatedText') }}</p>
    </section>
  </div>
</template>
