<script setup>
import { reactive, computed, onMounted } from 'vue'
import { useTaskStore } from '@/stores/task'
import { useProjectStore } from '@/stores/project'
import { useUserStore } from '@/stores/user'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorAlert from '@/components/common/ErrorAlert.vue'

const emit = defineEmits(['success'])

const taskStore = useTaskStore()
const projectStore = useProjectStore()
const userStore = useUserStore()

onMounted(async () => {
  if (projectStore.projects.length === 0) {
    await projectStore.fetchProjects()
  }

  if (userStore.users.length === 0) {
    await userStore.fetchUsers()
  }
})

const projects = computed(() => projectStore.projects)

// Choose who can be assigned tasks (example: designers + clients)
const designers = computed(() => userStore.designers)


const form = reactive({
  title: '',
  description: '',
  status: 'pending',
  priority: 'medium',
  assigned_to: '',
  project_id: '',
  due_date: '',
})

const loading = computed(() => taskStore.loading)
const error = computed(() => taskStore.error)

const submit = async () => {
  try {
    const payload = {
      ...form,
      due_date: form.due_date 
        ? new Date(form.due_date).toISOString()  // converts "YYYY-MM-DD" to ISO
        : null,
    }

    const result = await taskStore.createTask(payload)
    emit('success', result)
  } catch {
    // handled by store
  }
}

</script>

<template>
  <form @submit.prevent="submit" class="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
    <ErrorAlert
      v-if="error"
      :message="error"
      @close="taskStore.clearError()"
    />

    <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
      <div class="md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-stone-700">Title</label>
        <input
          v-model="form.title"
          type="text"
          required
          placeholder="e.g. Finalize living room concept board"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        />
      </div>

      <div class="md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-stone-700">Description</label>
        <textarea
          v-model="form.description"
          rows="5"
          placeholder="Describe expected deliverables and context..."
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-stone-700">Project</label>
        <select
          v-model="form.project_id"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
          required
        >
          <option value="" disabled>Select a project</option>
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
          :min="new Date().toISOString().split('T')[0]"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        />
      </div>
    </div>

    <div class="flex flex-col-reverse gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        class="rounded-lg border border-stone-300 px-4 py-2.5 text-stone-700 transition hover:bg-stone-100"
        @click="$router.push('/taskView')"
      >
        Cancel
      </button>
      <button
        type="submit"
        class="inline-flex items-center justify-center rounded-lg bg-stone-900 px-5 py-2.5 text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
        :disabled="loading"
      >
        <LoadingSpinner v-if="loading" class="mr-2" />
        Create Task
      </button>
    </div>
  </form>
</template>
