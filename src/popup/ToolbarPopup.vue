<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { APP_URL, openAppPage } from '@/shared/app-page'
import { formatNumber, t } from '@/shared/i18n'
import Icon from '@/shared/SvgIcon.vue'
import { navLinks } from '@/shared/nav'
import { watchUrl } from '@/shared/playlist'
import { saveNow, useSettings } from '@/shared/settings'
import {
  getPlaylists,
  getProgress,
  getWatched,
  onStorageKey,
  removePlaylist,
} from '@/shared/storage'
import type { Progress, SavedPlaylist, Watched } from '@/shared/types'
import PlaylistCard, { type PlaylistEntry } from './PlaylistCard.vue'

const { settings } = useSettings()
// The popup closes on any click outside it, before the usual save delay ends: save at once.
watch(settings, () => void saveNow(), { deep: true, flush: 'post' })
const on = computed(() => settings.value.enabled)
// Only Settings here. Credits and Donate are in the app sidebar.
const links = navLinks.filter((l) => l.to === '/settings')

const playlists = ref<Record<string, SavedPlaylist>>({})
const progress = ref<Record<string, Progress>>({})
const watched = ref<Watched>({})
const ready = ref(false)

async function refresh() {
  ;[playlists.value, progress.value, watched.value] = await Promise.all([
    getPlaylists(),
    getProgress(),
    getWatched(),
  ])
  ready.value = true
}
const stops: (() => void)[] = []
onMounted(() => {
  void refresh()
  for (const key of ['playlists', 'progress', 'watched'] as const) {
    stops.push(onStorageKey(key, refresh))
  }
})
onBeforeUnmount(() => stops.forEach((stop) => stop()))

/** Saved playlists, the last played first. */
const list = computed<PlaylistEntry[]>(() =>
  Object.values(playlists.value)
    .map((p) => {
      const last = progress.value[p.id]
      const done = new Set(p.videoIds.filter((id) => watched.value[id])).size
      const total = new Set(p.videoIds).size
      return { ...p, last, done, total, thumb: last?.videoId ?? p.videoIds[0] }
    })
    .sort((a, b) => (b.last?.at ?? b.savedAt) - (a.last?.at ?? a.savedAt)),
)

/** The popup shows this many playlists. "See all" opens the others in a dialog. */
const RECENT = 3
const recent = computed(() => list.value.slice(0, RECENT))
const allOpen = ref(false)
const closeButton = useTemplateRef('closeButton')
watch(allOpen, (open) => open && void nextTick(() => closeButton.value?.focus()))
// The last one removed in the dialog: nothing more to see there.
watch(
  () => list.value.length,
  (n) => n <= RECENT && (allOpen.value = false),
)

function continueUrl(p: SavedPlaylist): string {
  const last = progress.value[p.id]
  if (last) {
    return watchUrl(p.id, last.videoId, last.index, settings.value.resumeTime ? last.time : 0)
  }
  const first = p.videoIds[0]
  return first ? watchUrl(p.id, first, 1) : `https://www.youtube.com/playlist?list=${p.id}`
}

/** Open the URL in the active tab when it is a YouTube tab, else in a new tab. */
async function openUrl(url: string) {
  await saveNow()
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab?.id && tab.url?.startsWith('https://www.youtube.com/')) {
    await chrome.tabs.update(tab.id, { url })
  } else {
    await chrome.tabs.create({ url })
  }
  window.close()
}

async function openPage(path: string) {
  await saveNow()
  await openAppPage(path)
  window.close()
}

function remove(id: string) {
  const next = { ...playlists.value }
  delete next[id]
  playlists.value = next
  void removePlaylist(id)
}
</script>

<template>
  <div class="w-[340px] p-3 font-sans" :class="allOpen && 'min-h-[540px]'">
    <header class="mb-3 flex items-center gap-3 px-1">
      <img
        src="/icons/icon.svg"
        alt=""
        class="size-9 shrink-0 transition-[filter,opacity] duration-200"
        :class="!on && 'opacity-50 grayscale'"
      />
      <div class="min-w-0 flex-1 leading-tight">
        <div class="text-[15px] font-semibold">PlaylistPro</div>
        <div class="truncate text-xs text-neutral-400">
          {{ on ? t('popup.on') : t('popup.off') }}
        </div>
      </div>
      <button
        role="switch"
        :aria-checked="on"
        :aria-label="t('popup.switch')"
        :title="on ? t('popup.turnOff') : t('popup.turnOn')"
        class="relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 outline-none hover:ring-2 hover:ring-fg/15 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        :class="on ? 'bg-accent' : 'bg-fg/15'"
        @click="settings.enabled = !on"
      >
        <span
          class="absolute start-0.5 top-0.5 size-5 rounded-full bg-white shadow-sm shadow-black/30 transition-transform duration-200"
          :class="on && 'translate-x-5 rtl:-translate-x-5'"
        />
      </button>
    </header>

    <nav class="flex flex-col gap-0.5">
      <a
        v-for="link in links"
        :key="link.to"
        :href="`${APP_URL}#${link.to}`"
        class="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-neutral-300 outline-none hover:bg-panel hover:text-fg focus-visible:bg-panel focus-visible:text-fg"
        @click.prevent="openPage(link.to)"
      >
        <Icon :name="link.icon" class="size-5" />
        <span class="flex-1">{{ t(link.label) }}</span>
      </a>
    </nav>
    <hr class="my-2 border-fg/10" />

    <section>
      <h2 class="mb-1.5 px-1 text-xs font-medium tracking-wide text-neutral-400 uppercase">
        {{ t('popup.recent') }}
      </h2>
      <!-- min-h: the list does not jump in when the storage read ends. -->
      <div class="min-h-16 space-y-1">
        <PlaylistCard
          v-for="p in recent"
          :key="p.id"
          :p="p"
          :url="continueUrl(p)"
          @open="openUrl(continueUrl(p))"
          @remove="remove(p.id)"
        />
        <p
          v-if="ready && !list.length"
          class="rounded-lg border border-dashed border-fg/15 px-4 py-5 text-center text-sm text-neutral-400"
        >
          <Icon name="bookmark" class="mx-auto mb-2 size-5" />
          {{ t('popup.empty') }}
        </p>
      </div>
      <button
        v-if="list.length > RECENT"
        class="mt-1 flex w-full items-center justify-center gap-1.5 rounded-md py-2 text-sm text-neutral-300 outline-none hover:bg-panel hover:text-fg focus-visible:bg-panel focus-visible:text-fg"
        @click="allOpen = true"
      >
        {{ t('popup.seeAll', { n: list.length }) }}
      </button>
    </section>

    <div
      v-if="allOpen"
      class="fixed inset-0 z-50 flex flex-col bg-black/50 p-2"
      @click.self="allOpen = false"
      @keydown.esc="allOpen = false"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="all-title"
        class="flex min-h-0 flex-1 flex-col rounded-lg bg-surface shadow-xl shadow-black/40"
      >
        <div class="flex items-center gap-2 border-b border-fg/10 py-2 ps-3 pe-2">
          <h2 id="all-title" class="flex-1 text-sm font-semibold">
            {{ t('popup.saved') }}
            <span class="font-normal text-neutral-400 tabular-nums">{{
              formatNumber(list.length)
            }}</span>
          </h2>
          <button
            ref="closeButton"
            class="grid size-7 place-items-center rounded-md text-neutral-400 outline-none hover:bg-fg/10 hover:text-fg focus-visible:bg-fg/10 focus-visible:text-fg"
            :title="t('common.closeEsc')"
            :aria-label="t('common.close')"
            @click="allOpen = false"
          >
            <Icon name="close" class="size-4" />
          </button>
        </div>
        <div class="min-h-0 flex-1 space-y-1 overflow-y-auto p-1.5">
          <PlaylistCard
            v-for="p in list"
            :key="p.id"
            :p="p"
            :url="continueUrl(p)"
            @open="openUrl(continueUrl(p))"
            @remove="remove(p.id)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
