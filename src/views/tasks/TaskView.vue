<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTaskStore } from '@/stores/task'
import { useAuthStore } from '@/stores/auth'
import TaskCard from '@/components/tasks/TaskCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorAlert from '@/components/common/ErrorAlert.vue'
import { useRouter } from 'vue-router'

const taskStore = useTaskStore()
const authStore = useAuthStore()
const router = useRouter()

const statusFilter = ref('all')
const priorityFilter = ref('all')

// Fetch tasks on mount
onMounted(() => {
    taskStore.fetchTasks()
})

// Computed states
const loading = computed(() => taskStore.loading)
const error = computed(() => taskStore.error)

const filteredTasks = computed(() => {
  let tasks = taskStore.tasks

  if (statusFilter.value !== 'all') {
    tasks = tasks.filter(t => t.status === statusFilter.value)
  }

  if (priorityFilter.value !== 'all') {
    tasks = tasks.filter(t => t.priority === priorityFilter.value)
  }

  return tasks
})
const canCreateTask = computed(() => authStore.isAdmin || authStore.isDesigner)

// Navigation
const goToTaskDetail = (taskId) => {
  router.push({ name: 'TaskDetailView', params: { id: taskId } })
}

const goToCreateTask = () => {
  router.push({ name: 'TaskCreateView' })
}
</script>

<template>
  <div class="p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-semibold">Tasks</h1>
      <button
        v-if="canCreateTask"
        class="bg-amber-500 text-white px-4 py-2 rounded hover:bg-amber-600 transition"
        @click="goToCreateTask"
      >
        New Task
      </button>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap gap-2 mb-6">
      <select v-model="statusFilter" class="border rounded px-3 py-2">
        <option value="all">All Statuses</option>
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="completed">Completed</option>
      </select>

      <select v-model="priorityFilter" class="border rounded px-3 py-2">
        <option value="all">All Priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>

    <!-- Error -->
    <ErrorAlert
      v-else-if="error"
      :message="error"
      @close="taskStore.clearError()"
    />

    <!-- Empty State -->
    <!-- <div
      v-else-if="filteredTasks.length === 0"
      class="text-center text-gray-500 py-12"
    >
      No tasks found.
    </div> -->

    <!-- Task Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <TaskCard
        v-for="task in filteredTasks"
        :key="task.id"
        :task="task"
        @click="goToTaskDetail(task.id)"
      />
    </div>
  </div>
</template>
