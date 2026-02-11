<template>
  <div class="min-h-screen bg-gray-50 flex items-center justify-center p-6">
    <div class="max-w-md w-full">
      <!-- Success Card -->
      <div class="bg-white rounded-lg shadow-xl p-8 text-center">
        <!-- Success Icon -->
        <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
          <svg class="h-10 w-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <!-- Success Message -->
        <h1 class="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
        <p class="text-gray-600 mb-6">Your payment has been processed successfully.</p>

        <!-- Payment Details -->
        <div class="bg-gray-50 rounded-lg p-4 mb-6 text-left">
          <div class="flex justify-between text-sm mb-2">
            <span class="text-gray-600">Payment ID:</span>
            <span class="font-mono text-gray-900">{{ paymentId }}</span>
          </div>
          <div class="flex justify-between text-sm mb-2">
            <span class="text-gray-600">Amount:</span>
            <span class="font-semibold text-gray-900">${{ formatCurrency(amount) }}</span>
          </div>
          <div v-if="method" class="flex justify-between text-sm mb-2">
            <span class="text-gray-600">Method:</span>
            <span class="text-gray-900 capitalize">{{ formatMethod(method) }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-gray-600">Date:</span>
            <span class="text-gray-900">{{ formatDate(new Date()) }}</span>
          </div>
        </div>

        <!-- Confetti Animation -->
        <div class="mb-6">
          <p class="text-sm text-gray-500">
            A confirmation email has been sent to your email address.
          </p>
        </div>

        <!-- Actions -->
        <div class="space-y-3">
          <button
            @click="viewPayment"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            View Payment Details
          </button>
          <button
            @click="goToPayments"
            class="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Back to Payments
          </button>
          <button
            @click="goHome"
            class="w-full text-gray-600 hover:text-gray-900 px-6 py-2 font-medium transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>

      <!-- Download Receipt -->
      <div class="mt-4 text-center">
        <button
          @click="downloadReceipt"
          class="text-sm text-blue-600 hover:text-blue-800 underline"
        >
          Download Receipt
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePaymentStore } from '@/stores/payment'

const route = useRoute()
const router = useRouter()
const paymentStore = usePaymentStore()

const paymentId = ref(route.query.payment_id || '')
const amount = ref(parseFloat(route.query.amount) || 0)
const method = ref(route.query.method || '')

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value || 0)
}

const formatMethod = (method) => {
  const methods = {
    stripe: 'Stripe',
    paypal: 'PayPal',
    bank_transfer: 'Bank Transfer',
    cash: 'Cash',
    check: 'Check'
  }
  return methods[method] || method
}

const formatDate = (date) => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

const viewPayment = () => {
  router.push(`/payments/${paymentId.value}`)
}

const goToPayments = () => {
  router.push('/payments')
}

const goHome = () => {
  router.push('/dashboard')
}

const downloadReceipt = () => {
  // Implement receipt download logic
  alert('Receipt download feature coming soon!')
}

onMounted(() => {
  // Trigger confetti or celebration animation
  console.log('Payment successful!', { paymentId: paymentId.value, amount: amount.value })
})
</script>
