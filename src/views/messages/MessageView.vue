<template>
  <div class="flex min-h-[32rem] flex-col overflow-hidden rounded-xl bg-gray-50 md:h-[calc(100vh-9rem)] md:flex-row">
    <!-- Sidebar - Conversation List -->
    <div
      :class="[
        'w-full border-gray-200 bg-white md:flex md:w-80 md:flex-col md:border-r',
        messageStore.activeConversationUserId ? 'hidden' : 'flex flex-col'
      ]"
    >
      <!-- Header -->
      <div class="p-4 border-b border-gray-200">
        <h2 class="text-xl font-semibold text-gray-800">Messages</h2>
        <p class="text-sm text-gray-500 mt-1">
          {{ messageStore.totalUnreadCount > 0 ? `${messageStore.totalUnreadCount} unread` : 'No new messages' }}
        </p>
      </div>

      <!-- Conversation List -->
      <div class="flex-1 overflow-y-auto">
        <div v-if="loading && messageStore.conversationList.length === 0" class="p-4 text-center">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p class="text-sm text-gray-500 mt-2">Loading conversations...</p>
        </div>

        <div v-else-if="messageStore.conversationList.length === 0" class="p-4 text-center text-gray-500">
          <svg class="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
          </svg>
          <p>No conversations yet</p>
          <p class="text-sm mt-2">Start messaging with your team</p>
        </div>

        <div
          v-for="user in messageStore.conversationList"
          :key="user.id"
          @click="selectConversation(user.id)"
          :class="[
            'p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors',
            messageStore.activeConversationUserId === user.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
          ]"
        >
          <div class="flex items-start justify-between">
            <div class="flex items-start space-x-3 flex-1">
              <!-- Avatar -->
              <div v-if="user.avatar_url" class="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                <img :src="user.avatar_url" :alt="getUserFullName(user)" class="w-full h-full object-cover">
              </div>
              <div v-else class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold flex-shrink-0">
                {{ getInitials(getUserFullName(user)) }}
              </div>

              <!-- Content -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between">
                  <h3 class="font-semibold text-gray-800 truncate">
                    {{ getUserFullName(user) }}
                  </h3>
                </div>
                <p class="text-xs text-gray-500 mt-1">
                  {{ user.role }}
                </p>
              </div>
            </div>

            <!-- Unread Badge -->
            <div v-if="messageStore.getUnreadCount(user.id) > 0" 
                 class="ml-2 bg-blue-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0">
              {{ messageStore.getUnreadCount(user.id) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Chat Area -->
    <div
      :class="[
        'flex-1 flex-col',
        messageStore.activeConversationUserId ? 'flex' : 'hidden md:flex'
      ]"
    >
      <!-- No conversation selected -->
      <div v-if="!messageStore.activeConversationUserId" class="flex-1 flex items-center justify-center text-gray-400">
        <div class="text-center">
          <svg class="w-24 h-24 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <p class="text-lg font-medium">Select a conversation to start messaging</p>
        </div>
      </div>

      <!-- Active Conversation -->
      <template v-else>
        <!-- Chat Header -->
        <div class="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <button
              class="inline-flex items-center rounded-md p-1 text-gray-500 hover:bg-gray-100 md:hidden"
              @click="messageStore.clearActiveConversation()"
              aria-label="Back to conversations"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div v-if="activeUser?.avatar_url" class="w-10 h-10 rounded-full overflow-hidden">
              <img :src="activeUser.avatar_url" :alt="getUserFullName(activeUser)" class="w-full h-full object-cover">
            </div>
            <div v-else class="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
              {{ getInitials(getUserFullName(activeUser)) }}
            </div>
            <div>
              <h3 class="font-semibold text-gray-800">{{ getUserFullName(activeUser) }}</h3>
              <p class="text-sm text-gray-500 capitalize">{{ activeUser?.role }}</p>
            </div>
          </div>
          
          <button @click="messageStore.clearActiveConversation()" class="text-gray-400 hover:text-gray-600">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Messages Container -->
        <div ref="messagesContainer" class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          <div v-if="messageStore.loading" class="text-center py-8">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>

          <div v-else-if="messageStore.activeConversation.length === 0" class="text-center py-8 text-gray-500">
            <p>No messages yet. Start the conversation!</p>
          </div>

          <MessageBubble
            v-for="message in messageStore.activeConversation"
            :key="message.id"
            :message="message"
            :is-own="message.sender_id === currentUserId"
          />
        </div>

        <!-- Message Input -->
        <MessageInput 
          @send="handleSendMessage"
          :disabled="messageStore.loading"
        />
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useMessageStore } from '@/stores/message'
import { useAuthStore } from '@/stores/auth'
import MessageBubble from '@/components/messages/MessageBubble.vue'
import MessageInput from '@/components/messages/MessageInput.vue'

const route = useRoute()
const messageStore = useMessageStore()
const authStore = useAuthStore()

const messagesContainer = ref(null)
const loading = ref(false)

const currentUserId = computed(() => authStore.user?.user?.id || authStore.user?.id)

const activeUser = computed(() => {
  return messageStore.activeConversationUser
})

const getUserFullName = (user) => {
  if (!user) return 'Unknown User'
  return `${user.first_name} ${user.last_name}`
}

const selectConversation = async (userId) => {
  await messageStore.setActiveConversation(userId)
  scrollToBottom()
}

const handleSendMessage = async (content) => {
  if (!content.trim() || !messageStore.activeConversationUserId) return

  await messageStore.sendMessage(messageStore.activeConversationUserId, content)
  scrollToBottom()
}

const getInitials = (name) => {
  if (!name) return '?'
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// Watch for new messages and scroll
watch(() => messageStore.activeConversation, () => {
  scrollToBottom()
}, { deep: true })

onMounted(async () => {
  loading.value = true
  
  try {
    // Fetch the list of users/conversations
    await messageStore.fetchConversationList()

    // If there's a userId in the route params, open that conversation
    if (route.params.userId) {
      await messageStore.setActiveConversation(route.params.userId)
    } else if (messageStore.conversationList.length > 0) {
      // Start with the first available teammate to make chat immediately usable.
      await messageStore.setActiveConversation(messageStore.conversationList[0].id)
    }
  } catch (error) {
    console.error('Error loading messages:', error)
  } finally {
    loading.value = false
  }
})
</script>
