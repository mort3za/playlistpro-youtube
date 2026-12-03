import { browserLang, setMessages, type Messages } from './core'
import en from './locales/en'

export * from './core'

// Each language is a separate chunk: a page loads only the one it shows. Only English for now:
// to add a language, add locales/<code>.ts with the same keys as en.ts.
const loaders = import.meta.glob<{ default: Messages }>(['./locales/*.ts', '!./locales/en.ts'])

/** Load and use the browser language, when there is a translation, else English. */
export async function loadLocale(): Promise<string> {
  const lang = browserLang()
  const msgs = (await loaders[`./locales/${lang}.ts`]?.())?.default
  setMessages(msgs ? lang : 'en', msgs ?? en)
  return msgs ? lang : 'en'
}
