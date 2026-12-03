import { ref, shallowRef } from 'vue'
import en, { type Key, type Messages, type Msg } from './locales/en'

export type { Key, Messages }

/** Language of the interface now. */
export const locale = ref('en')
const messages = shallowRef<Messages>(en)

const RTL = new Set(['ar', 'fa', 'he', 'ur'])
/** Text direction of the interface now, for the `dir` attribute. */
export const uiDir = () => (RTL.has(locale.value) ? 'rtl' : 'ltr')

/** The browser language code: "de" for "de-AT". */
export function browserLang(): string {
  const browser = globalThis.chrome?.i18n?.getUILanguage?.() ?? globalThis.navigator?.language
  return (browser ?? 'en').toLowerCase().split(/[-_]/)[0] ?? 'en'
}

export function setMessages(lang: string, msgs: Messages) {
  messages.value = msgs
  locale.value = lang
}

const numbers = (lang: string) => new Intl.NumberFormat(lang)

/**
 * The text of `key` in the interface language. `{name}` in the text takes `params.name`;
 * numbers are written in the digits of the language. A text with plural forms picks its form
 * by `params.n`.
 */
export function t(key: Key, params?: Record<string, string | number>): string {
  const lang = locale.value
  let msg: Msg = messages.value[key] ?? en[key]
  if (typeof msg !== 'string') {
    const n = Number(params?.n ?? 0)
    msg = msg[new Intl.PluralRules(lang).select(n)] ?? msg.other
  }
  if (!params) return msg
  return msg.replace(/\{(\w+)\}/g, (all, name: string) => {
    const v = params[name]
    if (v === undefined) return all
    return typeof v === 'number' ? numbers(lang).format(v) : v
  })
}

/** A number in the digits of the interface language. */
export const formatNumber = (n: number, options?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(locale.value, options).format(n)

const AGE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365.25 * 86400e3],
  ['month', 30.44 * 86400e3],
  ['week', 7 * 86400e3],
  ['day', 86400e3],
  ['hour', 3600e3],
  ['minute', 60e3],
]

/** "3 years ago", for a time in ms. */
export function formatAge(time: number, now = Date.now()): string {
  const ago = Math.max(0, now - time)
  const [unit, ms] = AGE_UNITS.find(([, ms]) => ago >= ms) ?? AGE_UNITS[AGE_UNITS.length - 1]!
  return new Intl.RelativeTimeFormat(locale.value, { numeric: 'auto' }).format(
    -Math.floor(ago / ms),
    unit,
  )
}
