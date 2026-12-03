import { createRouter, createWebHashHistory } from 'vue-router'

// Hash history: extension pages have no server to resolve deep links.
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', redirect: '/settings' },
    { path: '/settings', component: () => import('./pages/SettingsPage.vue') },
    { path: '/credits', component: () => import('./pages/CreditsPage.vue') },
    { path: '/donate', component: () => import('./pages/DonatePage.vue') },
  ],
  // `#/settings#data` scrolls to the section with id "data".
  scrollBehavior: (to) => (to.hash ? { el: to.hash, top: 16 } : undefined),
})
