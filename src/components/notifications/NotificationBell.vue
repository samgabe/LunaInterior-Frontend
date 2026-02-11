<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import NotificationItem from './NotificationItem.vue'

const notificationStore = useNotificationStore()
const authStore = useAuthStore()
const isOpen = ref(false)
let eventSource = null
let sseDisabled = false

const userId = computed(() => authStore.user?.id || authStore.user?.user?.id)

const connectSSE = () => {
  if (sseDisabled) return
  if (!userId.value || !authStore.token) return
  if (eventSource) eventSource.close()
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080'
  eventSource = new EventSource(`${baseUrl}/notifications/stream/${userId.value}?token=${authStore.token}`)
  eventSource.addEventListener('notification', (event) => {
    try {
      const notif = JSON.parse(event.data)
      const exists = (notificationStore.notifications || []).some((n) => n.id === notif.id)
      if (!exists) notificationStore.addNotification(notif)
    } catch {
      // ignore malformed SSE payload
    }
  })
  eventSource.onerror = () => {
    // Avoid repeated reconnect loops when backend doesn't expose SSE route yet
    sseDisabled = true
    if (eventSource) eventSource.close()
    eventSource = null
  }
}

watch(
  userId,
  async (id) => {
    if (!id) return
    if (!Array.isArray(notificationStore.notifications) || notificationStore.notifications.length === 0) {
      try {
        await notificationStore.fetchNotifications()
      } catch {
        // handled in store
      }
    }
    connectSSE()
  },
  { immediate: true }
)

onMounted(async () => {
  connectSSE()
})

onBeforeUnmount(() => {
  if (eventSource) eventSource.close()
  eventSource = null
})

const notifications = computed(() =>
  Array.isArray(notificationStore.notifications) ? notificationStore.notifications : []
)
const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}
</script>

<template>
  <div class="relative">
    <button
      @click="toggleDropdown"
      class="relative p-2 rounded hover:bg-stone-100 transition"
      aria-label="Open notifications"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-current transition" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14V11a6 6 0 10-12 0v3c0 .386-.145.735-.405 1.005L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>

      <span
        v-if="notifications.length"
        class="absolute top-0 right-0 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1 text-xs font-bold leading-none text-white bg-amber-500 rounded-full"
      >
        {{ notifications.length }}
      </span>
    </button>

    <div
      v-show="isOpen"
      class="absolute right-0 mt-2 w-[calc(100vw-2rem)] max-w-80 bg-stone-900 text-white shadow-lg rounded-md overflow-hidden z-50 border border-stone-700"
    >
      <div class="p-2">
        <div v-if="notifications.length === 0" class="text-stone-400 text-center py-4">
          No notifications
        </div>
        <NotificationItem
          v-for="notif in notifications.slice(0, 5)"
          :key="notif.id"
          :notification="notif"
          class="hover:bg-stone-800 transition"
        />
      </div>
    </div>
  </div>
</template>
