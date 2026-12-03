// Messages between the content script (isolated world) and youtube-main.ts (page world).
// Both listen on `window`, so each message says who it is for.
import type { PlaylistPage } from '@/shared/youtube-data'

const SOURCE = 'playlistpro'

/** Content script → page world. */
export type ToMain =
  | { type: 'load-playlist'; reqId: number; listId: string }
  | { type: 'navigate'; videoId: string; listId: string; index: number }
  | { type: 'pause' }

/** Page world → content script. */
export type ToContent =
  | ({
      type: 'playlist-page'
      reqId: number
      /** No more pages come for this request. */
      done: boolean
      /** `panel`: only the items of the watch page panel (mixes, or the browse API failed). */
      from: 'browse' | 'panel'
    } & PlaylistPage)
  | {
      type: 'time'
      videoId: string
      time: number
      duration: number
      /** An ad plays now: the time is the time of the ad. */
      ad: boolean
    }

type Target = 'main' | 'content'

function post(to: Target, msg: ToMain | ToContent) {
  window.postMessage({ source: SOURCE, to, ...msg }, location.origin)
}

function listen<T>(to: Target, fn: (msg: T) => void) {
  window.addEventListener('message', (e) => {
    if (e.source !== window || e.data?.source !== SOURCE || e.data.to !== to) return
    fn(e.data as T)
  })
}

export const toMain = (msg: ToMain) => post('main', msg)
export const toContent = (msg: ToContent) => post('content', msg)
export const onMainMessage = (fn: (msg: ToMain) => void) => listen('main', fn)
export const onContentMessage = (fn: (msg: ToContent) => void) => listen('content', fn)
