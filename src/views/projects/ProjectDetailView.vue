<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProjectStore } from '@/stores/project'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorAlert from '@/components/common/ErrorAlert.vue'
import ProjectForm from '@/components/projects/ProjectEditForm.vue'
import { ref } from 'vue'

const isEditing = ref(false)

const handleUpdateSuccess = (updatedProject) => {
  isEditing.value = false
}
const handleEditCancel = () => {
  isEditing.value = false
}

const deleteProject = async () => {
  if (!confirm('Are you sure you want to delete this project?')) return

  try {
    await projectStore.deleteProject(projectId)
    router.push({ name: 'projects' })
  } catch {
    // handled by store
  }
}

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()

const projectId = route.params.id

const project = computed(() => {
  // always prefer selectedProject if it matches
  if (projectStore.selectedProject?.id === projectId) return projectStore.selectedProject
  return projectStore.getProjectById(projectId)
})

const loading = computed(() => projectStore.loading)
const error = computed(() => projectStore.error)

onMounted(async () => {
  if (!project.value) {
    try {
      await projectStore.fetchProjectById(projectId)
    } catch (e) {
      // handled by store error
    }
  }
})

const goBack = () => {
  router.push({ name: 'ProjectView' })
}
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <!-- Back -->
    <button
      class="text-sm text-gray-500 hover:text-gray-700 mb-4"
      @click="goBack"
    >
      ← Back to Projects
    </button>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>

    <!-- Error -->
    <ErrorAlert
      v-else-if="error"
      :message="error"
      @close="projectStore.clearError()"
    />

    <!-- Project Content -->
    <div v-else-if="project" class="space-y-6">
      <!-- Header -->
      <div class="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 class="text-2xl font-semibold text-stone-900">{{ project.name }}</h1>
            <p class="mt-1 text-sm text-gray-500">
              Project ID: {{ project.id }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button
              class="rounded-md border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-100"
              @click="isEditing = !isEditing"
            >
              {{ isEditing ? 'Cancel' : 'Edit' }}
            </button>

            <button
              class="rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-700 hover:bg-red-100"
              @click="deleteProject"
            >
              Delete
            </button>
          </div>
        </div>

        <span
          class="inline-block mt-3 px-3 py-1 text-sm font-medium rounded-full"
          :class="{
            'bg-green-100 text-green-700': project.status === 'active',
            'bg-yellow-100 text-yellow-700': project.status === 'pending',
            'bg-gray-200 text-gray-700': project.status === 'completed'
          }"
        >
          {{ project.status }}
        </span>

        <p class="mt-4 text-gray-700">
          {{ project.description || 'No description provided.' }}
        </p>
      </div>

      <!-- Edit Form -->
      <ProjectForm
        v-if="isEditing"
        :project="project"
        @success="handleUpdateSuccess"
        @cancel="handleEditCancel"
      />
    </div>


    <!-- Not Found -->
    <div
      v-else
      class="text-center text-gray-500 py-12"
    >
      Project not found.
    </div>
  </div>
</template>
