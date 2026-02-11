import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

export function useAuth() {
  const authStore = useAuthStore()
  const router = useRouter()

  const isAuthenticated = computed(() => authStore.isAuthenticated)
  const user = computed(() => authStore.user)
  const isAdmin = computed(() => authStore.isAdmin)
  const isDesigner = computed(() => authStore.isDesigner)
  const isClient = computed(() => authStore.isClient)

  const login = async (credentials) => {
    await authStore.login(credentials)
    router.push('/dashboard')
  }

  const register = async (userData) => {
    await authStore.register(userData)
    router.push('/dashboard')
  }

  return {
    isAuthenticated,
    user,
    isAdmin,
    isDesigner,
    isClient,
    login,
    register,
  }
}