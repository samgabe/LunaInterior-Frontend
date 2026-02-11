<script setup>
import { computed, onMounted, ref } from 'vue'
import { useProjectStore } from '@/stores/project'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import ErrorAlert from '@/components/common/ErrorAlert.vue'
import { useRouter } from 'vue-router'

const projectStore = useProjectStore()
const router = useRouter()

const activeFilter = ref('all')

// Fetch projects on mount
onMounted(() => {
  if (projectStore.projects.length === 0) {
    projectStore.fetchProjects()
  }
})

// Computed state
const loading = computed(() => projectStore.loading)
const error = computed(() => projectStore.error)

const filteredProjects = computed(() => {
  switch (activeFilter.value) {
    case 'active':
      return projectStore.activeProjects
    case 'pending':
      return projectStore.pendingProjects
    case 'completed':
      return projectStore.completedProjects
    default:
      return projectStore.projects
  }
})

// Actions
const goToCreateProject = () => {
  router.push({ name: 'ProjectCreateView' })
}

</script>

<template>
  <div class="p-6">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-semibold">Projects</h1>
      <button
        class="bg-amber-500 text-white px-4 py-2 rounded hover:bg-amber-600 transition"
        @click="goToCreateProject"
      >
        New Project
      </button>
    </div>

    <!-- Filters -->
    <div class="flex space-x-2 mb-6">
      <button
        v-for="filter in ['all', 'active', 'pending', 'completed']"
        :key="filter"
        @click="activeFilter = filter"
        class="px-4 py-2 rounded text-sm font-medium"
        :class="activeFilter === filter
          ? 'bg-gray-900 text-white'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
      >
        {{ filter.charAt(0).toUpperCase() + filter.slice(1) }}
      </button>
    </div>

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

    <!-- Empty State -->
    <div
      v-else-if="filteredProjects.length === 0"
      class="text-center text-gray-500 py-12"
    >
      No projects found.
    </div>

    <!-- Project Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <ProjectCard
        v-for="project in filteredProjects"
        :key="project.id"
        :project="project"
       
      />
    </div>
  </div>
</template>
