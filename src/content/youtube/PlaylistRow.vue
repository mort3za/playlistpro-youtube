<script setup lang="ts">
import { computed } from 'vue'
import { formatAge, t } from '@/shared/i18n'
import Icon from '@/shared/SvgIcon.vue'
import { formatDuration, watchUrl } from '@/shared/playlist'
import type { PlaylistItem } from '@/shared/types'

const props = defineProps<{
  item: PlaylistItem
  listId: string
  current: boolean
  watched: boolean
  thumbnails: boolean
}>()
const emit = defineEmits<{ play: []; toggleWatched: [] }>()

const href = computed(() => watchUrl(props.listId, props.item.videoId, props.item.index))
const duration = computed(() => (props.item.seconds ? formatDuration(props.item.seconds) : ''))
const meta = computed(() =>
  [
    props.item.channel,
    props.item.views,
    props.item.published ? formatAge(props.item.published) : '',
    props.thumbnails ? '' : duration.value,
  ]
    .filter(Boolean)
    .join(' · '),
)
</script>

<template>
  <!-- Fixed height and content-visibility: long lists draw only the rows on screen. -->
  <div
    class="group relative flex h-[68px] items-center [contain-intrinsic-size:auto_68px] [content-visibility:auto]"
    :class="[
      current ? 'bg-accent/12' : 'hover:bg-fg/6',
      !item.playable && 'opacity-40',
      !thumbnails && 'h-[52px] [contain-intrinsic-size:auto_52px]',
    ]"
  >
    <span
      v-if="current"
      class="absolute inset-y-0 start-0 w-[3px] rounded-e bg-accent"
      aria-hidden="true"
    />
    <a
      :href="href"
      class="flex min-w-0 flex-1 items-center gap-2 self-stretch py-1.5 ps-1 outline-none focus-visible:bg-fg/10"
      :class="!item.playable && 'pointer-events-none'"
      :aria-current="current ? 'true' : undefined"
      @click.exact.prevent="emit('play')"
    >
      <span class="w-7 shrink-0 text-center text-xs text-neutral-400 tabular-nums">
        <Icon v-if="current" name="play" fill class="mx-auto size-3 text-accent" />
        <template v-else>{{ item.index }}</template>
      </span>
      <span
        v-if="thumbnails"
        class="relative aspect-video h-full shrink-0 overflow-hidden rounded-md bg-fg/10"
      >
        <img
          :src="`https://i.ytimg.com/vi/${item.videoId}/mqdefault.jpg`"
          alt=""
          loading="lazy"
          class="size-full object-cover transition-opacity"
          :class="watched && !current && 'opacity-45'"
        />
        <span
          v-if="duration"
          class="absolute end-1 bottom-1 rounded bg-black/80 px-1 text-[11px] leading-4 font-medium text-white tabular-nums"
          >{{ duration }}</span
        >
        <span
          v-if="watched"
          class="absolute inset-x-0 bottom-0 h-[3px] bg-accent"
          :title="t('row.watched')"
        />
      </span>
      <span class="min-w-0 flex-1">
        <span
          class="line-clamp-2 text-[13px] leading-[18px] font-medium"
          :class="watched && !current ? 'text-neutral-400' : 'text-fg'"
          :title="item.title"
          >{{ item.title || t('row.untitled') }}</span
        >
        <span class="mt-0.5 block truncate text-xs text-neutral-400">{{ meta }}</span>
      </span>
    </a>
    <button
      class="me-1 grid size-8 shrink-0 place-items-center rounded-full outline-none hover:bg-fg/10 focus-visible:bg-fg/10 focus-visible:opacity-100"
      :class="watched ? 'text-accent' : 'text-neutral-400 opacity-0 group-hover:opacity-100'"
      :title="watched ? t('row.markUnwatched') : t('row.markWatched')"
      :aria-label="watched ? t('row.markUnwatched') : t('row.markWatched')"
      :aria-pressed="watched"
      @click="emit('toggleWatched')"
    >
      <Icon :name="watched ? 'circleCheck' : 'circle'" class="size-5" />
    </button>
  </div>
</template>
