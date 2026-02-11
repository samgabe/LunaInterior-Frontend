<script setup>
defineProps({
  message: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <div
    class="mb-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700"
    role="alert"
  >
    {{ message }}
  </div>
</template>
