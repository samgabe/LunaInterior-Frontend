<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTaskStore } from '@/stores/task'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorAlert from '@/components/common/ErrorAlert.vue'
import { watch } from 'vue'
import TaskEditForm from '@/components/tasks/TaskEditForm.vue'

const route = useRoute()
const router = useRouter()
const taskStore = useTaskStore()
const isEditing = ref(false)

const taskId = route.params.id

// Computed task: prefer selectedTask if it matches
const task = computed(() => {
  if (taskStore.selectedTask?.id === taskId) return taskStore.selectedTask
  return taskStore.getTaskById(taskId)
})

watch(() => route.params.id, (newId, oldId) => {
  if (newId !== oldId) fetchTask()
})

const loading = computed(() => taskStore.loading)
const error = computed(() => taskStore.error)

const fetchTask = async () => {
  if (!task.value) {
    try {
      await taskStore.fetchTaskById(taskId)
    } catch {
      // handled by store
    }
  }
}

onMounted(fetchTask)

const handleUpdateSuccess = async () => {
  isEditing.value = false
  try {
    await taskStore.fetchTaskById(taskId)
  } catch {
    // handled by store
  }
}

const goBack = () => router.push({ name: 'TaskView' })
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <!-- Back -->
    <button class="text-sm text-gray-500 hover:text-gray-700 mb-4" @click="goBack">
      ← Back to Tasks
    </button>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>

    <!-- Error -->
    <ErrorAlert v-else-if="error" :message="error" @close="taskStore.clearError()" />

    <!-- Task Content -->
    <div v-else-if="task" class="space-y-6">
      <div class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 class="text-2xl font-semibold text-stone-900">{{ task.title || task.name }}</h1>
            <p class="mt-1 text-sm text-gray-500">
              Task ID: {{ task.id }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button
              class="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
              @click="isEditing = !isEditing"
            >
              {{ isEditing ? 'Cancel' : 'Edit' }}
            </button>
          </div>
        </div>

        <div class="mt-3 flex space-x-2">
          <span
            class="px-3 py-1 text-sm font-medium rounded-full"
            :class="{
              'bg-yellow-100 text-yellow-700': task.status === 'pending',
              'bg-blue-100 text-blue-700': task.status === 'in_progress',
              'bg-gray-200 text-gray-700': task.status === 'completed'
            }"
          >
            {{ task.status }}
          </span>

          <span
            class="px-3 py-1 text-sm font-medium rounded-full"
            :class="{
              'bg-red-100 text-red-700': task.priority === 'high',
              'bg-orange-100 text-orange-700': task.priority === 'medium',
              'bg-green-100 text-green-700': task.priority === 'low'
            }"
          >
            {{ task.priority}}
          </span>
        </div>

        <p class="mt-4 text-gray-700">
          {{ task.description || 'No description provided.' }}
        </p>

        <p class="mt-2 text-sm text-gray-500">
          Assigned to: {{ task.assigned_to || 'Unassigned' }}
        </p>

        <p class="mt-1 text-sm text-gray-500">
          Project: {{ task.project_name || task.project_id || 'N/A' }}
        </p>
      </div>

      <TaskEditForm
        v-if="isEditing"
        :task="task"
        @success="handleUpdateSuccess"
        @cancel="isEditing = false"
      />
    </div>

    <!-- Not Found -->
    <div v-else class="text-center text-gray-500 py-12">
      Task not found.
    </div>
  </div>
</template>
