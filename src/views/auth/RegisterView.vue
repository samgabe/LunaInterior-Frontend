<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter, RouterLink } from 'vue-router'
import ErrorAlert from '@/components/common/ErrorAlert.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const auth = useAuthStore()
const router = useRouter()

// controls password visibility
const showPassword = ref(false) 

const form = ref({
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  role: '', 
})

const error = ref(null)

const submit = async () => {
  error.value = null
  try {
    await auth.register(form.value)
    router.push('/dashboard')
  } catch (err) {
    error.value = err?.response?.data?.error || 'Registration failed'
  }
}
</script>

<template>
  <div class="min-h-screen flex bg-stone-100">
    <!-- LEFT: Editorial Branding (IDENTICAL TO LOGIN) -->
    <div
      class="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-stone-900 p-14 flex-col justify-between"
    >
      <!-- Background Image -->
      <img
        src="/images/interior-hero.jpg"
        alt=""
        class="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm"
      />
      <div class="absolute inset-0 bg-stone-900/70"></div>

      <!-- Content -->
      <div class="relative z-10">
        <!-- Brand -->
        <div class="flex items-center space-x-3 mb-20">
          <div
            class="w-11 h-11 rounded-xl border border-stone-700 flex items-center justify-center"
          >
            <svg
              class="w-6 h-6 text-amber-400"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M3 9l9-6 9 6v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <span class="text-2xl tracking-wide text-white font-medium">
            Luna Interiors
          </span>
        </div>

        <!-- Editorial Copy -->
        <div class="max-w-md">
          <h2 class="text-4xl text-white mb-6 leading-tight">
            Begin your studio<br />
            workspace.
          </h2>
          <p class="text-stone-300 text-lg leading-relaxed">
            Create an account to manage interior projects, collaborate with
            clients, and present designs with confidence.
          </p>
        </div>
      </div>

      <!-- Subtle Trust Indicators -->
      <div
        class="relative z-10 flex items-center space-x-10 text-stone-400 text-sm"
      >
        <span>Project Portfolios</span>
        <span>Client Collaboration</span>
        <span>Design Presentations</span>
      </div>
    </div>

    <!-- RIGHT: Register -->
    <div class="flex-1 flex items-center justify-center p-4 sm:p-8">
      <div class="w-full max-w-md">
        <!-- Mobile Brand -->
        <div class="lg:hidden flex items-center space-x-3 mb-10">
          <div
            class="w-10 h-10 rounded-xl border border-stone-300 flex items-center justify-center"
          >
            <svg
              class="w-6 h-6 text-stone-800"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M3 9l9-6 9 6v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <span class="text-xl text-stone-900 font-medium">
            Luna Interiors
          </span>
        </div>

        <!-- Card -->
        <div
          class="bg-white rounded-2xl border border-stone-200 p-8
                 shadow-[0_20px_50px_rgba(0,0,0,0.08)]"
        >
          <!-- Header -->
          <div class="mb-8">
            <h1 class="text-3xl text-stone-900 mb-2">
              Create your account
            </h1>
            <p class="text-stone-600">
              Set up your studio workspace in just a moment.
            </p>
          </div>

          <ErrorAlert v-if="error" :message="error" class="mb-6" />

          <form @submit.prevent="submit" class="space-y-5">
            <!-- Name -->
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label class="block text-sm text-stone-700 mb-2">
                  First name
                </label>
                <input
                  v-model="form.first_name"
                  type="text"
                  placeholder="Jane"
                  class="w-full px-4 py-3 rounded-lg border border-stone-300
                         focus:ring-2 focus:ring-amber-400
                         focus:border-transparent outline-none transition"
                  required
                />
              </div>
              <div>
                <label class="block text-sm text-stone-700 mb-2">
                  Last name
                </label>
                <input
                  v-model="form.last_name"
                  type="text"
                  placeholder="Doe"
                  class="w-full px-4 py-3 rounded-lg border border-stone-300
                         focus:ring-2 focus:ring-amber-400
                         focus:border-transparent outline-none transition"
                  required
                />
              </div>
            </div>

            <!-- Email -->
            <div>
              <label class="block text-sm text-stone-700 mb-2">
                Email address
              </label>
              <input
                v-model="form.email"
                type="email"
                placeholder="name@studio.com"
                class="w-full px-4 py-3 rounded-lg border border-stone-300
                       focus:ring-2 focus:ring-amber-400
                       focus:border-transparent outline-none transition"
                required
              />
            </div>

            <!-- Password -->
            <div>
              <label class="block text-sm text-stone-700 mb-2">
                Password
              </label>
              <div class="relative">
                <input
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  class="w-full px-4 py-3 rounded-lg border border-stone-300
                        focus:ring-2 focus:ring-amber-400
                        focus:border-transparent outline-none transition"
                  required
                />
                <!-- Toggle Button -->
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute inset-y-0 right-3 flex items-center p-1 text-stone-500 hover:text-stone-700 transition"
                >
                  <svg
                    v-if="showPassword"
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M1 1l22 22" />
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-5.05 0-9.26-3-11-7 1.11-2.28 2.92-4.18 5.09-5.36" />
                    <path d="M9.88 9.88a3 3 0 0 0 4.24 4.24" />
                  </svg>
                  <svg
                    v-else
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
              <p class="mt-1 text-xs text-stone-500">
                Use at least 8 characters.
              </p>
            </div>

            <!-- Role selection -->
            <div>
              <label class="block text-sm text-stone-700 mb-2" for="role">
                Role
              </label>
              <select
                v-model="form.role"
                id="role"
                required
                class="w-full px-4 py-3 rounded-lg border border-stone-300
                      focus:ring-2 focus:ring-amber-400
                      focus:border-transparent outline-none transition"
              >
                <option value="" disabled>Select your role</option>
                <option value="client">Client</option>
                <option value="designer">Designer</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <!-- Submit -->
            <button
              type="submit"
              :disabled="auth.loading"
              class="w-full bg-stone-900 text-white py-3 rounded-lg
                     hover:bg-stone-800 transition
                     disabled:opacity-50 flex items-center justify-center"
            >
              <LoadingSpinner v-if="auth.loading" />
              <span v-else>Create account</span>
            </button>
          </form>
        </div>

        <!-- Login -->
        <p class="mt-8 text-center text-sm text-stone-600">
          Already have an account?
          <RouterLink
            to="/login"
            class="text-stone-900 hover:underline"
          >
            Sign in
          </RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bg-white {
  animation: fadeUp 0.45s ease-out;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
