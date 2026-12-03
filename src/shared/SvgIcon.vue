<script setup lang="ts">
import { icons, type IconName } from './icons'

// `fill`: a solid icon (the saved bookmark, the heart), not a line.
defineProps<{ name: IconName; fill?: boolean }>()
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    :fill="fill ? 'currentColor' : 'none'"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="shrink-0"
  >
    <path v-for="d in icons[name]" :key="d" :d="d" />
  </svg>
</template>
