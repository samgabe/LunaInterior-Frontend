<script setup>
import { reactive, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useProjectStore } from '@/stores/project'
import ErrorAlert from '@/components/common/ErrorAlert.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const emit = defineEmits(['success'])

const authStore = useAuthStore()

const projectStore = useProjectStore()

const form = reactive({
  name: '',
  description: '',
  status: 'pending'
})

const submitForm = async () => {
  try {
    const userId = authStore.currentUser?.id || authStore.user?.id || authStore.user?.user?.id
    const payload = {
      name: form.name,
      description: form.description,
      status: form.status,
      client_id: userId
    }

    const createdProject = await projectStore.createProject(payload)
    emit('success', createdProject)
  } catch (error) {
    // handled by store
  }
}

const loading = computed(() => projectStore.loading)

</script>

<template>
  <form
    @submit.prevent="submitForm"
    class="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7"
  >
    <ErrorAlert
      v-if="projectStore.error"
      :message="projectStore.error"
      @close="projectStore.clearError()"
    />

    <div class="grid grid-cols-1 gap-5 md:grid-cols-2">
      <div class="md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-stone-700">
          Project Name
        </label>
        <input
          v-model="form.name"
          type="text"
          required
          placeholder="e.g. Downtown Penthouse Renovation"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        />
      </div>

      <div class="md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-stone-700">
          Description
        </label>
        <textarea
          v-model="form.description"
          rows="5"
          placeholder="Outline objectives, design direction, and special requirements..."
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-stone-700">
          Initial Status
        </label>
        <select
          v-model="form.status"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        >
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
        </select>
      </div>
    </div>

    <div class="flex flex-col-reverse gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        class="rounded-lg border border-stone-300 px-4 py-2.5 text-stone-700 transition hover:bg-stone-100"
        @click="$router.push('/projectView')"
      >
        Cancel
      </button>
      <button
        type="submit"
        :disabled="loading"
        class="inline-flex items-center justify-center rounded-lg bg-stone-900 px-5 py-2.5 text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <LoadingSpinner v-if="loading" class="mr-2" />
        Create Project
      </button>
    </div>
  </form>
</template>

