<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { t } from '@/shared/i18n'
import Icon from '@/shared/SvgIcon.vue'
import { navLinks } from '@/shared/nav'

const linkClass =
  'flex items-center gap-3 rounded border-s-2 border-transparent px-3 py-2.5 text-[15px] text-neutral-300 hover:bg-panel hover:text-fg'

const route = useRoute()
// Narrow windows: the nav is a drawer. It closes when a page opens.
const menuOpen = ref(false)
watch(
  () => route.path,
  () => (menuOpen.value = false),
)
</script>

<template>
  <div class="min-h-screen font-sans md:flex" @keydown.esc="menuOpen = false">
    <header class="sticky top-0 z-30 flex h-14 items-center gap-1 bg-surface px-2 md:hidden">
      <button
        class="rounded p-2 text-neutral-300 hover:bg-panel hover:text-fg"
        :title="t('app.menu')"
        :aria-label="t('app.openMenu')"
        @click="menuOpen = true"
      >
        <Icon name="menu" class="size-5" />
      </button>
      <RouterLink to="/settings" class="flex items-center gap-2 px-1">
        <img src="/icons/icon.svg" alt="" class="size-6" />
        <span class="font-semibold">PlaylistPro</span>
      </RouterLink>
    </header>
    <div
      v-if="menuOpen"
      class="fixed inset-0 z-40 bg-black/60 md:hidden"
      @click="menuOpen = false"
    />
    <nav
      class="fixed inset-y-0 start-0 z-50 flex h-screen w-56 shrink-0 flex-col gap-1 overflow-y-auto bg-surface p-3 transition-[translate,visibility] md:sticky md:translate-x-0 md:shadow-none md:transition-none"
      :class="
        menuOpen
          ? 'shadow-xl shadow-black/50'
          : 'invisible -translate-x-full md:visible rtl:translate-x-full md:rtl:translate-x-0'
      "
    >
      <RouterLink to="/settings" class="mb-3 flex items-center gap-2 px-3 py-2">
        <img src="/icons/icon.svg" alt="" class="size-7" />
        <span class="text-lg font-semibold">PlaylistPro</span>
      </RouterLink>
      <RouterLink
        v-for="link in navLinks"
        :key="link.to"
        :to="link.to"
        :class="linkClass"
        active-class="bg-panel !border-accent !text-fg"
      >
        <Icon :name="link.icon" class="size-5" />
        {{ t(link.label) }}
      </RouterLink>
    </nav>
    <main class="min-w-0 flex-1 p-4 md:p-6">
      <RouterView />
    </main>
  </div>
</template>
