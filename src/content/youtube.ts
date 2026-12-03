import { watch } from 'vue'
import { loadLocale } from '@/shared/i18n'
import { useSettings } from '@/shared/settings'
import { mountInShadow } from './mount'
import { isTyping, youtubePanel, youtubeTheme } from './youtube/page'
import PlaylistPanel from './youtube/PlaylistPanel.vue'
import { nextItem, play, prevItem, startSession, state, syncUrl } from './youtube/session'

// Our list takes the place of the YouTube playlist panel: the YouTube panel is hidden, and our
// host goes just before it, so the page layout stays the same.
const PAGE_CSS = `
html[data-playlistpro] ytd-watch-flexy ytd-playlist-panel-renderer#playlist { display: none !important; }
playlistpro-root { margin-bottom: 24px; }
`

const { settings, loaded } = useSettings()

function place(host: HTMLElement) {
  const panel = state.listId ? youtubePanel() : null
  document.documentElement.toggleAttribute('data-playlistpro', !!panel)
  if (!panel) {
    host.remove()
    return
  }
  if (host.nextElementSibling !== panel) panel.before(host)
  host.dataset.theme = youtubeTheme()
}

/** Shift+N / Shift+P and the player's next and previous buttons follow our list. */
function followOurOrder() {
  const active = () => !!state.listId && settings.value.followOrder
  const go = (e: Event, dir: 1 | -1) => {
    const item = dir === 1 ? nextItem.value : prevItem.value
    // Nothing more in our list: YouTube does what it does.
    if (!item) return
    e.preventDefault()
    e.stopImmediatePropagation()
    play(item)
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (!active() || !e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) {
        return
      }
      const key = e.key.toLowerCase()
      if (key === 'n') go(e, 1)
      else if (key === 'p') go(e, -1)
    },
    true,
  )
  window.addEventListener(
    'click',
    (e) => {
      if (!active()) return
      const button = (e.target as Element | null)?.closest?.('.ytp-next-button, .ytp-prev-button')
      if (button) go(e, button.classList.contains('ytp-next-button') ? 1 : -1)
    },
    true,
  )
}

async function start() {
  // The interface language is loaded first, so the UI does not show English for a moment.
  await Promise.all([loadLocale(), loaded])
  await startSession()

  const style = document.createElement('style')
  style.textContent = PAGE_CSS
  document.head.append(style)
  const host = mountInShadow(PlaylistPanel)

  // YouTube is a single page app: follow its page changes. The event is the fast path, the
  // timer catches what it misses (and the panel moving between layouts).
  document.addEventListener('yt-navigate-finish', () => {
    syncUrl()
    place(host)
  })
  setInterval(() => {
    syncUrl()
    place(host)
  }, 500)
  watch(
    () => settings.value.enabled,
    () => {
      syncUrl()
      place(host)
    },
  )
  followOurOrder()
  place(host)
}

void start()
