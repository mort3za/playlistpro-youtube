<script setup lang="ts">
import { ref } from 'vue'
import { t, type Key } from '@/shared/i18n'
import Icon from '@/shared/SvgIcon.vue'
import type { IconName } from '@/shared/icons'

const repo = 'https://github.com/mort3za/playlistpro-youtube'

const helps: { label: Key; icon: IconName }[] = [
  { label: 'donate.features', icon: 'sparkles' },
  { label: 'donate.youtube', icon: 'refresh' },
  { label: 'donate.bugs', icon: 'wrench' },
]

const tileClass =
  'group relative flex flex-col gap-2 rounded-lg bg-panel p-4 text-start text-sm transition-colors outline-none hover:bg-fg/10 focus-visible:ring-2 focus-visible:ring-accent'

const copied = ref(false)
async function copyLink() {
  await navigator.clipboard.writeText(repo)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>

<template>
  <div class="max-w-2xl space-y-10">
    <section
      class="relative overflow-hidden rounded-xl border border-accent/25 bg-linear-to-br from-accent/20 via-accent/5 to-transparent p-5 sm:p-8"
    >
      <Icon
        name="heart"
        fill
        class="pointer-events-none absolute -end-6 -top-6 size-48 rotate-12 text-accent/10"
        stroke="none"
      />
      <div class="relative space-y-4">
        <h1 class="text-3xl font-semibold">{{ t('donate.title') }}</h1>
        <p class="max-w-md text-neutral-300">{{ t('donate.intro') }}</p>
        <div class="flex flex-wrap items-center gap-4 pt-2">
          <a
            href="https://github.com/sponsors/mort3za"
            target="_blank"
            class="group inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 font-medium text-white shadow-lg shadow-accent/20 transition outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <Icon
              name="heart"
              fill
              stroke="none"
              class="size-5 transition-transform group-hover:scale-125"
            />
            {{ t('donate.sponsor') }}
          </a>
          <span class="flex items-center gap-1.5 text-sm text-neutral-400">
            <Icon name="github" class="size-4" />
            {{ t('donate.monthly') }}
          </span>
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-lg font-medium">{{ t('donate.paysFor') }}</h2>
      <div class="grid gap-3 sm:grid-cols-3">
        <div v-for="item in helps" :key="item.label" class="flex items-center gap-3 text-sm">
          <span
            class="grid size-9 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"
          >
            <Icon :name="item.icon" class="size-5" />
          </span>
          {{ t(item.label) }}
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="text-lg font-medium">{{ t('donate.otherWays') }}</h2>
      <p class="text-sm text-neutral-400">{{ t('donate.noMoney') }}</p>
      <div class="grid gap-3 sm:grid-cols-3">
        <a :href="repo" target="_blank" :class="tileClass">
          <Icon
            name="star"
            class="size-5 text-neutral-400 transition-colors group-hover:text-yellow-500"
          />
          <span class="font-medium">{{ t('donate.star') }}</span>
          <span class="text-neutral-400">{{ t('donate.starHint') }}</span>
          <Icon
            name="external"
            class="absolute end-4 top-4 size-4 text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 rtl:-scale-x-100"
          />
        </a>
        <a :href="`${repo}/issues/new`" target="_blank" :class="tileClass">
          <Icon name="bug" class="size-5 text-neutral-400 transition-colors group-hover:text-fg" />
          <span class="font-medium">{{ t('donate.report') }}</span>
          <span class="text-neutral-400">{{ t('donate.reportHint') }}</span>
          <Icon
            name="external"
            class="absolute end-4 top-4 size-4 text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 rtl:-scale-x-100"
          />
        </a>
        <button :class="tileClass" @click="copyLink">
          <Icon
            :name="copied ? 'check' : 'link'"
            class="size-5 transition-colors"
            :class="copied ? 'text-emerald-500' : 'text-neutral-400 group-hover:text-fg'"
          />
          <span class="font-medium">{{ t('donate.tell') }}</span>
          <span :class="copied ? 'text-emerald-500' : 'text-neutral-400'">
            {{ copied ? t('donate.copied') : t('donate.copy') }}
          </span>
        </button>
      </div>
    </section>
  </div>
</template>
