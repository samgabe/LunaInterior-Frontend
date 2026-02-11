<template>
  <div class="min-h-screen bg-stone-100 flex">
    <AppSidebar :is-open="sidebarOpen" @close="sidebarOpen = false" />

    <div class="flex-1 min-w-0 lg:pl-72 flex flex-col">
      <AppHeader @toggle-sidebar="sidebarOpen = !sidebarOpen" />

      <main class="flex-1 overflow-auto px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <router-view />
      </main>

      <AppFooter />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AppSidebar from '@/components/common/AppSidebar.vue'
import AppHeader from '@/components/common/AppHeader.vue'
import AppFooter from '@/components/common/AppFooter.vue'

const sidebarOpen = ref(false)
</script>
