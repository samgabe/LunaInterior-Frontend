// src/stores/files.js
import { defineStore } from 'pinia'
import api from '@/config/axios'

export const useFilesStore = defineStore('files', {
  state: () => ({
    files: [],
    uploadProgress: 0,
    loading: false,
    error: null,
  }),

  actions: {
    async uploadFile(file, metadata = {}) {
      this.loading = true
      this.error = null
      this.uploadProgress = 0

      try {
        const formData = new FormData()
        formData.append('file', file)
        
        // Add metadata
        Object.keys(metadata).forEach(key => {
          formData.append(key, metadata[key])
        })

        const response = await api.post('/files/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            this.uploadProgress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            )
          },
        })

        this.files.unshift(response.data)
        this.uploadProgress = 0
        return response.data
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to upload file'
        this.uploadProgress = 0
        throw error
      } finally {
        this.loading = false
      }
    },

    async deleteFile(id) {
      this.loading = true
      this.error = null
      try {
        await api.delete(`/files/${id}`)
        this.files = this.files.filter(f => f.id !== id)
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to delete file'
        throw error
      } finally {
        this.loading = false
      }
    },

    clearError() {
      this.error = null
    },
  },
})

// src/stores/search.js
export const useSearchStore = defineStore('search', {
  state: () => ({
    query: '',
    results: [],
    loading: false,
    error: null,
  }),

  actions: {
    async search(query, filters = {}) {
      this.loading = true
      this.error = null
      this.query = query

      try {
        const response = await api.post('/search', {
          query,
          ...filters,
        })
        this.results = response.data
        return response.data
      } catch (error) {
        this.error = error.response?.data?.message || 'Search failed'
        throw error
      } finally {
        this.loading = false
      }
    },

    clearResults() {
      this.results = []
      this.query = ''
    },

    clearError() {
      this.error = null
    },
  },
})