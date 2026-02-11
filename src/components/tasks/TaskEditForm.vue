<script setup>
import { computed, onMounted, reactive, watch } from 'vue'
import { useTaskStore } from '@/stores/task'
import { useProjectStore } from '@/stores/project'
import { useUserStore } from '@/stores/user'
import ErrorAlert from '@/components/common/ErrorAlert.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['success', 'cancel'])

const taskStore = useTaskStore()
const projectStore = useProjectStore()
const userStore = useUserStore()

const form = reactive({
  title: '',
  description: '',
  status: 'pending',
  priority: 'medium',
  assigned_to: '',
  project_id: '',
  due_date: '',
})

const projects = computed(() => (Array.isArray(projectStore.projects) ? projectStore.projects : []))
const designers = computed(() => (Array.isArray(userStore.designers) ? userStore.designers : []))
const loading = computed(() => taskStore.loading)

watch(
  () => props.task,
  (task) => {
    if (!task) return
    form.title = task.title || task.name || ''
    form.description = task.description || ''
    form.status = task.status || 'pending'
    form.priority = task.priority || 'medium'
    form.assigned_to = task.assigned_to || ''
    form.project_id = task.project_id || ''
    form.due_date = task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : ''
  },
  { immediate: true }
)

onMounted(async () => {
  try {
    if (!projects.value.length) await projectStore.fetchProjects()
    if (!Array.isArray(userStore.users) || userStore.users.length === 0) await userStore.fetchUsers()
  } catch {
    // handled by stores
  }
})

const submit = async () => {
  try {
    const payload = {
      title: form.title,
      description: form.description,
      status: form.status,
      priority: form.priority,
      assigned_to: form.assigned_to || null,
      project_id: form.project_id || null,
      due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
    }
    const updatedTask = await taskStore.updateTask(props.task.id, payload)
    emit('success', updatedTask)
  } catch {
    // handled by store
  }
}
</script>

<template>
  <form @submit.prevent="submit" class="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
    <ErrorAlert
      v-if="taskStore.error"
      :message="taskStore.error"
      @close="taskStore.clearError()"
    />

    <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
      <div class="md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-stone-700">Title</label>
        <input
          v-model="form.title"
          type="text"
          required
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        />
      </div>

      <div class="md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-stone-700">Description</label>
        <textarea
          v-model="form.description"
          rows="5"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-stone-700">Project</label>
        <select
          v-model="form.project_id"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        >
          <option value="">Unlinked</option>
          <option
            v-for="project in projects"
            :key="project.id"
            :value="project.id"
          >
            {{ project.name }}
          </option>
        </select>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-stone-700">Assign To (Designer)</label>
        <select
          v-model="form.assigned_to"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        >
          <option value="">Unassigned</option>
          <option
            v-for="designer in designers"
            :key="designer.id"
            :value="designer.id"
          >
            {{ designer.first_name }} {{ designer.last_name }}
          </option>
        </select>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-stone-700">Status</label>
        <select
          v-model="form.status"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        >
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-stone-700">Priority</label>
        <select
          v-model="form.priority"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        >
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-stone-700">Due Date</label>
        <input
          v-model="form.due_date"
          type="date"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        />
      </div>
    </div>

    <div class="flex flex-col-reverse gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        class="rounded-lg border border-stone-300 px-4 py-2.5 text-stone-700 transition hover:bg-stone-100"
        @click="emit('cancel')"
      >
        Cancel
      </button>
      <button
        type="submit"
        :disabled="loading"
        class="inline-flex items-center justify-center rounded-lg bg-stone-900 px-5 py-2.5 text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LoadingSpinner v-if="loading" class="mr-2" />
        Save Changes
      </button>
    </div>
  </form>
</template>
