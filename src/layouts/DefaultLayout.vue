<template>
  <div class="min-h-screen flex flex-col bg-white">
    <SiteHeader v-if="showSiteChrome" />
    <main class="flex-1">
      <router-view />
    </main>
    <SiteFooter v-if="showSiteChrome" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SiteHeader from '@/components/common/SiteHeader.vue'
import SiteFooter from '@/components/common/SiteFooter.vue'

const route = useRoute()
const showSiteChrome = computed(() => !['Login', 'Register'].includes(String(route.name || '')))
</script>

<style scoped>
/* Optional default page styling */
</style>
