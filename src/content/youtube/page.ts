// The YouTube watch page: URL parts and elements.

const params = () => new URLSearchParams(location.search)
const onWatch = () => location.pathname === '/watch'

export const currentVideoId = () => (onWatch() ? params().get('v') : null)
export const currentListId = () => (onWatch() ? params().get('list') : null)
/** Position of the video in the playlist, from 1. null: not in the URL. */
export const currentIndex = () => Number(params().get('index')) || null

/**
 * The YouTube playlist panel of the watch page. The page has one beside the video and can have
 * one below it (narrow windows): take the one whose box shows now.
 */
export function youtubePanel(): HTMLElement | null {
  const panels = document.querySelectorAll<HTMLElement>(
    'ytd-watch-flexy ytd-playlist-panel-renderer#playlist',
  )
  for (const p of panels) {
    if (p.parentElement && p.parentElement.getClientRects().length > 0) return p
  }
  return null
}

/** The YouTube theme: the page has the `dark` attribute in the dark theme. */
export const youtubeTheme = () => (document.documentElement.hasAttribute('dark') ? 'dark' : 'light')

/** The main video element of the player. */
export const playerVideo = () =>
  document.querySelector<HTMLVideoElement>('#movie_player video.html5-main-video')

/** A text field or other element where keys are typed. */
export function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el) return false
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)
}
