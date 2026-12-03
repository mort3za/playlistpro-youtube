import { createApp } from 'vue'
import '@/shared/styles/main.css'
import { loadLocale, uiDir } from '@/shared/i18n'
import { useSettings } from '@/shared/settings'
import ToolbarPopup from './ToolbarPopup.vue'

// Load the settings and the interface language first: the popup must not show the defaults (a
// wrong switch) or English for a moment.
const { loaded } = useSettings()
void Promise.all([loaded, loadLocale()]).then(([, lang]) => {
  document.documentElement.lang = lang
  document.documentElement.dir = uiDir()
  createApp(ToolbarPopup).mount('#app')
})
