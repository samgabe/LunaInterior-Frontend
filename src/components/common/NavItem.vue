<template>
  <router-link
    :to="to"
    class="flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition"
    :class="isActive
      ? 'bg-stone-800 text-amber-300'
      : 'text-stone-200 hover:bg-stone-900 hover:text-amber-200'"
  >
    <component :is="icon" class="w-5 h-5 shrink-0" />
    <span class="ml-2 truncate">{{ label }}</span>
  </router-link>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  to: { type: [String, Object], required: true },
  label: { type: String, required: true },
  icon: { type: [Object, Function], required: true },
})

const route = useRoute()
const targetPath = computed(() => (typeof props.to === 'string' ? props.to : props.to?.path || ''))
const isActive = computed(() =>
  targetPath.value && (route.path === targetPath.value || route.path.startsWith(targetPath.value + '/'))
)
</script>
