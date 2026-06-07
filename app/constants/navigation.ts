// Navigation definition shared by the desktop sidebar and mobile bottom bar.
// Labels come from the German UI label map.

import { ui } from '~/constants/labels'

export interface NavItem {
  key: string
  label: string
  to: string
  icon: string
}

export const primaryNav: NavItem[] = [
  { key: 'today', label: ui.nav.today, to: '/', icon: 'i-lucide-sun' },
  { key: 'people', label: ui.nav.people, to: '/people', icon: 'i-lucide-users' },
  { key: 'me', label: ui.nav.me, to: '/me', icon: 'i-lucide-user-round' },
  { key: 'calendar', label: ui.nav.calendar, to: '/calendar', icon: 'i-lucide-calendar' },
  { key: 'todos', label: ui.nav.todos, to: '/todos', icon: 'i-lucide-check-check' }
]

export const secondaryNav: NavItem[] = [
  { key: 'inbox', label: ui.nav.inbox, to: '/inbox', icon: 'i-lucide-inbox' },
  { key: 'history', label: ui.nav.history, to: '/history', icon: 'i-lucide-history' }
]

// Items shown in the mobile bottom bar (the record button sits in the middle).
export const mobileNavLeft: NavItem[] = [
  { key: 'today', label: ui.nav.today, to: '/', icon: 'i-lucide-sun' },
  { key: 'people', label: ui.nav.people, to: '/people', icon: 'i-lucide-users' }
]

export const mobileNavRight: NavItem[] = [
  { key: 'todos', label: ui.nav.todos, to: '/todos', icon: 'i-lucide-check-check' },
  { key: 'me', label: ui.nav.me, to: '/me', icon: 'i-lucide-user-round' }
]
