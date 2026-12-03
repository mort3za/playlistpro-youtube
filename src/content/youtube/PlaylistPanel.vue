<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { formatNumber, t, type Key } from '@/shared/i18n'
import Icon from '@/shared/SvgIcon.vue'
import { sameItem, searchItems } from '@/shared/playlist'
import { useSettings } from '@/shared/settings'
import { SORTS, type PlaylistItem, type Sort } from '@/shared/types'
import PlaylistRow from './PlaylistRow.vue'
import {
  current,
  isSaved,
  nextItem,
  ordered,
  play,
  prevItem,
  sort,
  state,
  toggleSaved,
  toggleWatched,
  watched,
} from './session'

const { settings } = useSettings()
const query = ref('')

/** The rows: sorted, searched, and without watched videos when they are hidden. */
const rows = computed(() => {
  const cur = current.value
  const hide = settings.value.hideWatched
  return searchItems(ordered.value, query.value).filter(
    (i) => !hide || !watched.value[i.videoId] || (cur && sameItem(i, cur)),
  )
})

const watchedCount = computed(() => state.items.filter((i) => watched.value[i.videoId]).length)
const total = computed(() => state.items.length)
/** Date sorts need dates: the panel data of a mix has none. */
const hasDates = computed(() => state.items.some((i) => i.published !== null))
const sortLabels: Record<Sort, Key> = {
  playlist: 'sort.playlist',
  oldest: 'sort.oldest',
  newest: 'sort.newest',
  longest: 'sort.longest',
  shortest: 'sort.shortest',
}
const position = computed(() => {
  const cur = current.value
  if (!cur) return ''
  const at = ordered.value.findIndex((i) => sameItem(i, cur)) + 1
  return t('panel.position', { at, n: total.value })
})

const stepTitle = (label: Key, item: PlaylistItem | null) =>
  item ? `${t(label)}: ${item.title}` : t('panel.noMore')

// Keep the playing video in view: after the first load, and when another video starts.
const scroller = useTemplateRef('scroller')
function showCurrent() {
  const box = scroller.value
  const cur = current.value
  if (!box || !cur) return
  const row = box.querySelector<HTMLElement>(`[data-row="${cur.videoId}:${cur.index}"]`)
  if (!row) return
  const top = row.offsetTop - box.offsetTop
  if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight) {
    box.scrollTop = top - (box.clientHeight - row.offsetHeight) / 2
  }
}
watch(
  () => (current.value ? `${current.value.videoId}:${current.value.index}` : ''),
  () => void nextTick(showCurrent),
)
watch(
  () => state.loading,
  (loading) => !loading && void nextTick(showCurrent),
)
watch(
  () => state.listId,
  () => (query.value = ''),
)

const iconButton =
  'grid size-8 shrink-0 place-items-center rounded-full text-neutral-300 outline-none hover:bg-fg/10 hover:text-fg focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-35'
</script>

<template>
  <section
    v-if="state.listId"
    class="flex max-h-[max(var(--ytd-watch-flexy-panel-max-height,560px),360px)] min-h-[360px] flex-col overflow-hidden rounded-xl border border-fg/15 font-sans text-fg"
    :aria-label="t('panel.label')"
  >
    <header class="space-y-2.5 border-b border-fg/10 px-3 pt-3 pb-2.5">
      <div class="flex items-start gap-2">
        <div class="min-w-0 flex-1">
          <h2 class="truncate text-base leading-6 font-bold" :title="state.title">
            {{ state.title || t('panel.untitled') }}
          </h2>
          <p class="truncate text-xs text-neutral-400">
            <span v-if="state.channel">{{ state.channel }} · </span>
            <span class="tabular-nums">{{ position || t('panel.videos', { n: total }) }}</span>
          </p>
        </div>
        <button
          :class="[iconButton, isSaved && '!text-accent']"
          :title="isSaved ? t('panel.unsave') : t('panel.save')"
          :aria-label="isSaved ? t('panel.unsave') : t('panel.save')"
          :aria-pressed="isSaved"
          @click="toggleSaved"
        >
          <Icon name="bookmark" :fill="isSaved" class="size-5" />
        </button>
      </div>

      <div class="flex items-center gap-3">
        <div class="flex shrink-0 overflow-hidden rounded-full bg-fg/8">
          <button
            class="flex h-8 items-center gap-1.5 ps-3 pe-2.5 text-[13px] font-medium outline-none hover:bg-fg/10 focus-visible:bg-fg/15 disabled:pointer-events-none disabled:opacity-35"
            :disabled="!prevItem"
            :title="stepTitle('panel.prev', prevItem)"
            @click="play(prevItem)"
          >
            <Icon name="back" class="size-3.5 rtl:-scale-x-100" fill />
            {{ t('panel.prev') }}
          </button>
          <span class="my-1.5 w-px bg-fg/15" aria-hidden="true" />
          <button
            class="flex h-8 items-center gap-1.5 ps-2.5 pe-3 text-[13px] font-medium outline-none hover:bg-fg/10 focus-visible:bg-fg/15 disabled:pointer-events-none disabled:opacity-35"
            :disabled="!nextItem"
            :title="stepTitle('panel.next', nextItem)"
            @click="play(nextItem)"
          >
            {{ t('panel.next') }}
            <Icon name="next" class="size-3.5 rtl:-scale-x-100" fill />
          </button>
        </div>
        <div class="min-w-0 flex-1" :title="t('panel.watchedOf', { n: watchedCount, total })">
          <div class="mb-1 flex justify-between text-[11px] text-neutral-400 tabular-nums">
            <span>{{ t('panel.watched') }}</span>
            <span>{{ formatNumber(watchedCount) }} / {{ formatNumber(total) }}</span>
          </div>
          <div class="h-1 overflow-hidden rounded-full bg-fg/10">
            <div
              class="h-full rounded-full bg-accent transition-[width] duration-300"
              :style="{ width: total ? `${(watchedCount / total) * 100}%` : '0' }"
            />
          </div>
        </div>
      </div>

      <div class="flex items-center gap-1.5">
        <label class="relative min-w-0 flex-1">
          <Icon
            name="search"
            class="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
          />
          <input
            v-model="query"
            type="search"
            :placeholder="t('panel.search')"
            :aria-label="t('panel.search')"
            class="h-8 w-full rounded-full border border-fg/10 bg-fg/5 ps-8 pe-8 text-[13px] text-fg outline-none placeholder:text-neutral-500 focus:border-accent [&::-webkit-search-cancel-button]:hidden"
            @keydown.stop
            @keydown.esc="query = ''"
          />
          <button
            v-if="query"
            class="absolute end-1 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-neutral-400 hover:bg-fg/10 hover:text-fg"
            :title="t('panel.clear')"
            :aria-label="t('panel.clear')"
            @click="query = ''"
          >
            <Icon name="close" class="size-3.5" />
          </button>
        </label>
        <label class="relative shrink-0" :title="t('panel.sort')">
          <Icon
            name="sort"
            class="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-neutral-400"
          />
          <select
            v-model="sort"
            :aria-label="t('panel.sort')"
            class="h-8 max-w-36 rounded-full border border-fg/10 bg-fg/5 ps-7 text-[13px] text-fg outline-none focus:border-accent"
          >
            <option
              v-for="s in SORTS"
              :key="s"
              :value="s"
              :disabled="!hasDates && (s === 'oldest' || s === 'newest')"
            >
              {{ t(sortLabels[s]) }}
            </option>
          </select>
        </label>
        <button
          :class="[iconButton, settings.hideWatched && '!bg-accent/15 !text-accent']"
          :title="settings.hideWatched ? t('panel.showWatched') : t('panel.hideWatched')"
          :aria-label="t('panel.hideWatched')"
          :aria-pressed="settings.hideWatched"
          @click="settings.hideWatched = !settings.hideWatched"
        >
          <Icon :name="settings.hideWatched ? 'eyeOff' : 'eye'" class="size-[18px]" />
        </button>
      </div>
      <p
        v-if="state.from === 'panel' && !state.listId.startsWith('RD')"
        class="text-xs text-amber-500"
      >
        {{ t('panel.partial') }}
      </p>
    </header>

    <div ref="scroller" class="relative min-h-0 flex-1 overflow-y-auto overscroll-contain py-1">
      <div
        v-for="item in rows"
        :key="`${item.videoId}:${item.index}`"
        :data-row="`${item.videoId}:${item.index}`"
      >
        <PlaylistRow
          :item="item"
          :list-id="state.listId"
          :current="!!current && sameItem(item, current)"
          :watched="!!watched[item.videoId]"
          :thumbnails="settings.showThumbnails"
          @play="play(item)"
          @toggle-watched="toggleWatched(item)"
        />
      </div>
      <p
        v-if="state.loading"
        class="flex items-center justify-center gap-2 py-4 text-xs text-neutral-400"
      >
        <Icon name="loader" class="size-4 animate-spin" />
        {{ t('panel.loading', { n: total }) }}
      </p>
      <p v-else-if="!rows.length" class="px-4 py-8 text-center text-sm text-neutral-400">
        {{ query ? t('panel.noMatch') : total ? t('panel.allWatched') : t('panel.empty') }}
      </p>
    </div>
  </section>
</template>
