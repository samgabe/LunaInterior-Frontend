import { defineStore } from 'pinia'
import api from '@/config/axios'

const unwrap = (response) => response?.data?.data ?? response?.data
const getErrorMessage = (err, fallback) =>
  err?.response?.data?.error?.message ||
  err?.response?.data?.error ||
  err?.response?.data?.message ||
  fallback

export const useTaskStore = defineStore('task', {
  state: () => ({
    tasks: [],
    selectedTask: null,
    loading: false,
    error: null,
    pagination: {
      skip: 0,
      limit: 10,
      total: 0,
    },
  }),

  getters: {
    taskList: (state) => Array.isArray(state.tasks) ? state.tasks : [],

    // Tasks by status
    todoTasks: (state) => (Array.isArray(state.tasks) ? state.tasks : []).filter(t => t.status === 'pending'),
    inProgressTasks: (state) => (Array.isArray(state.tasks) ? state.tasks : []).filter(t => t.status === 'in_progress'),
    completedTasks: (state) => (Array.isArray(state.tasks) ? state.tasks : []).filter(t => t.status === 'completed'),

    // Tasks by project
    getTasksByProjectId: (state) => (projectId) =>
      (Array.isArray(state.tasks) ? state.tasks : []).filter(t => t.project_id === projectId),

    // Tasks by assignee
    getTasksByAssigneeId: (state) => (userId) =>
      (Array.isArray(state.tasks) ? state.tasks : []).filter(t => t.assigned_to === userId),

    // Task by ID
    getTaskById: (state) => (taskId) =>
      (Array.isArray(state.tasks) ? state.tasks : []).find(t => t.id === taskId),

    // Tasks due today
    dueToday: (state) => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return (Array.isArray(state.tasks) ? state.tasks : []).filter(t => {
        if (!t.due_date) return false
        const due = new Date(t.due_date)
        return due.setHours(0, 0, 0, 0) === today.getTime()
      })
    },

    // Tasks due this week
    dueThisWeek: (state) => {
      const today = new Date()
      const day = today.getDay()
      const start = new Date(today)
      start.setDate(today.getDate() - day)
      start.setHours(0, 0, 0, 0)
      const end = new Date(start)
      end.setDate(start.getDate() + 6)
      end.setHours(23, 59, 59, 999)

      return (Array.isArray(state.tasks) ? state.tasks : []).filter(t => {
        if (!t.due_date) return false
        const due = new Date(t.due_date)
        return due >= start && due <= end
      })
    },

    totalTasks: (state) => (Array.isArray(state.tasks) ? state.tasks : []).length,
  },

  actions: {
    async fetchTasks(skip = 0, limit = 10) {
      this.loading = true
      this.error = null
      try {
        const response = await api.get('/tasks/', { params: { skip, limit } })
        const payload = unwrap(response)
        this.tasks = Array.isArray(payload) ? payload : (Array.isArray(payload?.tasks) ? payload.tasks : [])
        this.pagination.skip = skip
        this.pagination.limit = limit
        return this.tasks
      } catch (err) {
        this.error = getErrorMessage(err, 'Failed to fetch tasks')
        throw err
      } finally {
        this.loading = false
      }
    },

    async fetchTaskById(taskId) {
      this.loading = true
      this.error = null
      try {
        const response = await api.get(`/tasks/${taskId}`)
        const task = unwrap(response)
        this.selectedTask = task
        const list = Array.isArray(this.tasks) ? this.tasks : []
        const index = list.findIndex(t => t.id === taskId)
        if (index !== -1) this.tasks[index] = task
        return task
      } catch (err) {
        this.error = getErrorMessage(err, 'Failed to fetch task')
        throw err
      } finally {
        this.loading = false
      }
    },

    async createTask(taskData) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post('/tasks/', taskData)
        const task = unwrap(response)
        if (!Array.isArray(this.tasks)) this.tasks = []
        this.tasks.unshift(task)
        return task
      } catch (err) {
        this.error = getErrorMessage(err, 'Failed to create task')
        throw err
      } finally {
        this.loading = false
      }
    },

    async updateTask(taskId, taskData) {
      this.loading = true
      this.error = null
      try {
        const response = await api.put(`/tasks/${taskId}`, taskData)
        const task = unwrap(response)
        if (!Array.isArray(this.tasks)) this.tasks = []
        const index = this.tasks.findIndex(t => t.id === taskId)
        if (index !== -1) this.tasks[index] = task
        if (this.selectedTask?.id === taskId) this.selectedTask = task
        return task
      } catch (err) {
        this.error = getErrorMessage(err, 'Failed to update task')
        throw err
      } finally {
        this.loading = false
      }
    },

    async updateTaskStatus(taskId, status) {
      return await this.updateTask(taskId, { status })
    },

    async deleteTask(taskId) {
      this.loading = true
      this.error = null
      try {
        await api.delete(`/tasks/${taskId}`)
        this.tasks = (Array.isArray(this.tasks) ? this.tasks : []).filter(t => t.id !== taskId)
        if (this.selectedTask?.id === taskId) this.selectedTask = null
        return true
      } catch (err) {
        this.error = getErrorMessage(err, 'Failed to delete task')
        throw err
      } finally {
        this.loading = false
      }
    },

    clearSelectedTask() {
      this.selectedTask = null
    },

    clearTasks() {
      this.tasks = []
      this.selectedTask = null
    },

    clearError() {
      this.error = null
    },
  },
  persist:true
})
