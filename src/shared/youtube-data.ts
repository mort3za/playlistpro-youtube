// Reads playlist items from YouTube InnerTube JSON. YouTube changes this data often, so the
// code looks for the known item objects anywhere in the tree, not at a fixed path.
// Known item shapes:
// - `lockupViewModel`: playlist page and browse API (new layout).
// - `playlistVideoRenderer`: playlist page and browse API (old layout).
// - `playlistPanelVideoRenderer`: the playlist panel on the watch page (also mixes).
import { parseAge, parseDuration } from './playlist'
import type { PlaylistItem } from './types'

type Json = unknown
type Obj = Record<string, Json>

const isObj = (v: Json): v is Obj => typeof v === 'object' && v !== null

/** Calls `fn` for every object under `root` that has the key `key`, with the value of the key. */
function eachKey(root: Json, key: string, fn: (value: Json) => void) {
  const stack: Json[] = [root]
  while (stack.length) {
    const node = stack.pop()
    if (Array.isArray(node)) {
      for (let i = node.length - 1; i >= 0; i--) stack.push(node[i])
    } else if (isObj(node)) {
      const keys = Object.keys(node)
      for (let i = keys.length - 1; i >= 0; i--) {
        const k = keys[i]!
        if (k === key) fn(node[k])
        else stack.push(node[k])
      }
    }
  }
}

/** The value at a path of keys and array indexes, or undefined. */
function at(root: Json, ...path: (string | number)[]): Json {
  let node = root
  for (const p of path) {
    if (!isObj(node) && !Array.isArray(node)) return undefined
    node = (node as Obj)[p]
  }
  return node
}

const str = (v: Json): string => (typeof v === 'string' ? v : '')

/** Text of `{simpleText}`, `{runs: [{text}]}` or `{content}`. */
function text(v: Json): string {
  if (typeof v === 'string') return v
  if (!isObj(v)) return ''
  if (typeof v.simpleText === 'string') return v.simpleText
  if (typeof v.content === 'string') return v.content
  if (Array.isArray(v.runs)) return v.runs.map((r) => str(at(r, 'text'))).join('')
  return ''
}

/** The number of "1.2M views • 3 months ago": "1.2M". null: no view count in the text. */
const viewCount = (t: string) => /(\d\S*)\s+views?\b/i.exec(t)?.[1] ?? null

const UNPLAYABLE = /^\[(private|deleted) video\]$/i

function fromLockup(v: Obj, now: number, fallbackIndex: number): PlaylistItem | null {
  if (v.contentType !== 'LOCKUP_CONTENT_TYPE_VIDEO') return null
  const videoId = str(v.contentId)
  if (!videoId) return null
  const meta = at(v, 'metadata', 'lockupMetadataViewModel')
  const title = text(at(meta, 'title'))
  const watch = at(
    v,
    'rendererContext',
    'commandContext',
    'onTap',
    'innertubeCommand',
    'watchEndpoint',
  )
  const index = at(watch, 'index')

  let channel = ''
  let views = ''
  let published: number | null = null
  const rows = at(meta, 'metadata', 'contentMetadataViewModel', 'metadataRows')
  if (Array.isArray(rows)) {
    for (const row of rows) {
      const parts = at(row, 'metadataParts')
      if (!Array.isArray(parts)) continue
      for (const part of parts) {
        const content = text(at(part, 'text'))
        const label = str(at(part, 'accessibilityLabel'))
        // "221K" ("221 thousand views"): not the channel. Playlists of one channel have no channel row.
        if (/\bviews?$/i.test(label) || /\bviews?$/i.test(content)) {
          views ||= viewCount(content) ?? content
          continue
        }
        const age = parseAge(label) ?? parseAge(content)
        if (age !== null) published ??= now - age
        else if (!channel && content && row === rows[0]) channel = content
      }
    }
  }

  let seconds: number | null = null
  eachKey(at(v, 'contentImage'), 'thumbnailBadgeViewModel', (badge) => {
    seconds ??= parseDuration(str(at(badge, 'text')))
  })

  return {
    videoId,
    index: typeof index === 'number' ? index + 1 : fallbackIndex,
    title,
    channel,
    views,
    seconds,
    published,
    playable: !UNPLAYABLE.test(title),
  }
}

function fromPlaylistVideo(v: Obj, now: number, fallbackIndex: number): PlaylistItem | null {
  const videoId = str(v.videoId)
  if (!videoId) return null
  const title = text(v.title)
  const index = Number(text(v.index))
  const seconds = Number(v.lengthSeconds)
  return {
    videoId,
    index: index > 0 ? index : fallbackIndex,
    title,
    channel: text(v.shortBylineText),
    views: viewCount(text(v.videoInfo)) ?? '',
    seconds: seconds > 0 ? seconds : parseDuration(text(v.lengthText)),
    published: ((age) => (age === null ? null : now - age))(parseAge(text(v.videoInfo))),
    playable: v.isPlayable !== false && !UNPLAYABLE.test(title),
  }
}

function fromPanelVideo(v: Obj, fallbackIndex: number): PlaylistItem | null {
  const videoId = str(v.videoId)
  if (!videoId) return null
  const title = text(v.title)
  const index = at(v, 'navigationEndpoint', 'watchEndpoint', 'index')
  return {
    videoId,
    index: typeof index === 'number' ? index + 1 : fallbackIndex,
    title,
    channel: text(v.shortBylineText),
    views: '',
    seconds: parseDuration(text(v.lengthText)),
    published: null,
    playable: v.unplayableText === undefined && !UNPLAYABLE.test(title),
  }
}

export interface PlaylistPage {
  title: string
  channel: string
  items: PlaylistItem[]
  /** Continuation token of the next page. null: last page. */
  token: string | null
}

/**
 * A page of the browse API (`browseId: VL<id>`, or a continuation of it). `start`: number of
 * items on the earlier pages, for items that have no index. `now`: the time of the request, for
 * "3 years ago".
 */
export function parseBrowse(json: Json, start = 0, now = Date.now()): PlaylistPage {
  // The item list only: the comments panel has continuation tokens too.
  const roots = [at(json, 'contents'), at(json, 'onResponseReceivedActions')]
  const items: PlaylistItem[] = []
  let token: string | null = null
  for (const root of roots) {
    eachKey(root, 'lockupViewModel', (v) => {
      const item = isObj(v) && fromLockup(v, now, start + items.length + 1)
      if (item) items.push(item)
    })
    eachKey(root, 'playlistVideoRenderer', (v) => {
      const item = isObj(v) && fromPlaylistVideo(v, now, start + items.length + 1)
      if (item) items.push(item)
    })
    for (const key of ['continuationItemViewModel', 'continuationItemRenderer']) {
      eachKey(root, key, (v) => {
        eachKey(v, 'token', (t) => (token ??= str(t) || null))
      })
    }
  }

  const title =
    str(at(json, 'metadata', 'playlistMetadataRenderer', 'title')) ||
    text(at(json, 'header', 'playlistHeaderRenderer', 'title')) ||
    str(at(json, 'header', 'pageHeaderRenderer', 'pageTitle'))
  let channel = text(at(json, 'header', 'playlistHeaderRenderer', 'ownerText'))
  if (!channel) {
    const rows = at(
      json,
      'header',
      'pageHeaderRenderer',
      'content',
      'pageHeaderViewModel',
      'metadata',
    )
    eachKey(rows, 'avatarStackViewModel', (v) => {
      channel ||= text(at(v, 'text')).replace(/^by\s+/i, '')
    })
  }
  return { title, channel, items, token }
}

/** The playlist panel data of the watch page (`twoColumnWatchNextResults.playlist.playlist`). */
export function parsePanel(panel: Json): PlaylistPage {
  const items: PlaylistItem[] = []
  eachKey(at(panel, 'contents'), 'playlistPanelVideoRenderer', (v) => {
    const item = isObj(v) && fromPanelVideo(v, items.length + 1)
    if (item) items.push(item)
  })
  return {
    title: text(at(panel, 'title')) || text(at(panel, 'titleText')),
    channel: text(at(panel, 'ownerName')) || text(at(panel, 'shortBylineText')),
    items,
    token: null,
  }
}
