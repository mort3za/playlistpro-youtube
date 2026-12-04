import type { PlaylistItem, Sort, Watched } from './types'

const SECOND = 1000
const UNITS: Record<string, number> = {
  second: SECOND,
  minute: 60 * SECOND,
  hour: 3600 * SECOND,
  day: 86400 * SECOND,
  week: 7 * 86400 * SECOND,
  month: 30.44 * 86400 * SECOND,
  year: 365.25 * 86400 * SECOND,
}
// Short forms of the new YouTube layout: "2y ago", "3mo ago", "5d ago".
const SHORT: Record<string, string> = {
  s: 'second',
  sec: 'second',
  m: 'minute',
  min: 'minute',
  h: 'hour',
  hr: 'hour',
  d: 'day',
  w: 'week',
  wk: 'week',
  mo: 'month',
  y: 'year',
  yr: 'year',
}

/**
 * The age of a video in ms, from the English YouTube text: "3 years ago", "Streamed 2 weeks
 * ago", "2y ago". null: no age in the text.
 */
export function parseAge(text: string): number | null {
  const m = /(\d+)\s*([a-z]+?)s?\s+ago\b/i.exec(text)
  if (!m) return null
  const word = m[2]!.toLowerCase()
  const unit = UNITS[word] ?? UNITS[SHORT[word] ?? '']
  return unit ? Number(m[1]) * unit : null
}

/** Seconds of "1:02:03" or "4:05". null: not a time. */
export function parseDuration(text: string): number | null {
  if (!/^\d+(:\d{1,2}){1,2}$/.test(text.trim())) return null
  return text
    .trim()
    .split(':')
    .reduce((sum, part) => sum * 60 + Number(part), 0)
}

/** "1:02:03" or "4:05". */
export function formatDuration(seconds: number): string {
  const s = Math.round(seconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const pad = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`
}

/** Lower case, no accents: "Café" finds "cafe". */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

const byIndex = (a: PlaylistItem, b: PlaylistItem) => a.index - b.index

/** true: the playlist goes from new to old videos, by the dates that it has. */
function newestFirst(items: PlaylistItem[]): boolean {
  const dated = items.filter((i) => i.published !== null).sort(byIndex)
  let older = 0
  let newer = 0
  for (let k = 1; k < dated.length; k++) {
    const d = dated[k]!.published! - dated[k - 1]!.published!
    if (d < 0) older++
    else if (d > 0) newer++
  }
  return older > newer
}

/**
 * The items in the order of `sort`. Items with no date or no length go last. Same date: the
 * playlist order, in the direction of its dates, because many playlists are in upload order and
 * the dates are approximate ("17 years ago").
 */
export function sortItems(items: PlaylistItem[], sort: Sort): PlaylistItem[] {
  const flip = (sort === 'oldest' || sort === 'newest') && newestFirst(items)
  const by = (key: (i: PlaylistItem) => number | null, desc: boolean) => {
    return (a: PlaylistItem, b: PlaylistItem) => {
      const x = key(a)
      const y = key(b)
      if (x === null || y === null) return x === y ? byIndex(a, b) : x === null ? 1 : -1
      if (x !== y) return desc ? y - x : x - y
      return desc !== flip ? -byIndex(a, b) : byIndex(a, b)
    }
  }
  const list = [...items]
  switch (sort) {
    case 'oldest':
      return list.sort(by((i) => i.published, false))
    case 'newest':
      return list.sort(by((i) => i.published, true))
    case 'longest':
      return list.sort(by((i) => i.seconds, true))
    case 'shortest':
      return list.sort(by((i) => i.seconds, false))
    default:
      return list.sort(byIndex)
  }
}

/**
 * Items whose title or channel has all words of `query`. Best matches first: a full word ("1" in
 * "Lektion 1"), then the start of a word ("Lektion 12"), then a part of a word ("Lektion 21").
 * Same match: the order of `items`.
 */
export function searchItems(items: PlaylistItem[], query: string): PlaylistItem[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (!words.length) return items
  const found: { item: PlaylistItem; rank: number }[] = []
  for (const item of items) {
    const text = normalize(`${item.title} ${item.channel}`)
    if (!words.every((w) => text.includes(w))) continue
    const tokens = text.split(/[^\p{L}\p{N}]+/u)
    const rank = words.reduce(
      (sum, w) => sum + (tokens.includes(w) ? 0 : tokens.some((t) => t.startsWith(w)) ? 1 : 2),
      0,
    )
    found.push({ item, rank })
  }
  return found.sort((a, b) => a.rank - b.rank).map((f) => f.item)
}

/** Same playlist item: the index tells two copies of one video apart. */
export const sameItem = (a: PlaylistItem, b: PlaylistItem) =>
  a.videoId === b.videoId && a.index === b.index

/** The item of the video that plays now. `index` (from the URL) picks a copy of a video that is in the playlist more than once. */
export function findCurrent(
  items: PlaylistItem[],
  videoId: string | null,
  index: number | null,
): PlaylistItem | null {
  if (!videoId) return null
  const copies = items.filter((i) => i.videoId === videoId)
  return copies.find((i) => i.index === index) ?? copies[0] ?? null
}

/**
 * The item before (`step` -1) or after (`step` 1) `current` in `ordered`. It skips videos that
 * do not play, and watched videos when `hideWatched` is on. No current item: the first one.
 */
export function stepItem(
  ordered: PlaylistItem[],
  current: PlaylistItem | null,
  step: 1 | -1,
  watched: Watched,
  hideWatched: boolean,
): PlaylistItem | null {
  const ok = (i: PlaylistItem) => i.playable && !(hideWatched && watched[i.videoId])
  const at = current ? ordered.findIndex((i) => sameItem(i, current)) : -1
  if (at === -1) return step === 1 ? (ordered.find(ok) ?? null) : null
  for (let i = at + step; i >= 0 && i < ordered.length; i += step) {
    if (ok(ordered[i]!)) return ordered[i]!
  }
  return null
}

/** The watch page URL of an item in its playlist. `time` in seconds. */
export function watchUrl(listId: string, videoId: string, index: number, time = 0): string {
  const params = new URLSearchParams({ v: videoId, list: listId, index: String(index) })
  if (time >= 1) params.set('t', `${Math.floor(time)}s`)
  return `https://www.youtube.com/watch?${params}`
}
