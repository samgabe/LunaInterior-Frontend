<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center p-6">
    <div class="max-w-md w-full">
      <!-- Failure Card -->
      <div class="bg-white rounded-lg shadow-xl p-8 text-center">
        <!-- Failure Icon -->
        <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
          <svg class="h-10 w-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>

        <!-- Failure Message -->
        <h1 class="text-2xl font-bold text-gray-900 mb-2">Payment Failed</h1>
        <p class="text-gray-600 mb-6">We couldn't process your payment. Please try again.</p>

        <!-- Error Details -->
        <div v-if="errorMessage" class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
          <div class="flex">
            <svg class="w-5 h-5 text-red-600 mr-2 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
            </svg>
            <div class="text-sm text-red-800">
              <p class="font-semibold">Error Details:</p>
              <p class="mt-1">{{ errorMessage }}</p>
            </div>
          </div>
        </div>

        <!-- Common Issues -->
        <div class="bg-gray-50 rounded-lg p-4 mb-6 text-left">
          <h3 class="font-semibold text-gray-900 mb-2 text-sm">Common Issues:</h3>
          <ul class="text-sm text-gray-600 space-y-1">
            <li class="flex items-start">
              <span class="mr-2">•</span>
              <span>Insufficient funds in your account</span>
            </li>
            <li class="flex items-start">
              <span class="mr-2">•</span>
              <span>Incorrect card details or expired card</span>
            </li>
            <li class="flex items-start">
              <span class="mr-2">•</span>
              <span>Payment declined by your bank</span>
            </li>
            <li class="flex items-start">
              <span class="mr-2">•</span>
              <span>Network or connection issues</span>
            </li>
          </ul>
        </div>

        <!-- Actions -->
        <div class="space-y-3">
          <button
            @click="retryPayment"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Try Again</span>
          </button>
          <button
            @click="tryDifferentMethod"
            class="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Try Different Payment Method
          </button>
          <button
            @click="contactSupport"
            class="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span>Contact Support</span>
          </button>
          <button
            @click="goBack"
            class="w-full text-gray-600 hover:text-gray-900 px-6 py-2 font-medium transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>

      <!-- Help Text -->
      <div class="mt-4 text-center text-sm text-gray-600">
        <p>Need help? <a href="mailto:support@lunainteriors.com" class="text-blue-600 hover:text-blue-800 underline">Contact our support team</a></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const errorMessage = ref(route.query.error || '')
const amount = ref(parseFloat(route.query.amount) || 0)
const method = ref(route.query.method || '')

const retryPayment = () => {
  // Go back to the payment page with the same details
  if (method.value === 'stripe') {
    router.push({
      name: 'stripe-checkout',
      query: { amount: amount.value }
    })
  } else if (method.value === 'paypal') {
    router.push({
      name: 'paypal-checkout',
      query: { amount: amount.value }
    })
  } else {
    router.push('/payments/new')
  }
}

const tryDifferentMethod = () => {
  router.push('/payments/new')
}

const contactSupport = () => {
  // Open support chat or redirect to support page
  window.location.href = 'mailto:support@lunainteriors.com?subject=Payment Issue'
}

const goBack = () => {
  router.back()
}

onMounted(() => {
  console.log('Payment failed:', { error: errorMessage.value, amount: amount.value })
})
</script>