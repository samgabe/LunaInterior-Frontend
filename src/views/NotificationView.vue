<script setup>
import { ref, computed, watch } from 'vue'
import { useNotificationStore } from '@/stores/notification'
import { useAuthStore } from '@/stores/auth'
import NotificationCard from '@/components/notifications/NotificationCard.vue'

const notificationStore = useNotificationStore()
const authStore = useAuthStore()

const skip = ref(0)
const limit = ref(20)
const loadingMore = ref(false)

const notifications = computed(() =>
  Array.isArray(notificationStore.notifications) ? notificationStore.notifications : []
)
const hasUnread = computed(() => notificationStore.hasUnreadNotifications)

// ✅ Watch the actual authenticated user ID
watch(
  () => authStore.user?.id || authStore.user?.user?.id,
  async (userId) => {
    if (!userId) return

    if (!Array.isArray(notificationStore.notifications) || notificationStore.notifications.length === 0) {
      try {
        await notificationStore.fetchNotifications(skip.value, limit.value)
      } catch {
        // handled in store
      }
    }
  },
  { immediate: true }
)

const markAllAsRead = async () => {
  await notificationStore.markAllAsRead()
}

const loadMore = async () => {
  loadingMore.value = true
  skip.value += limit.value
  await notificationStore.fetchNotifications(skip.value, limit.value)
  loadingMore.value = false
}

const deleteNotification = async (id) => {
  await notificationStore.deleteNotification(id)
}
</script>

<template>
  <div class="space-y-3">
    <NotificationCard
      v-for="notif in notifications"
      :key="notif.id"
      :notification="notif"
      @mark-read="notificationStore.markAsRead"
      @delete="notificationStore.deleteNotification"
    />
  </div>
</template>

<style scoped>
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.479);
  border-radius: 3px;
}
</style>
