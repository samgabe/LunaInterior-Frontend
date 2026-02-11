<script setup>
import { useRouter } from 'vue-router'
import ProjectForm from '@/components/projects/ProjectForm.vue'

const router = useRouter()

const handleSuccess = async (project) => {
  if (project?.id) {
    router.push({ name: 'ProjectDetailView', params: { id: project.id } })
    return
  }
  router.push({ name: 'ProjectView' })
}

</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <section class="rounded-2xl bg-gradient-to-r from-stone-900 to-stone-700 p-6 text-white shadow-lg sm:p-8">
      <p class="text-xs uppercase tracking-wider text-stone-300">Studio Workflow</p>
      <h1 class="mt-2 text-2xl font-semibold sm:text-3xl">Create Project</h1>
      <p class="mt-2 max-w-2xl text-sm text-stone-200 sm:text-base">
        Define the project scope and status to start planning tasks, timelines, and financials.
      </p>
    </section>

    <ProjectForm @success="handleSuccess" />
  </div>
</template>
