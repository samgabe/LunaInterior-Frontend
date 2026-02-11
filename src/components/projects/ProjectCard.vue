<script setup>
import { defineProps, computed } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  project: {
    type: Object,
    required: true,
  },
})

const router = useRouter()

const statusClasses = computed(() => {
  switch (props.project.status) {
    case 'active':
      return 'bg-green-100 text-green-700'
    case 'pending':
      return 'bg-yellow-100 text-yellow-700'
    case 'completed':
      return 'bg-gray-200 text-gray-700'
    default:
      return 'bg-gray-100 text-gray-600'
  }
})

const openProject = () => {
  router.push({
    name: 'ProjectDetailView',
    params: { id: props.project.id },
  })
}
</script>

<template>
  <div
    class="bg-white p-4 rounded shadow hover:shadow-md transition cursor-pointer border border-transparent hover:border-gray-200"
    @click="openProject"
  >
    <!-- Header -->
    <div class="flex items-start justify-between mb-2">
      <h3 class="text-lg font-semibold text-gray-900">
        {{ project.name }}
      </h3>

      <span
        class="px-2 py-1 text-xs font-medium rounded-full"
        :class="statusClasses"
      >
        {{ project.status }}
      </span>
    </div>

    <!-- Description -->
    <p class="text-gray-600 text-sm mb-3 line-clamp-2">
      {{ project.description || 'No description provided.' }}
    </p>

    <!-- Footer -->
    <div class="text-xs text-gray-500">
      Project ID: {{ project.id }}
    </div>
  </div>
</template>
