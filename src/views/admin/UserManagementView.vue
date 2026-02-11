<script setup>
import { computed, onMounted, ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { useAuthStore } from '@/stores/auth'

const userStore = useUserStore()
const authStore = useAuthStore()
const saving = ref({})
const refreshing = ref(false)

const users = computed(() => userStore.users || [])

const load = async () => {
  refreshing.value = true
  userStore.clearError()
  try {
    await userStore.fetchAdminUsers(0, 200)
  } catch {
    // error is surfaced through store state
  } finally {
    refreshing.value = false
  }
}

const updateUser = async (userId, payload) => {
  saving.value[userId] = true
  try {
    await userStore.adminUpdateUser(userId, payload)
  } catch {
    // error is surfaced through store state
  } finally {
    saving.value[userId] = false
  }
}

onMounted(load)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-xl font-semibold text-stone-900 sm:text-2xl">User Management</h1>
        <p class="text-stone-600">Admin controls for role assignment and account status.</p>
      </div>
      <button
        class="w-full rounded-md border border-stone-300 bg-white px-4 py-2 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        :disabled="refreshing || userStore.loading"
        @click="load"
      >
        {{ refreshing ? 'Refreshing...' : 'Refresh' }}
      </button>
    </div>

    <div v-if="userStore.error" class="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ userStore.error }}
    </div>

    <div class="space-y-3 sm:hidden">
      <article
        v-for="u in users"
        :key="u.id"
        class="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="font-medium text-stone-900">{{ u.first_name }} {{ u.last_name }}</p>
            <p class="text-sm text-stone-600 break-all">{{ u.email }}</p>
          </div>
          <span :class="u.is_active ? 'text-emerald-700' : 'text-red-700'" class="text-xs font-semibold">
            {{ u.is_active ? 'active' : 'inactive' }}
          </span>
        </div>
        <div class="mt-3 grid grid-cols-1 gap-3">
          <select
            class="w-full rounded border border-stone-300 px-2 py-2"
            :value="u.role"
            :disabled="saving[u.id]"
            @change="updateUser(u.id, { role: $event.target.value })"
          >
            <option value="client">client</option>
            <option value="designer">designer</option>
            <option value="admin">admin</option>
          </select>
          <button
            class="rounded border border-stone-300 px-3 py-2 hover:bg-stone-100"
            :disabled="saving[u.id] || (authStore.currentUser && authStore.currentUser.id === u.id)"
            @click="updateUser(u.id, { is_active: !u.is_active })"
          >
            {{ u.is_active ? 'Deactivate' : 'Activate' }}
          </button>
        </div>
      </article>
    </div>

    <div class="hidden overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm sm:block">
      <table class="min-w-full text-sm">
        <thead class="bg-stone-100 text-stone-700">
          <tr>
            <th class="text-left px-4 py-3">Name</th>
            <th class="text-left px-4 py-3">Email</th>
            <th class="text-left px-4 py-3">Role</th>
            <th class="text-left px-4 py-3">Status</th>
            <th class="text-left px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id" class="border-t border-stone-100">
            <td class="px-4 py-3">{{ u.first_name }} {{ u.last_name }}</td>
            <td class="px-4 py-3">{{ u.email }}</td>
            <td class="px-4 py-3">
              <select
                class="border border-stone-300 rounded px-2 py-1"
                :value="u.role"
                :disabled="saving[u.id]"
                @change="updateUser(u.id, { role: $event.target.value })"
              >
                <option value="client">client</option>
                <option value="designer">designer</option>
                <option value="admin">admin</option>
              </select>
            </td>
            <td class="px-4 py-3">
              <span :class="u.is_active ? 'text-emerald-700' : 'text-red-700'">
                {{ u.is_active ? 'active' : 'inactive' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <button
                class="px-3 py-1 rounded border border-stone-300 hover:bg-stone-100"
                :disabled="saving[u.id] || (authStore.currentUser && authStore.currentUser.id === u.id)"
                @click="updateUser(u.id, { is_active: !u.is_active })"
              >
                {{ u.is_active ? 'Deactivate' : 'Activate' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
