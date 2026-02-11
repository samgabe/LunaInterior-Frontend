import { defineStore } from 'pinia'
import api from '@/config/axios'

const unwrap = (response) => response?.data?.data ?? response?.data
const getErrorMessage = (error, fallback) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.error ||
  error?.response?.data?.message ||
  fallback

export const useUserStore = defineStore('user', {
  state: () => ({
    users: [],
    selectedUser: null,
    loading: false,
    error: null,
    pagination: {
      skip: 0,
      limit: 10,
      total: 0
    }
  }),

  getters: {
    activeUsers: (state) => state.users.filter(user => user.is_active),
    designers: (state) => state.users.filter(user => user.role === 'designer'),
    clients: (state) => state.users.filter(user => user.role === 'client'),
    admins: (state) => state.users.filter(user => user.role === 'admin'),
  },

  actions: {
    async fetchUsers(skip = 0, limit = 10) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/users', { params: { skip, limit, t: Date.now() } })
        const payload = unwrap(response)

        this.users = payload.users || []
        this.pagination.skip = skip
        this.pagination.limit = limit
        this.pagination.total = payload.count || this.users.length
        return this.users
      } catch (error) {
        this.error = getErrorMessage(error, 'Failed to fetch users')
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchAdminUsers(skip = 0, limit = 100) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/users/admin/manage', { params: { skip, limit, t: Date.now() } })
        const payload = unwrap(response)
        this.users = payload.users || []
        this.pagination.skip = skip
        this.pagination.limit = limit
        this.pagination.total = payload.count || this.users.length
        return this.users
      } catch (error) {
        if (error?.response?.status === 404) {
          // Fallback for servers that haven't yet deployed the admin route
          const fallback = await api.get('/users', { params: { skip, limit, t: Date.now() } })
          const payload = unwrap(fallback)
          this.users = payload.users || []
          this.pagination.skip = skip
          this.pagination.limit = limit
          this.pagination.total = payload.count || this.users.length
          return this.users
        }
        this.error = getErrorMessage(error, 'Failed to fetch admin users')
        throw error
      } finally {
        this.loading = false
      }
    },

    async adminUpdateUser(userId, updateData) {
      this.loading = true
      this.error = null
      try {
        const response = await api.patch(`/users/admin/${userId}`, updateData)
        const payload = unwrap(response)
        const index = this.users.findIndex((u) => u.id === userId)
        if (index !== -1) this.users[index] = payload
        if (this.selectedUser?.id === userId) this.selectedUser = payload
        return payload
      } catch (error) {
        this.error = getErrorMessage(error, 'Failed to update user')
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchUserById(userId) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get(`/users/${userId}`)
        this.selectedUser = unwrap(response)
        return this.selectedUser
      } catch (error) {
        this.error = getErrorMessage(error, 'Failed to fetch user')
        throw error
      } finally {
        this.loading = false
      }
    },

    clearSelectedUser() {
      this.selectedUser = null
    },

    clearError() {
      this.error = null
    },
  },
})
