<template>
  <header class="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-stone-200 bg-white/95 px-3 shadow-sm backdrop-blur sm:px-6 lg:px-8">
    <div class="flex items-center gap-3 min-w-0">
      <button
        class="lg:hidden p-2 rounded-md border border-stone-300 text-stone-700 hover:bg-stone-100"
        @click="$emit('toggle-sidebar')"
      >
        <Bars3Icon class="w-5 h-5" />
      </button>
      <div class="min-w-0">
        <p class="text-xs text-stone-500 uppercase tracking-wide">Workspace</p>
        <h1 class="text-base sm:text-lg text-stone-900 font-semibold truncate">{{ pageTitle }}</h1>
      </div>
    </div>

    <div class="flex items-center gap-2 sm:gap-3">
      <NotificationBell class="text-stone-700" />
      <button
        class="hidden rounded-md border border-stone-300 px-3 py-2 text-sm text-stone-700 hover:bg-stone-100 sm:inline-flex"
        @click="router.push('/home')"
      >
        Site
      </button>
      <button
        class="px-3 py-2 text-sm rounded-md bg-stone-900 text-white hover:bg-stone-800"
        @click="logout"
      >
        Logout
      </button>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import NotificationBell from '@/components/notifications/NotificationBell.vue'
import { Bars3Icon } from '@heroicons/vue/24/outline'

defineEmits(['toggle-sidebar'])

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const pageTitle = computed(() => route.name ?? 'Dashboard')

const logout = async () => {
  await authStore.logout()
  router.push('/login')
}
</script>
