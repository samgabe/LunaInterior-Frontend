<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  notification: {
    type: Object,
    required: true,
  },
})
</script>

<template>
  <div
    class="bg-stone-900 p-3 rounded hover:bg-stone-800 flex justify-between items-center transition"
  >
    <p class="text-white text-sm">{{ notification.message }}</p>
    <span
      class="text-xs font-medium text-amber-400"
      v-if="!notification.is_read"
    >
      New
    </span>
  </div>
</template>
