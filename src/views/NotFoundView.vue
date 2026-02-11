<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-center p-4">
    <h1 class="text-6xl font-bold text-gray-800 mb-4">404</h1>
    <p class="text-xl text-gray-600 mb-6">
      Oops! The page you are looking for does not exist.
    </p>
    <router-link
      to="dashboard"
      class="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition"
    >
      Back to Dashboard
    </router-link>
  </div>
</template>

<script setup>
// No additional script logic needed for a static 404 page
</script>

<style scoped>
/* Optional: add subtle animation */
h1 {
  animation: pop 0.6s ease;
}

@keyframes pop {
  0% { transform: scale(0.8); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}
</style>
