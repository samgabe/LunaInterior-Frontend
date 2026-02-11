<script setup>
import { useToast } from '@/composables/useToast'

const { toasts, remove } = useToast()

const handleClose = (id) => {
  remove(id)
}
</script>

<template>
  <div class="fixed top-5 right-5 z-50 flex flex-col gap-2">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      :class="[
        'px-4 py-2 rounded shadow text-white flex items-center justify-between min-w-[200px] max-w-xs',
        toast.type === 'success' ? 'bg-green-500' :
        toast.type === 'error' ? 'bg-red-500' :
        toast.type === 'warning' ? 'bg-yellow-500 text-black' :
        'bg-blue-500'
      ]"
    >
      <span>{{ toast.message }}</span>
      <button @click="handleClose(toast.id)" class="ml-4 font-bold"> × </button>
    </div>
  </div>
</template>

<style scoped>
/* Optional: smooth fade-in/fade-out */
</style>
