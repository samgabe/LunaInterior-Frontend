<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useProjectStore } from '@/stores/project'
import { useTaskStore } from '@/stores/task'
import { useNotificationStore } from '@/stores/notification'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import TaskCard from '@/components/tasks/TaskCard.vue'
import NotificationItem from '@/components/notifications/NotificationItem.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import {
  ArrowTrendingUpIcon,
  BellAlertIcon,
  ClipboardDocumentCheckIcon,
  FolderOpenIcon,
  PlusCircleIcon,
  Squares2X2Icon,
} from '@heroicons/vue/24/outline'

const router = useRouter()
const auth = useAuthStore()
const projectStore = useProjectStore()
const taskStore = useTaskStore()
const notificationStore = useNotificationStore()

onMounted(() => {
  projectStore.fetchProjects()
  taskStore.fetchTasks()
  notificationStore.fetchNotifications()
})

const projects = computed(() => (Array.isArray(projectStore.projects) ? projectStore.projects : []))
const tasks = computed(() => (Array.isArray(taskStore.tasks) ? taskStore.tasks : []))
const notifications = computed(() =>
  Array.isArray(notificationStore.notifications) ? notificationStore.notifications : []
)

const firstName = computed(() => auth.user?.user?.first_name || auth.user?.first_name || 'there')
const projectsLoading = computed(() => projectStore.loading)
const tasksLoading = computed(() => taskStore.loading)
const notificationsLoading = computed(() => notificationStore.loading)

const completedTasks = computed(() => tasks.value.filter((t) => t.status === 'completed').length)
const inProgressTasks = computed(() => tasks.value.filter((t) => t.status === 'in_progress').length)

const statCards = computed(() => [
  {
    label: 'Projects',
    value: projects.value.length,
    icon: FolderOpenIcon,
    tone: 'from-cyan-500 to-blue-600',
  },
  {
    label: 'Tasks In Progress',
    value: inProgressTasks.value,
    icon: ClipboardDocumentCheckIcon,
    tone: 'from-orange-500 to-amber-600',
  },
  {
    label: 'Notifications',
    value: notifications.value.length,
    icon: BellAlertIcon,
    tone: 'from-rose-500 to-red-600',
  },
  {
    label: 'Completed Tasks',
    value: completedTasks.value,
    icon: ArrowTrendingUpIcon,
    tone: 'from-emerald-500 to-green-600',
  },
])

const quickActions = [
  { label: 'New Project', description: 'Kick off a new design workflow', to: '/projectCreate', icon: PlusCircleIcon },
  { label: 'New Task', description: 'Assign and track team work', to: '/taskCreateView', icon: PlusCircleIcon },
  { label: 'Create Quote', description: 'Generate financial proposal', to: '/quotes/create', icon: Squares2X2Icon },
  { label: 'Create Invoice', description: 'Bill client from current scope', to: '/invoices/create', icon: Squares2X2Icon },
]

const visibleQuickActions = computed(() => {
  const canCreateTask = auth.isAdmin || auth.isDesigner
  const canCreateFinancials = auth.isAdmin || auth.isDesigner

  return quickActions.filter((action) => {
    if (action.to === '/taskCreateView') return canCreateTask
    if (action.to === '/quotes/create' || action.to === '/invoices/create') return canCreateFinancials
    return true
  })
})
</script>

<template>
  <div class="space-y-6 lg:space-y-8">
    <section class="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-stone-900 to-stone-700 text-white shadow-lg">
      <p class="text-stone-300 text-sm uppercase tracking-wider">Luna Interiors Command Center</p>
      <h1 class="mt-2 text-2xl sm:text-3xl font-semibold">Welcome back, {{ firstName }}.</h1>
      <p class="mt-2 text-stone-200 max-w-2xl">
        Manage projects, team tasks, financials, and client communication from one responsive workspace.
      </p>
      <div class="mt-5 flex flex-wrap gap-3">
        <button class="px-4 py-2 rounded-md bg-white text-stone-900 font-medium hover:bg-stone-100" @click="router.push('/projectCreate')">Start Project</button>
        <button class="px-4 py-2 rounded-md border border-stone-300/50 text-white hover:bg-stone-600/40" @click="router.push('/quotesView')">Open Financials</button>
      </div>
    </section>

    <section class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <article
        v-for="card in statCards"
        :key="card.label"
        class="rounded-2xl bg-white border border-stone-200 shadow-sm p-5"
      >
        <div class="flex items-start justify-between">
          <div>
            <p class="text-sm text-stone-500">{{ card.label }}</p>
            <p class="mt-2 text-3xl font-semibold text-stone-900">{{ card.value }}</p>
          </div>
          <div class="h-11 w-11 rounded-xl bg-gradient-to-br text-white flex items-center justify-center" :class="card.tone">
            <component :is="card.icon" class="w-6 h-6" />
          </div>
        </div>
      </article>
    </section>

    <section class="grid grid-cols-1 xl:grid-cols-3 gap-5">
      <div class="xl:col-span-2 rounded-2xl bg-white border border-stone-200 shadow-sm p-5">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold text-stone-900">Quick Actions</h2>
          <span class="text-xs uppercase tracking-wider text-stone-400">Workflow</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            v-for="action in visibleQuickActions"
            :key="action.label"
            class="p-4 rounded-xl border border-stone-200 text-left hover:border-stone-300 hover:bg-stone-50 transition"
            @click="router.push(action.to)"
          >
            <component :is="action.icon" class="w-5 h-5 text-stone-700 mb-2" />
            <p class="font-medium text-stone-900">{{ action.label }}</p>
            <p class="text-sm text-stone-600">{{ action.description }}</p>
          </button>
        </div>
      </div>

      <div class="rounded-2xl bg-white border border-stone-200 shadow-sm p-5">
        <h2 class="text-lg font-semibold text-stone-900 mb-4">Platform Views</h2>
        <div class="space-y-2">
          <router-link to="/home" class="block px-3 py-2 rounded-md bg-stone-100 hover:bg-stone-200">Home</router-link>
          <router-link to="/about" class="block px-3 py-2 rounded-md bg-stone-100 hover:bg-stone-200">About</router-link>
          <router-link to="/services" class="block px-3 py-2 rounded-md bg-stone-100 hover:bg-stone-200">Services</router-link>
          <router-link to="/portfolio" class="block px-3 py-2 rounded-md bg-stone-100 hover:bg-stone-200">Portfolio</router-link>
          <router-link to="/contact" class="block px-3 py-2 rounded-md bg-stone-100 hover:bg-stone-200">Contact</router-link>
        </div>
      </div>
    </section>

    <section class="grid grid-cols-1 xl:grid-cols-3 gap-5">
      <div class="rounded-2xl bg-white border border-stone-200 shadow-sm p-5">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-stone-900">Recent Projects</h3>
          <router-link to="/projectView" class="text-sm text-blue-700 hover:underline">View all</router-link>
        </div>
        <div v-if="projectsLoading" class="py-6 flex justify-center"><LoadingSpinner /></div>
        <div v-else-if="projects.length === 0" class="text-stone-500">No projects available.</div>
        <div v-else class="space-y-3">
          <ProjectCard v-for="project in projects.slice(0, 2)" :key="project.id" :project="project" />
        </div>
      </div>

      <div class="rounded-2xl bg-white border border-stone-200 shadow-sm p-5">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-stone-900">Recent Tasks</h3>
          <router-link to="/taskView" class="text-sm text-blue-700 hover:underline">View all</router-link>
        </div>
        <div v-if="tasksLoading" class="py-6 flex justify-center"><LoadingSpinner /></div>
        <div v-else-if="tasks.length === 0" class="text-stone-500">No tasks available.</div>
        <div v-else class="space-y-3">
          <TaskCard v-for="task in tasks.slice(0, 2)" :key="task.id" :task="task" />
        </div>
      </div>

      <div class="rounded-2xl bg-white border border-stone-200 shadow-sm p-5">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-semibold text-stone-900">Notifications</h3>
          <router-link to="/notificationView" class="text-sm text-blue-700 hover:underline">Open</router-link>
        </div>
        <div v-if="notificationsLoading" class="py-6 flex justify-center"><LoadingSpinner /></div>
        <div v-else-if="notifications.length === 0" class="text-stone-500">No notifications.</div>
        <div v-else class="space-y-2">
          <NotificationItem
            v-for="notif in notifications.slice(0, 3)"
            :key="notif.id"
            :notification="notif"
          />
        </div>
      </div>
    </section>
  </div>
</template>
