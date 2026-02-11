<script setup>
import { computed } from 'vue'

const props = defineProps({
  notification: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['mark-read', 'delete'])

const isUnread = computed(() => !props.notification.is_read)

const formattedDate = computed(() => {
  return new Date(props.notification.created_at).toLocaleString()
})

const markAsRead = () => {
  emit('mark-read', props.notification.id)
}

const deleteNotification = () => {
  emit('delete', props.notification.id)
}
</script>

<template>
  <div
    class="flex items-start justify-between gap-4 rounded-lg border p-4 transition"
    :class="isUnread
      ? 'border-amber-400 bg-stone-800'
      : 'border-stone-700 bg-stone-900'"
  >
    <!-- Left: content -->
    <div class="flex-1">
      <p
        class="text-sm"
        :class="isUnread ? 'text-white font-medium' : 'text-stone-400'"
      >
        {{ notification.message }}
      </p>

      <p class="mt-1 text-xs text-stone-500">
        {{ formattedDate }}
      </p>
    </div>

    <!-- Right: actions -->
    <div class="flex flex-col items-end gap-2">
      <span
        v-if="isUnread"
        class="text-xs px-2 py-0.5 rounded bg-amber-400 text-stone-900 font-semibold"
      >
        NEW
      </span>

      <button
        v-if="isUnread"
        @click="markAsRead"
        class="text-xs text-amber-400 hover:text-amber-300"
      >
        Mark read
      </button>

      <button
        @click="deleteNotification"
        class="text-xs text-red-500 hover:text-red-400"
      >
        Delete
      </button>
    </div>
  </div>
</template>
