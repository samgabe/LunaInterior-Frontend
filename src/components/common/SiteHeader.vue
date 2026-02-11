<template>
  <nav class="sticky top-0 z-50 bg-slate-900 text-white shadow-lg" aria-label="Main navigation">
    <div class="mx-auto px-4 py-4 sm:px-6">
      <div class="flex items-center justify-between">
        <router-link to="/home" class="text-xl font-bold tracking-wider sm:text-2xl">
          <span class="text-slate-100">LUNA</span>
          <span class="ml-2 text-slate-400">INTERIORS</span>
        </router-link>

        <div class="hidden items-center space-x-8 md:flex">
          <router-link
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="border-b-2 border-transparent py-1 text-sm transition-colors duration-200 hover:text-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            active-class="text-slate-300 border-slate-300"
          >
            {{ item.label }}
          </router-link>
        </div>

        <button
          class="rounded-md p-1 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 md:hidden"
          :aria-expanded="isMobileMenuOpen ? 'true' : 'false'"
          aria-controls="mobile-site-menu"
          aria-label="Toggle navigation menu"
          @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
          <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              v-if="!isMobileMenuOpen"
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 6h16M4 12h16M4 18h16"
            />
            <path
              v-else
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <div v-if="isMobileMenuOpen" id="mobile-site-menu" class="mt-4 border-t border-slate-700 pb-2 pt-3 md:hidden">
        <router-link
          v-for="item in navItems"
          :key="`m-${item.to}`"
          :to="item.to"
          class="block border-l-2 border-transparent py-2 pl-2 text-sm text-slate-100 hover:text-slate-300"
          active-class="border-slate-300 text-slate-300"
          @click="isMobileMenuOpen = false"
        >
          {{ item.label }}
        </router-link>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const isMobileMenuOpen = ref(false)
const route = useRoute()

watch(
  () => route.fullPath,
  () => {
    isMobileMenuOpen.value = false
  }
)

const navItems = [
  { label: 'Home', to: '/home' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Contact', to: '/contact' },
]
</script>
