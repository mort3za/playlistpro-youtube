// State of the playlist on the YouTube tab: the items, the video that plays now, the watched
// marks, and the actions of the list (play, next, previous, mark as watched, save).
import { computed, reactive, ref } from 'vue'
import { findCurrent, sameItem, sortItems, stepItem } from '@/shared/playlist'
import { useSettings } from '@/shared/settings'
import {
  getPlaylists,
  getViews,
  getWatched,
  onStorageKey,
  removePlaylist,
  savePlaylist,
  setProgress,
  setView,
  setWatched,
} from '@/shared/storage'
import type { PlaylistItem, PlaylistView, SavedPlaylist, Sort, Watched } from '@/shared/types'
import { onContentMessage, toMain, type ToContent } from '../bridge'
import { currentIndex, currentListId, currentVideoId, playerVideo } from './page'

const { settings } = useSettings()

export const state = reactive({
  listId: null as string | null,
  videoId: null as string | null,
  /** Position of the video in the playlist, from the URL. */
  index: null as number | null,
  title: '',
  channel: '',
  items: [] as PlaylistItem[],
  loading: false,
  /** `panel`: only the items that the YouTube panel had (mixes, or the playlist load failed). */
  from: null as 'browse' | 'panel' | null,
})

export const watched = ref<Watched>({})
export const saved = ref<Record<string, SavedPlaylist>>({})
const views = ref<Record<string, PlaylistView>>({})

export const sort = computed<Sort>({
  get: () => (state.listId && views.value[state.listId]?.sort) || settings.value.defaultSort,
  set: (value) => {
    if (!state.listId) return
    views.value = { ...views.value, [state.listId]: { sort: value } }
    void setView(state.listId, { sort: value })
  },
})

/** All items in the order of the sort. */
export const ordered = computed(() => sortItems(state.items, sort.value))
export const current = computed(() => findCurrent(state.items, state.videoId, state.index))
const step = (dir: 1 | -1) =>
  stepItem(ordered.value, current.value, dir, watched.value, settings.value.hideWatched)
export const nextItem = computed(() => step(1))
export const prevItem = computed(() => step(-1))
export const isSaved = computed(() => !!state.listId && !!saved.value[state.listId])

export function play(item: PlaylistItem | null) {
  if (!item || !state.listId) return
  toMain({ type: 'navigate', videoId: item.videoId, listId: state.listId, index: item.index })
}

export function toggleWatched(item: PlaylistItem) {
  const on = !watched.value[item.videoId]
  const next = { ...watched.value }
  if (on) next[item.videoId] = Date.now()
  else delete next[item.videoId]
  watched.value = next
  void setWatched([item.videoId], on)
}

function savedRecord(): SavedPlaylist | null {
  if (!state.listId) return null
  return {
    id: state.listId,
    title: state.title,
    channel: state.channel,
    videoIds: sortItems(state.items, 'playlist').map((i) => i.videoId),
    savedAt: Date.now(),
  }
}

export function toggleSaved() {
  const record = savedRecord()
  if (!record) return
  const next = { ...saved.value }
  if (next[record.id]) {
    delete next[record.id]
    void removePlaylist(record.id)
  } else {
    next[record.id] = record
    void savePlaylist(record)
  }
  saved.value = next
}

// ---- loading the playlist ----

let reqId = 0
let panelTries = 0

function loadList(listId: string) {
  reqId++
  panelTries = 0
  Object.assign(state, { title: '', channel: '', items: [], loading: true, from: null })
  toMain({ type: 'load-playlist', reqId, listId })
}

function onPage(msg: Extract<ToContent, { type: 'playlist-page' }>) {
  if (msg.reqId !== reqId) return
  if (msg.from === 'browse') {
    const have = new Set(state.items.map((i) => i.index))
    state.items = [...state.items, ...msg.items.filter((i) => !have.has(i.index))]
    state.from = 'browse'
  } else if (state.from !== 'browse') {
    // The panel after a failed browse page: keep the items that came already.
    state.items = msg.items
    state.from = 'panel'
  }
  state.title ||= msg.title
  state.channel ||= msg.channel
  // The panel can get its data after the page: ask again a few times.
  if (state.from === 'panel' && !state.items.length && panelTries++ < 5) reloadPanel()
  if (!msg.done) return
  state.loading = false
  // The progress saved when the page opened had no title yet.
  saveProgress(lastTime)
  // A saved playlist keeps its title and video list up to date.
  const record = savedRecord()
  if (record && saved.value[record.id] && state.from === 'browse') void savePlaylist(record)
}

// Mixes grow while they play: read the panel again after YouTube updates it.
let panelTimer: ReturnType<typeof setTimeout> | undefined
function reloadPanel() {
  clearTimeout(panelTimer)
  panelTimer = setTimeout(() => {
    if (state.listId && state.from === 'panel') {
      reqId++
      toMain({ type: 'load-playlist', reqId, listId: state.listId })
    }
  }, 1500)
}

// ---- the page and the player ----

/** Read the URL again: call it after every YouTube page change. */
export function syncUrl() {
  // Off: as if the page had no playlist.
  const listId = settings.value.enabled ? currentListId() : null
  const videoId = currentVideoId()
  const index = currentIndex()
  if (listId === state.listId && videoId === state.videoId && index === state.index) return
  const newList = listId !== state.listId
  Object.assign(state, { listId, videoId, index })
  if (!listId) {
    reqId++
    Object.assign(state, { title: '', channel: '', items: [], loading: false, from: null })
    return
  }
  if (newList) loadList(listId)
  else reloadPanel()
  if (videoId) saveProgress(0)
}

let savedAt = 0
/** Playback time of the video now, in seconds. */
let lastTime = 0
function saveProgress(time: number) {
  if (!state.listId || !state.videoId) return
  savedAt = Date.now()
  lastTime = time
  void setProgress(state.listId, {
    videoId: state.videoId,
    index: current.value?.index ?? state.index ?? 1,
    title: current.value?.title ?? '',
    time,
    at: savedAt,
  })
}

/** The video whose end we handled, so we act once. */
let endedVideo: string | null = null
/** Seconds before the end where we start the next video of our list. Before YouTube does. */
const END_LEAD = 0.6

function onTime(msg: Extract<ToContent, { type: 'time' }>) {
  if (msg.ad || !msg.duration || msg.videoId !== state.videoId || !state.listId) return
  const s = settings.value
  if (!s.enabled) return
  const id = msg.videoId

  if (s.autoWatched && !watched.value[id] && (msg.time / msg.duration) * 100 >= s.watchedPercent) {
    watched.value = { ...watched.value, [id]: Date.now() }
    void setWatched([id], true)
  }
  lastTime = msg.time
  if (Date.now() - savedAt > 10_000) saveProgress(msg.time)

  if (msg.duration - msg.time > END_LEAD) {
    if (endedVideo === id) endedVideo = null
    return
  }
  if (!s.followOrder || endedVideo === id || playerVideo()?.loop) return
  endedVideo = id
  const next = nextItem.value
  // YouTube plays the next video of the playlist order by itself.
  const cur = current.value
  const youtubeNext =
    cur && sortItems(state.items, 'playlist').find((i) => i.index > cur.index && i.playable)
  if (next && youtubeNext && sameItem(next, youtubeNext)) return
  if (next) play(next)
  else toMain({ type: 'pause' })
}

/** Start: load the stored data and follow its changes. */
export async function startSession() {
  const load = async () => {
    const [w, p, v] = await Promise.all([getWatched(), getPlaylists(), getViews()])
    watched.value = w
    saved.value = p
    views.value = v
  }
  await load()
  onStorageKey('watched', async () => (watched.value = await getWatched()))
  onStorageKey('playlists', async () => (saved.value = await getPlaylists()))
  onStorageKey('views', async () => (views.value = await getViews()))
  onContentMessage((msg) => {
    if (msg.type === 'playlist-page') onPage(msg)
    else if (msg.type === 'time') onTime(msg)
  })
  syncUrl()
}
