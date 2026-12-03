import { ref, watch } from 'vue'
import { getSettings, onStorageKey, patchSettings } from './storage'
import { DEFAULT_SETTINGS, type Settings } from './types'

// One copy of the settings for a page (app, popup or YouTube tab). Edits save automatically.
const settings = ref<Settings>({ ...DEFAULT_SETTINGS })

// Last value known to be in storage. Other pages can change settings too, so we reload on
// change, and save only real edits made on this page.
let stored = ''
async function refresh() {
  const value = await getSettings()
  stored = JSON.stringify(value)
  settings.value = value
}

let timer: ReturnType<typeof setTimeout> | undefined
/** Edit not saved yet. */
let pending: string | null = null
watch(
  settings,
  (value) => {
    const json = JSON.stringify(value)
    if (json === stored) return
    stored = json
    pending = json
    clearTimeout(timer)
    timer = setTimeout(() => void saveNow(), 300)
  },
  { deep: true },
)

/** Save the last edit now, not after the delay. The toolbar popup can close before the delay ends. */
export async function saveNow() {
  clearTimeout(timer)
  if (pending === null) return
  const json = pending
  pending = null
  // A plain copy: chrome.storage saves a nested Vue proxy as an object.
  await patchSettings(JSON.parse(json))
}

/** Resolves when the settings are loaded from storage. */
let loaded: Promise<void> | undefined
export function useSettings() {
  if (!loaded) {
    loaded = refresh()
    onStorageKey('settings', refresh)
  }
  return { settings, loaded }
}
