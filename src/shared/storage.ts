// All data is in chrome.storage.local, on this computer only. Keys:
// - settings: Settings
// - watched: Watched (video id → time)
// - playlists: Record<id, SavedPlaylist>, the saved playlists
// - progress: Record<id, Progress>, the last video of every playlist played
// - views: Record<id, PlaylistView>, the sort of each playlist
import {
  DEFAULT_SETTINGS,
  type PlaylistView,
  type Progress,
  type SavedPlaylist,
  type Settings,
  type Watched,
} from './types'

/** Playlists in `progress` and `views` at most. The oldest go first. */
const MAX_PLAYLISTS = 1000

export interface Data {
  settings: Settings
  watched: Watched
  playlists: Record<string, SavedPlaylist>
  progress: Record<string, Progress>
  views: Record<string, PlaylistView>
}

async function get<K extends keyof Data>(key: K, fallback: Data[K]): Promise<Data[K]> {
  const value = (await chrome.storage.local.get(key))[key] as Data[K] | undefined
  return value ?? fallback
}

export async function getSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...(await get('settings', DEFAULT_SETTINGS)) }
}

export function patchSettings(patch: Partial<Settings>): Promise<void> {
  return serial(async () => {
    await chrome.storage.local.set({ settings: { ...(await getSettings()), ...patch } })
  })
}

export const getWatched = () => get('watched', {})

/** Mark videos as watched (`on`) or not watched. */
export function setWatched(videoIds: string[], on: boolean): Promise<void> {
  return serial(async () => {
    const watched = await getWatched()
    const now = Date.now()
    for (const id of videoIds) {
      if (on) watched[id] ??= now
      else delete watched[id]
    }
    await chrome.storage.local.set({ watched })
  })
}

export const getPlaylists = () => get('playlists', {})

export function savePlaylist(playlist: SavedPlaylist): Promise<void> {
  return serial(async () => {
    const playlists = await getPlaylists()
    playlists[playlist.id] = {
      ...playlist,
      savedAt: playlists[playlist.id]?.savedAt ?? playlist.savedAt,
    }
    await chrome.storage.local.set({ playlists })
  })
}

export function removePlaylist(id: string): Promise<void> {
  return serial(async () => {
    const playlists = await getPlaylists()
    delete playlists[id]
    await chrome.storage.local.set({ playlists })
  })
}

export const getProgress = () => get('progress', {})

export function setProgress(listId: string, progress: Progress): Promise<void> {
  return serial(async () => {
    await chrome.storage.local.set({
      progress: capped({ ...(await getProgress()), [listId]: progress }, (p) => p.at),
    })
  })
}

export const getViews = () => get('views', {})

export function setView(listId: string, view: PlaylistView): Promise<void> {
  return serial(async () => {
    const views = await getViews()
    // Insert again, so the key order is the use order and the oldest go first.
    delete views[listId]
    views[listId] = view
    const keys = Object.keys(views)
    for (const k of keys.slice(0, Math.max(0, keys.length - MAX_PLAYLISTS))) delete views[k]
    await chrome.storage.local.set({ views })
  })
}

/** The newest MAX_PLAYLISTS entries, by `time`. */
function capped<T>(map: Record<string, T>, time: (v: T) => number): Record<string, T> {
  const entries = Object.entries(map)
  if (entries.length <= MAX_PLAYLISTS) return map
  entries.sort(([, a], [, b]) => time(b) - time(a))
  return Object.fromEntries(entries.slice(0, MAX_PLAYLISTS))
}

export async function getData(): Promise<Data> {
  const [settings, watched, playlists, progress, views] = await Promise.all([
    getSettings(),
    getWatched(),
    getPlaylists(),
    getProgress(),
    getViews(),
  ])
  return { settings, watched, playlists, progress, views }
}

/** Replace all data (a restored backup). */
export function setData(data: Data): Promise<void> {
  return serial(() => chrome.storage.local.set(data))
}

/** Remove the watched marks of all videos. */
export function clearWatched(): Promise<void> {
  return serial(() => chrome.storage.local.set({ watched: {} }))
}

// Run read-modify-write updates one after another, so fast clicks do not lose a change.
let queue: Promise<unknown> = Promise.resolve()
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn)
  queue = run.catch(() => {})
  return run
}

/** Call `fn` when `key` changes in storage. Returns the stop function. */
export function onStorageKey(key: keyof Data, fn: () => void): () => void {
  const listener = (changes: Record<string, unknown>, area: string) => {
    if (area === 'local' && key in changes) fn()
  }
  chrome.storage.onChanged.addListener(listener)
  return () => chrome.storage.onChanged.removeListener(listener)
}
