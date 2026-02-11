<template>
  <div :class="['flex', isOwn ? 'justify-end' : 'justify-start']">
    <div :class="[
      'max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-2xl shadow-sm',
      isOwn 
        ? 'bg-blue-500 text-white rounded-br-none' 
        : 'bg-white text-gray-800 rounded-bl-none'
    ]">
      <!-- Message Content -->
      <p class="text-sm leading-relaxed break-words whitespace-pre-wrap">
        {{ message.content }}
      </p>

      <!-- Timestamp and Read Status -->
      <div :class="[
        'flex items-center justify-end space-x-1 mt-1 text-xs',
        isOwn ? 'text-blue-100' : 'text-gray-400'
      ]">
        <span>{{ formatMessageTime(message.created_at) }}</span>
        
        <!-- Read indicator for own messages -->
        <svg v-if="isOwn && message.is_read" 
             class="w-4 h-4" 
             fill="currentColor" 
             viewBox="0 0 20 20">
          <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/>
        </svg>
        <svg v-else-if="isOwn && !message.is_read" 
             class="w-4 h-4" 
             fill="currentColor" 
             viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'

const props = defineProps({
  message: {
    type: Object,
    required: true
  },
  isOwn: {
    type: Boolean,
    default: false
  }
})

const formatMessageTime = (timestamp) => {
  if (!timestamp) return ''
  
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)

  // If today, show time
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
  }
  
  // If yesterday
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }
  
  // If within last week
  if (diffHours < 168) {
    return date.toLocaleDateString('en-US', { weekday: 'short' })
  }
  
  // Otherwise show date
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric' 
  })
}
</script>