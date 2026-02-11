<template>
  <footer class="mt-20 bg-slate-900 text-slate-300">
    <div class="mx-auto px-4 py-12 sm:px-6">
      <div class="grid grid-cols-1 gap-8 md:grid-cols-3">
        <div>
          <h3 class="mb-4 text-xl font-bold text-white">LUNA INTERIORS</h3>
          <p class="text-sm">
            Creating celestial spaces that inspire and illuminate your everyday life.
          </p>
        </div>

        <div>
          <h4 class="mb-4 text-lg font-semibold text-white">Quick Links</h4>
          <ul class="space-y-2 text-sm">
            <li><router-link to="/portfolio" class="transition-colors hover:text-white">Portfolio</router-link></li>
            <li><router-link to="/services" class="transition-colors hover:text-white">Services</router-link></li>
            <li><router-link to="/about" class="transition-colors hover:text-white">About Us</router-link></li>
            <li><router-link to="/contact" class="transition-colors hover:text-white">Contact</router-link></li>
          </ul>
        </div>

        <div>
          <h4 class="mb-4 text-lg font-semibold text-white">Contact Info</h4>
          <ul class="space-y-2 text-sm">
            <li>Email: info@lunainteriors.com</li>
            <li>Phone: (555) 123-4567</li>
            <li>Hours: Mon-Fri 9AM-6PM</li>
          </ul>
        </div>
      </div>
      <div class="mt-8 border-t border-slate-700 pt-8 text-center text-sm">
        <p>&copy; {{ year }} Luna Interiors. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
const year = new Date().getFullYear()
</script>
