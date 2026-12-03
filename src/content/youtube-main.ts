// Runs in the page world, at document_start. Answers requests from the content script:
// 1. Loads all items of a playlist with the YouTube browse API, as the playlist page does. The
//    request needs the page config (`ytcfg`) and, for private lists, the login cookie hash.
// 2. Opens a video in the YouTube app, without a page reload.
// It also tells the content script the playback time of the player.
import { parseBrowse, parsePanel, type PlaylistPage } from '@/shared/youtube-data'
import { onMainMessage, toContent } from './bridge'

interface Player extends HTMLElement {
  getVideoData?: () => { video_id?: string }
  pauseVideo?: () => void
}

interface YtConfig {
  get?: (key: string) => unknown
  data_?: Record<string, unknown>
}

const cfg = (key: string): unknown => {
  const yt = (window as unknown as { ytcfg?: YtConfig }).ytcfg
  return yt?.get?.(key) ?? yt?.data_?.[key]
}

const player = () => document.getElementById('movie_player') as Player | null

async function sha1(text: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text))
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** The headers of a logged-in InnerTube request, like the YouTube app sends them. */
async function headers(): Promise<Record<string, string>> {
  const h: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Youtube-Client-Name': String(cfg('INNERTUBE_CONTEXT_CLIENT_NAME') ?? 1),
    'X-Youtube-Client-Version': String(cfg('INNERTUBE_CLIENT_VERSION') ?? ''),
    'X-Goog-AuthUser': String(cfg('SESSION_INDEX') ?? 0),
    'X-Origin': location.origin,
  }
  const visitor = cfg('VISITOR_DATA')
  if (typeof visitor === 'string') h['X-Goog-Visitor-Id'] = visitor
  const page = cfg('DELEGATED_SESSION_ID')
  if (typeof page === 'string') h['X-Goog-PageId'] = page
  const sapisid = /(?:^|;\s*)(?:__Secure-3PAPISID|SAPISID)=([^;]+)/.exec(document.cookie)?.[1]
  if (sapisid) {
    const ts = Math.floor(Date.now() / 1000)
    h.Authorization = `SAPISIDHASH ${ts}_${await sha1(`${ts} ${sapisid} ${location.origin}`)}`
  }
  return h
}

async function browse(body: Record<string, unknown>): Promise<unknown> {
  const context = structuredClone(cfg('INNERTUBE_CONTEXT') ?? {}) as {
    client?: Record<string, unknown>
  }
  // English texts: the dates ("3 years ago") are read in English.
  context.client = { ...context.client, hl: 'en' }
  const key = cfg('INNERTUBE_API_KEY')
  const url = `/youtubei/v1/browse?prettyPrint=false${key ? `&key=${key}` : ''}`
  const res = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: await headers(),
    body: JSON.stringify({ context, ...body }),
  })
  if (!res.ok) throw new Error(`browse ${res.status}`)
  return res.json()
}

/** The data of the playlist panel on the watch page. */
function panelData(): unknown {
  type Polymer = HTMLElement & {
    data?: unknown
    polymerController?: { data?: unknown; __data?: { playlistData?: unknown } }
  }
  const hasItems = (d: unknown) => !!d && typeof d === 'object' && 'contents' in d
  for (const el of document.querySelectorAll<Polymer>('ytd-playlist-panel-renderer')) {
    const data = el.data ?? el.polymerController?.data
    if (hasItems(data)) return data
  }
  const flexy = document.querySelector<Polymer>('ytd-watch-flexy')
  const data = flexy?.polymerController?.__data?.playlistData
  if (hasItems(data)) return data
  const initial = (window as unknown as { ytInitialData?: unknown }).ytInitialData as
    { contents?: { twoColumnWatchNextResults?: { playlist?: { playlist?: unknown } } } } | undefined
  return initial?.contents?.twoColumnWatchNextResults?.playlist?.playlist
}

// Pages at most: YouTube playlists have up to 5000 videos, 100 on a page.
const MAX_PAGES = 60

async function loadPlaylist(reqId: number, listId: string) {
  const send = (page: PlaylistPage, done: boolean, from: 'browse' | 'panel') =>
    toContent({ type: 'playlist-page', reqId, done, from, ...page })
  const fromPanel = () => send(parsePanel(panelData()), true, 'panel')

  // Mixes (RD…) are made for the viewer and have no playlist page.
  if (listId.startsWith('RD')) return fromPanel()
  try {
    const now = Date.now()
    let page = parseBrowse(await browse({ browseId: `VL${listId}` }), 0, now)
    if (!page.items.length) return fromPanel()
    let count = page.items.length
    for (let i = 1; page.token && i < MAX_PAGES; i++) {
      send(page, false, 'browse')
      const next = parseBrowse(await browse({ continuation: page.token }), count, now)
      // Pages after the first have no title.
      page = { ...next, title: page.title, channel: page.channel }
      count += page.items.length
    }
    send(page, true, 'browse')
  } catch (e) {
    console.warn('[PlaylistPro] playlist load failed, using the panel', e)
    fromPanel()
  }
}

/** Open a playlist video in the YouTube app. A full page load when the app does not take it. */
function navigate(videoId: string, listId: string, index: number) {
  const url = `/watch?v=${encodeURIComponent(videoId)}&list=${encodeURIComponent(listId)}&index=${index}`
  const before = location.href
  const endpoint = {
    commandMetadata: {
      webCommandMetadata: { url, webPageType: 'WEB_PAGE_TYPE_WATCH', rootVe: 3832 },
    },
    watchEndpoint: { videoId, playlistId: listId, index: index - 1 },
  }
  const app = document.querySelector('ytd-app')
  app?.dispatchEvent(
    new CustomEvent('yt-navigate', { bubbles: true, composed: true, detail: { endpoint } }),
  )
  setTimeout(() => {
    if (location.href === before) location.assign(url)
  }, 2000)
}

onMainMessage((msg) => {
  if (msg.type === 'load-playlist') void loadPlaylist(msg.reqId, msg.listId)
  else if (msg.type === 'navigate') navigate(msg.videoId, msg.listId, msg.index)
  else if (msg.type === 'pause') player()?.pauseVideo?.()
})

// Playback time. The video element can change, so look for it again from time to time.
let video: HTMLVideoElement | null = null
function onTime() {
  const p = player()
  const videoId = p?.getVideoData?.()?.video_id
  if (!p || !video || !videoId) return
  toContent({
    type: 'time',
    videoId,
    time: video.currentTime,
    duration: video.duration || 0,
    ad: p.classList.contains('ad-showing'),
  })
}
setInterval(() => {
  const v = player()?.querySelector('video') ?? null
  if (v === video) return
  video?.removeEventListener('timeupdate', onTime)
  video = v
  video?.addEventListener('timeupdate', onTime)
}, 1000)
