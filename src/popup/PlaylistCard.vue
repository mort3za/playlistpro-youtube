<script setup lang="ts">
import { t } from '@/shared/i18n'
import Icon from '@/shared/SvgIcon.vue'
import type { Progress, SavedPlaylist } from '@/shared/types'

/** A saved playlist in the popup: a click continues it. */
export interface PlaylistEntry extends SavedPlaylist {
  last: Progress | undefined
  /** Watched videos. */
  done: number
  total: number
  /** Video id of the thumbnail. */
  thumb: string | undefined
}

defineProps<{ p: PlaylistEntry; url: string }>()
const emit = defineEmits<{ open: []; remove: [] }>()
</script>

<template>
  <div class="group relative flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-panel">
    <a
      :href="url"
      class="flex min-w-0 flex-1 items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-accent"
      :title="t('popup.continue')"
      @click.prevent="emit('open')"
    >
      <span class="relative aspect-video w-24 shrink-0 overflow-hidden rounded-md bg-fg/10">
        <img
          v-if="p.thumb"
          :src="`https://i.ytimg.com/vi/${p.thumb}/mqdefault.jpg`"
          alt=""
          class="size-full object-cover"
        />
        <span
          class="absolute inset-0 grid place-items-center bg-black/40 text-white opacity-0 transition-opacity group-hover:opacity-100"
        >
          <Icon name="play" fill class="size-6" />
        </span>
        <span class="absolute inset-x-0 bottom-0 h-[3px] bg-black/40">
          <span
            class="block h-full bg-accent"
            :style="{ width: p.total ? `${(p.done / p.total) * 100}%` : '0' }"
          />
        </span>
      </span>
      <span class="min-w-0 flex-1 leading-tight">
        <span class="line-clamp-2 text-sm font-medium">{{ p.title || t('panel.untitled') }}</span>
        <span class="mt-0.5 block truncate text-xs text-neutral-400">
          {{ t('popup.progress', { done: p.done, n: p.total }) }}
        </span>
        <span v-if="p.last?.title" class="block truncate text-xs text-neutral-500">
          {{ t('popup.last', { title: p.last.title }) }}
        </span>
      </span>
    </a>
    <button
      class="grid size-7 shrink-0 place-items-center rounded-md text-neutral-400 opacity-0 outline-none group-hover:opacity-100 hover:bg-fg/10 hover:text-fg focus-visible:bg-fg/10 focus-visible:opacity-100"
      :title="t('popup.remove')"
      :aria-label="t('popup.remove')"
      @click="emit('remove')"
    >
      <Icon name="trash" class="size-4" />
    </button>
  </div>
</template>
