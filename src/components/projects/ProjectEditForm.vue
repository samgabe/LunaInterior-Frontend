<script setup>
import { reactive, watch, computed } from 'vue'
import { useProjectStore } from '@/stores/project'
import ErrorAlert from '@/components/common/ErrorAlert.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const props = defineProps({
  project: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['success', 'cancel'])

const projectStore = useProjectStore()
const loading = computed(() => projectStore.loading)

const form = reactive({
  name: '',
  description: '',
  status: ''
})

watch(
  () => props.project,
  (project) => {
    if (project) {
      form.name = project.name
      form.description = project.description
      form.status = project.status
    }
  },
  { immediate: true }
)

const submitForm = async () => {
  try {
    const updatedProject = await projectStore.updateProject(
      props.project.id,
      {
        name: form.name,
        description: form.description,
        status: form.status
      }
    )

    emit('success', updatedProject)
  } catch (error) {
    // store handles error
  }
}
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
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
          required
        />
      </div>

      <div class="md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-stone-700">
          Description
        </label>
        <textarea
          v-model="form.description"
          rows="5"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        />
      </div>

      <div>
        <label class="mb-2 block text-sm font-medium text-stone-700">
          Status
        </label>
        <select
          v-model="form.status"
          class="w-full rounded-lg border border-stone-300 px-4 py-2.5 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-300"
        >
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
      </div>
    </div>

    <div class="flex flex-col-reverse gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        class="rounded-lg border border-stone-300 px-4 py-2.5 text-stone-700 transition hover:bg-stone-100"
        @click="$emit('cancel')"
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
