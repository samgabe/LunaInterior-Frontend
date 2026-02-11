<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
})
</script>

<template>
  <div class="bg-white p-4 rounded shadow hover:shadow-md transition">
    <h3 class="text-md font-semibold mb-1">{{ task.title }}</h3>
    <p class="text-gray-600 text-sm mb-2">{{ task.description || 'No description' }}</p>
    <div class="text-sm text-gray-500">
      Status: <span class="font-medium">{{ task.status }}</span>
    </div>
    <div class="text-sm text-gray-400">
      Due: {{ task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date' }}
    </div>
  </div>
</template>
