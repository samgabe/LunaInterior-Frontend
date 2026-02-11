import { defineStore } from 'pinia'
import api from '@/config/axios'
import { useAuthStore } from './auth'

const unwrap = (response) => response?.data?.data ?? response?.data
const getErrorMessage = (err, fallback) =>
  err?.response?.data?.error?.message ||
  err?.response?.data?.error ||
  err?.response?.data?.message ||
  fallback

export const useMessageStore = defineStore('message', {
  state: () => ({
    conversations: new Map(), // Map<userId, Message[]>
    activeConversationUserId: null,
    activeConversationUser: null, // Store the full user object
    loading: false,
    error: null,
    unreadCounts: new Map(), // Map<userId, number>
    conversationList: [], // List of users we have conversations with
  }),

  getters: {
    activeConversation: (state) => {
      if (!state.activeConversationUserId) return []
      return state.conversations.get(state.activeConversationUserId) || []
    },

    totalUnreadCount: (state) => {
      let total = 0
      state.unreadCounts.forEach(count => {
        total += count
      })
      return total
    },

    getCurrentUserId: () => {
      const authStore = useAuthStore()
      return authStore.user?.user?.id || authStore.user?.id
    }
  },

  actions: {
    async sendMessage(receiverId, content) {
      const senderId = this.getCurrentUserId
      if (!senderId) {
        this.error = 'User not authenticated'
        return null
      }

      this.loading = true
      this.error = null

      try {
        const response = await api.post('/messages', {
          sender_id: senderId,
          receiver_id: receiverId,
          content: content
        })

        const newMessage = unwrap(response)

        // Add message to the conversation
        const conversationKey = receiverId
        if (!this.conversations.has(conversationKey)) {
          this.conversations.set(conversationKey, [])
        }
        this.conversations.get(conversationKey).push(newMessage)

        return newMessage
      } catch (err) {
        this.error = getErrorMessage(err, 'Failed to send message')
        console.error('Send message error:', err)
        return null
      } finally {
        this.loading = false
      }
    },

    async fetchConversation(otherUserId) {
      const currentUserId = this.getCurrentUserId
      if (!currentUserId) {
        this.error = 'User not authenticated'
        return
      }

      this.loading = true
      this.error = null

      try {
        const response = await api.get(`/messages/${currentUserId}/${otherUserId}`)

        const payload = unwrap(response)
        const messages = Array.isArray(payload) ? payload : []
        this.conversations.set(otherUserId, messages)

        // Calculate unread count for this conversation
        const unreadCount = messages.filter(
          msg => msg.receiver_id === currentUserId && !msg.is_read
        ).length
        this.unreadCounts.set(otherUserId, unreadCount)

        return messages
      } catch (err) {
        this.error = getErrorMessage(err, 'Failed to fetch conversation')
        console.error('Fetch conversation error:', err)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchConversationList() {
      this.loading = true
      this.error = null

      try {
        // Fetch all users (or users you have conversations with)
        const response = await api.get('/users')

        const payload = unwrap(response)
        const usersData = Array.isArray(payload)
          ? payload
          : (Array.isArray(payload?.users) ? payload.users : [])

        const currentUserId = this.getCurrentUserId

        this.conversationList = usersData.filter(user => user && user.id && user.id !== currentUserId)

        return this.conversationList
      } catch (err) {
        this.error = getErrorMessage(err, 'Failed to fetch users')
        console.error('Fetch conversation list error:', err)
        return []
      } finally {
        this.loading = false
      }
    },

    async markAsRead(messageId) {
      try {
        await api.put(`/messages/${messageId}/read`)

        // Update local state
        this.conversations.forEach((messages, userId) => {
          const messageIndex = messages.findIndex(m => m.id === messageId)
          if (messageIndex !== -1) {
            messages[messageIndex].is_read = true
            
            // Update unread count
            const currentUserId = this.getCurrentUserId
            const unreadCount = messages.filter(
              msg => msg.receiver_id === currentUserId && !msg.is_read
            ).length
            this.unreadCounts.set(userId, unreadCount)
          }
        })
      } catch (err) {
        console.error('Mark as read error:', err)
      }
    },

    async markConversationAsRead(otherUserId) {
      const currentUserId = this.getCurrentUserId
      const messages = this.conversations.get(otherUserId) || []
      
      const unreadMessages = messages.filter(
        msg => msg.receiver_id === currentUserId && !msg.is_read
      )

      for (const message of unreadMessages) {
        await this.markAsRead(message.id)
      }
    },

    async setActiveConversation(userId) {
      this.activeConversationUserId = userId
      
      // Find the user details from conversation list
      const user = this.conversationList.find(u => u.id === userId)
      this.activeConversationUser = user
      
      // Fetch conversation if not already loaded
      if (!this.conversations.has(userId)) {
        await this.fetchConversation(userId)
      }
      
      // Mark as read
      await this.markConversationAsRead(userId)
    },

    clearActiveConversation() {
      this.activeConversationUserId = null
      this.activeConversationUser = null
    },

    getUnreadCount(userId) {
      return this.unreadCounts.get(userId) || 0
    },

    // Real-time update handler (call this from WebSocket or polling)
    addIncomingMessage(message) {
      const currentUserId = this.getCurrentUserId
      const otherUserId = message.sender_id === currentUserId 
        ? message.receiver_id 
        : message.sender_id

      if (!this.conversations.has(otherUserId)) {
        this.conversations.set(otherUserId, [])
      }

      const conversation = this.conversations.get(otherUserId)
      
      // Check if message already exists (prevent duplicates)
      const exists = conversation.some(m => m.id === message.id)
      if (!exists) {
        conversation.push(message)

        // Update unread count if it's an incoming message
        if (message.receiver_id === currentUserId && !message.is_read) {
          const currentCount = this.unreadCounts.get(otherUserId) || 0
          this.unreadCounts.set(otherUserId, currentCount + 1)
        }
      }
    },

    clearError() {
      this.error = null
    },

    resetStore() {
      this.conversations.clear()
      this.activeConversationUserId = null
      this.activeConversationUser = null
      this.loading = false
      this.error = null
      this.unreadCounts.clear()
      this.conversationList = []
    }
  }
})
