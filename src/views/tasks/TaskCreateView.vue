<script setup>
import { useRouter } from 'vue-router'
import TaskForm from '@/components/tasks/TaskForm.vue'

const router = useRouter()

const handleSuccess = (task) => {
  // After creating a task, go to its detail page
  router.push({ name: 'TaskDetailView', params: { id: task.id } })
}
</script>

<template>
  <div class="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
    <section class="rounded-2xl bg-gradient-to-r from-stone-900 to-stone-700 p-6 text-white shadow-lg sm:p-8">
      <p class="text-xs uppercase tracking-wider text-stone-300">Execution</p>
      <h1 class="mt-2 text-2xl font-semibold sm:text-3xl">Create Task</h1>
      <p class="mt-2 max-w-2xl text-sm text-stone-200 sm:text-base">
        Add actionable work with clear ownership, priority, and delivery date.
      </p>
    </section>

    <TaskForm @success="handleSuccess" />
  </div>
</template>
