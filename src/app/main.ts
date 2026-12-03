import { createApp } from 'vue'
import '@/shared/styles/main.css'
import { loadLocale, uiDir } from '@/shared/i18n'
import { useSettings } from '@/shared/settings'
import App from './App.vue'
import { router } from './router'

// Mount when the settings and the interface language are loaded, so the page does not show
// the defaults or English first.
const { loaded } = useSettings()
void Promise.all([loaded, loadLocale()]).then(([, lang]) => {
  document.documentElement.lang = lang
  document.documentElement.dir = uiDir()
  createApp(App).use(router).mount('#app')
})
