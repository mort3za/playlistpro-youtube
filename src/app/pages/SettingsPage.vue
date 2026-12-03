<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { makeBackup, mergeBackup, readBackup } from '@/shared/backup'
import { formatNumber, t, type Key } from '@/shared/i18n'
import Icon from '@/shared/SvgIcon.vue'
import { useSettings } from '@/shared/settings'
import { clearWatched, getData, onStorageKey, setData } from '@/shared/storage'
import { SORTS, type Settings, type Sort } from '@/shared/types'

const { settings } = useSettings()

const card = 'space-y-4 rounded-lg bg-panel p-5'
const hint = 'text-sm text-neutral-400'
const button =
  'inline-flex items-center gap-2 rounded-md border border-fg/15 px-3 py-1.5 text-sm hover:border-fg/30 hover:bg-fg/5'

type Flag = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings]
const checks = (keys: Flag[]) => keys.map((key) => ({ key, label: `settings.${key}` as Key }))
const playback = checks(['followOrder', 'resumeTime'])
const list = checks(['hideWatched', 'showThumbnails'])

const sortLabels: Record<Sort, Key> = {
  playlist: 'sort.playlist',
  oldest: 'sort.oldest',
  newest: 'sort.newest',
  longest: 'sort.longest',
  shortest: 'sort.shortest',
}

// ---- data ----
const counts = ref({ watched: 0, playlists: 0 })
async function refreshCounts() {
  const data = await getData()
  counts.value = {
    watched: Object.keys(data.watched).length,
    playlists: Object.keys(data.playlists).length,
  }
}
const stops: (() => void)[] = []
onMounted(() => {
  void refreshCounts()
  stops.push(onStorageKey('watched', refreshCounts), onStorageKey('playlists', refreshCounts))
})
onBeforeUnmount(() => stops.forEach((stop) => stop()))

async function exportData() {
  const backup = makeBackup(await getData())
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `playlistpro-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}

const fileInput = useTemplateRef('file')
const message = ref<{ ok: boolean; text: string } | null>(null)
async function importData(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  ;(e.target as HTMLInputElement).value = ''
  let backup = null
  try {
    backup = readBackup(JSON.parse(await file.text()))
  } catch {
    // Not JSON: same message as a JSON file of another app.
  }
  if (!backup) {
    message.value = { ok: false, text: t('settings.importBad') }
    return
  }
  await setData(mergeBackup(await getData(), backup))
  message.value = { ok: true, text: t('settings.importDone') }
}

// Clear needs a second click, so one click by mistake does not remove the marks.
const confirmClear = ref(false)
let clearTimer: ReturnType<typeof setTimeout> | undefined
async function clear() {
  if (!confirmClear.value) {
    confirmClear.value = true
    clearTimer = setTimeout(() => (confirmClear.value = false), 4000)
    return
  }
  clearTimeout(clearTimer)
  confirmClear.value = false
  await clearWatched()
}
</script>

<template>
  <div class="max-w-3xl space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">{{ t('nav.settings') }}</h1>
      <p :class="hint">{{ t('settings.intro') }}</p>
    </div>

    <section :class="card">
      <h2 class="text-lg font-medium">{{ t('settings.general') }}</h2>
      <label class="flex cursor-pointer items-start gap-3">
        <input v-model="settings.enabled" type="checkbox" class="mt-1" />
        <span>
          <span class="block">{{ t('settings.enabled') }}</span>
          <span :class="hint">{{ t('settings.enabledHint') }}</span>
        </span>
      </label>
    </section>

    <section :class="card">
      <h2 class="text-lg font-medium">{{ t('settings.playback') }}</h2>
      <label v-for="c in playback" :key="c.key" class="flex cursor-pointer items-start gap-3">
        <input v-model="settings[c.key]" type="checkbox" class="mt-1" />
        <span>
          <span class="block">{{ t(c.label) }}</span>
          <span :class="hint">{{ t(`${c.label}Hint` as Key) }}</span>
        </span>
      </label>
    </section>

    <section :class="card">
      <h2 class="text-lg font-medium">{{ t('settings.watched') }}</h2>
      <label class="flex cursor-pointer items-start gap-3">
        <input v-model="settings.autoWatched" type="checkbox" class="mt-1" />
        <span>
          <span class="block">{{ t('settings.autoWatched') }}</span>
          <span :class="hint">{{ t('settings.autoWatchedHint') }}</span>
        </span>
      </label>
      <label
        class="ms-7 flex max-w-md items-center gap-3 text-sm"
        :class="!settings.autoWatched && 'opacity-50'"
      >
        <span class="shrink-0 text-neutral-300">{{ t('settings.watchedPercent') }}</span>
        <input
          v-model.number="settings.watchedPercent"
          type="range"
          min="50"
          max="100"
          step="5"
          class="flex-1 accent-accent"
          :disabled="!settings.autoWatched"
        />
        <span class="w-10 text-end tabular-nums">{{
          formatNumber(settings.watchedPercent / 100, { style: 'percent' })
        }}</span>
      </label>
    </section>

    <section :class="card">
      <h2 class="text-lg font-medium">{{ t('settings.list') }}</h2>
      <label class="flex flex-wrap items-center gap-3">
        <span>{{ t('settings.defaultSort') }}</span>
        <select
          v-model="settings.defaultSort"
          class="rounded border border-fg/10 bg-surface-deep px-3 py-1.5 text-sm text-fg outline-none focus:border-accent"
        >
          <option v-for="s in SORTS" :key="s" :value="s">{{ t(sortLabels[s]) }}</option>
        </select>
        <span :class="[hint, 'basis-full']">{{ t('settings.defaultSortHint') }}</span>
      </label>
      <label v-for="c in list" :key="c.key" class="flex cursor-pointer items-start gap-3">
        <input v-model="settings[c.key]" type="checkbox" class="mt-1" />
        <span>
          <span class="block">{{ t(c.label) }}</span>
          <span :class="hint">{{ t(`${c.label}Hint` as Key) }}</span>
        </span>
      </label>
    </section>

    <section id="data" :class="card">
      <div>
        <h2 class="text-lg font-medium">{{ t('settings.data') }}</h2>
        <p :class="hint">
          {{ t('settings.watchedCount', { n: counts.watched }) }} ·
          {{ t('settings.savedCount', { n: counts.playlists }) }}
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button :class="button" @click="exportData">
          <Icon name="download" class="size-4" />
          {{ t('settings.export') }}
        </button>
        <button :class="button" @click="fileInput?.click()">
          <Icon name="upload" class="size-4" />
          {{ t('settings.import') }}
        </button>
        <input
          ref="file"
          type="file"
          accept="application/json,.json"
          class="hidden"
          @change="importData"
        />
        <button
          :class="[button, confirmClear && '!border-accent !bg-accent !text-white']"
          @click="clear"
        >
          <Icon name="trash" class="size-4" />
          {{ confirmClear ? t('settings.clearConfirm') : t('settings.clearWatched') }}
        </button>
      </div>
      <p :class="hint">{{ t('settings.importHint') }}</p>
      <p
        v-if="message"
        class="text-sm"
        :class="message.ok ? 'text-emerald-500' : 'text-accent'"
        role="status"
      >
        {{ message.text }}
      </p>
    </section>
  </div>
</template>
