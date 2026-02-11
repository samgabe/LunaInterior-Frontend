<template>
  <footer class="bg-white border-t border-stone-200 px-4 py-3 sm:px-6 lg:px-8 text-stone-600 text-sm">
    <div class="flex flex-col sm:flex-row items-center justify-between gap-2">
      <span>Copyright {{ year }} Luna Interiors</span>
      <span>Design Ops Dashboard</span>
    </div>
  </footer>
</template>

<script setup>
const year = new Date().getFullYear()
</script>
