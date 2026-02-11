<template>
  <div class="bg-white border-t border-gray-200 p-4">
    <div class="flex items-end space-x-2">
      <!-- Text Input -->
      <div class="flex-1 relative">
        <textarea
          ref="textareaRef"
          v-model="messageText"
          @keydown.enter.exact.prevent="handleSend"
          @keydown.shift.enter="handleNewLine"
          @input="adjustHeight"
          :disabled="disabled"
          placeholder="Type a message..."
          rows="1"
          class="w-full px-4 py-3 pr-12 rounded-2xl border border-gray-300 focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 outline-none resize-none transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
          :class="{ 'bg-gray-50': disabled }"
        ></textarea>

        <!-- Character count (optional) -->
        <div v-if="messageText.length > 0" 
             class="absolute bottom-2 right-2 text-xs text-gray-400">
          {{ messageText.length }}
        </div>
      </div>

      <!-- Send Button -->
      <button
        @click="handleSend"
        :disabled="!canSend || disabled"
        class="p-3 rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        :class="canSend && !disabled
          ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-md hover:shadow-lg' 
          : 'bg-gray-200 text-gray-400'"
      >
        <svg v-if="!disabled" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
        </svg>
        <svg v-else class="w-6 h-6 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>
    </div>

    <!-- Info text -->
    <p class="text-xs text-gray-400 mt-2 text-center">
      Press Enter to send, Shift+Enter for new line
    </p>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, defineEmits, defineProps } from 'vue'

const props = defineProps({
  disabled: {
    type: Boolean,
    default: false
  },
  maxLength: {
    type: Number,
    default: 1000
  }
})

const emit = defineEmits(['send'])

const messageText = ref('')
const textareaRef = ref(null)

const canSend = computed(() => {
  return messageText.value.trim().length > 0 && 
         messageText.value.length <= props.maxLength
})

const handleSend = () => {
  if (!canSend.value || props.disabled) return

  const text = messageText.value.trim()
  if (text) {
    emit('send', text)
    messageText.value = ''
    resetHeight()
  }
}

const handleNewLine = (event) => {
  // Allow Shift+Enter to create new line
  // The default behavior will handle it
}

const adjustHeight = async () => {
  await nextTick()
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    const newHeight = Math.min(textareaRef.value.scrollHeight, 150) // Max height 150px
    textareaRef.value.style.height = `${newHeight}px`
  }
}

const resetHeight = async () => {
  await nextTick()
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
  }
}
</script>