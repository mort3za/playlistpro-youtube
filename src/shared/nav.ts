import type { Key } from './i18n'
import type { IconName } from './icons'

// Pages of the app. The app sidebar and the toolbar popup show them. `label`: the text key.
export interface NavLink {
  to: string
  label: Key
  icon: IconName
}

export const navLinks: NavLink[] = [
  { to: '/settings', label: 'nav.settings', icon: 'settings' },
  { to: '/credits', label: 'nav.credits', icon: 'credits' },
  { to: '/donate', label: 'nav.donate', icon: 'donate' },
]
