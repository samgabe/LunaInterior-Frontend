<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)

const submit = async () => {
  try {
    await auth.login({
      email: email.value.trim(),
      password: password.value
    })
    router.push('/dashboard')
  } catch (error) {
    // Error logging
    console.error('Login failed:', error)
  }
}
</script>

<template>
  <div class="min-h-screen flex bg-stone-100">
    <!-- LEFT: Editorial Branding -->
    <div class="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-stone-900 p-14 flex-col justify-between">
      <!-- Background Image -->
      <img src="/images/interior-hero.jpg" alt=""
        class="absolute inset-0 w-full h-full object-cover opacity-20 blur-sm" />
      <div class="absolute inset-0 bg-stone-900/70"></div>

      <!-- Content -->
      <div class="relative z-10">
        <!-- Brand -->
        <div class="flex items-center space-x-3 mb-20">
          <div class="w-11 h-11 rounded-xl border border-stone-700 flex items-center justify-center">
            <svg class="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" stroke-width="1.5"
              viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 9l9-6 9 6v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
          </div>
          <span class="text-2xl tracking-wide text-white font-medium">
            Luna Interiors
          </span>
        </div>

        <!-- Editorial Copy -->
        <div class="max-w-md">
          <h2 class="text-4xl text-white mb-6 leading-tight">
            Thoughtful interiors,<br />
            beautifully managed.
          </h2>
          <p class="text-stone-300 text-lg leading-relaxed">
            A professional workspace for interior designers to manage projects,
            collaborate with clients, and present spaces with clarity.
          </p>
        </div>
      </div>

      <!-- Subtle Trust Indicators -->
      <div class="relative z-10 flex items-center space-x-10 text-stone-400 text-sm">
        <span>Project Portfolios</span>
        <span>Client Collaboration</span>
        <span>Design Presentations</span>
      </div>
    </div>

    <!-- RIGHT: Login -->
    <div class="flex-1 flex items-center justify-center p-4 sm:p-8">
      <div class="w-full max-w-md">
        <!-- Mobile Brand -->
        <div class="lg:hidden flex items-center space-x-3 mb-10">
          <div class="w-10 h-10 rounded-xl border border-stone-300 flex items-center justify-center">
            <svg class="w-6 h-6 text-stone-800" fill="none" stroke="currentColor" stroke-width="1.5"
              viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 9l9-6 9 6v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
          </div>
          <span class="text-xl text-stone-900 font-medium">
            Luna Interiors
          </span>
        </div>

        <!-- Card -->
        <div class="bg-white rounded-2xl border border-stone-200 p-8
                 shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
          <!-- Header -->
          <div class="mb-8">
            <h1 class="text-3xl text-stone-900 mb-2">
              Welcome back
            </h1>
            <p class="text-stone-600">
              Sign in to continue to your studio workspace.
            </p>
          </div>

          <!-- Error Alert -->
          <div v-if="auth.error" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {{ auth.error }}
          </div>

          <form @submit.prevent="submit" class="space-y-5">
            <!-- Email -->
            <div>
              <label for="email" class="block text-sm text-stone-700 mb-2">
                Email address
              </label>
              <input id="email" v-model="email" type="email" placeholder="name@studio.com" class="w-full px-4 py-3 rounded-lg border border-stone-300
                       focus:ring-2 focus:ring-amber-400
                       focus:border-transparent outline-none transition" required />
            </div>

            <!-- Password -->
            <div>
              <label for="password" class="block text-sm text-stone-700 mb-2">
                Password
              </label>
              <div class="relative">
                <input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="••••••••"
                  class="w-full px-4 py-3 rounded-lg border border-stone-300
                        focus:ring-2 focus:ring-amber-400
                        focus:border-transparent outline-none transition pr-10" required />
                <!-- Toggle Button -->
                <button type="button" @click="showPassword = !showPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-700 transition">
                  <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 1l22 22" />
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-5.05 0-9.26-3-11-7 1.11-2.28 2.92-4.18 5.09-5.36" />
                    <path d="M9.88 9.88a3 3 0 0 0 4.24 4.24" />
                  </svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center justify-between text-sm">
              <label class="flex items-center text-stone-600">
                <input type="checkbox" class="w-4 h-4 border-stone-300 rounded
                         text-amber-500 focus:ring-amber-400" />
                <span class="ml-2">Remember me</span>
              </label>

              <a href="#" class="text-stone-700 hover:text-stone-900 transition">
                Forgot password?
              </a>
            </div>

            <!-- Submit -->
            <button type="submit" :disabled="auth.loading" class="w-full bg-stone-900 text-white py-3 rounded-lg
                     hover:bg-stone-800 transition
                     disabled:opacity-50 flex items-center justify-center">
              <svg v-if="auth.loading" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span v-else>Sign in</span>
            </button>
          </form>
        </div>

        <!-- Register -->
        <p class="mt-8 text-center text-sm text-stone-600">
          Don't have an account?
          <RouterLink to="/register" class="text-stone-900 hover:underline">
            Create one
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
