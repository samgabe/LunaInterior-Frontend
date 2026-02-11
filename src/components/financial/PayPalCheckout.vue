<template>
  <div class="min-h-screen bg-gray-50 p-6">
    <div class="max-w-2xl mx-auto">
      <!-- Header -->
      <div class="mb-6">
        <button
          @click="$router.back()"
          class="text-blue-600 hover:text-blue-800 flex items-center space-x-2 mb-4"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Back</span>
        </button>
        <h1 class="text-3xl font-bold text-gray-900">Pay with PayPal</h1>
        <p class="text-gray-600 mt-1">Fast, secure payment with PayPal</p>
      </div>

      <!-- Payment Summary -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Payment Summary</h2>
        <div class="space-y-2">
          <div class="flex justify-between text-gray-700">
            <span>Amount:</span>
            <span class="font-semibold">${{ formatCurrency(amount) }}</span>
          </div>
          <div class="flex justify-between text-gray-700">
            <span>Currency:</span>
            <span class="font-semibold uppercase">{{ currency }}</span>
          </div>
          <div v-if="invoiceId" class="flex justify-between text-gray-700">
            <span>Invoice ID:</span>
            <span class="font-mono text-sm">{{ invoiceId }}</span>
          </div>
        </div>
      </div>

      <!-- Payment Section -->
      <div class="bg-white rounded-lg shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Complete Payment</h2>

        <!-- Loading State -->
        <div v-if="loading" class="text-center py-12">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p class="text-gray-600 mt-4">Loading PayPal...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800 mb-4">
          {{ error }}
          <button
            @click="retryPayment"
            class="mt-2 text-sm underline hover:no-underline"
          >
            Try again
          </button>
        </div>

        <!-- PayPal Button Container -->
        <div v-show="!loading && !error">
          <div id="paypal-button-container"></div>

          <!-- Powered by PayPal -->
          <div class="mt-4 text-center text-sm text-gray-500">
            <p>Powered by <span class="font-semibold">PayPal</span></p>
            <p class="text-xs mt-1">You'll be redirected to PayPal to complete your payment</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, defineProps } from 'vue'
import { useRouter } from 'vue-router'
import { usePaymentStore } from '@/stores/payment'

const props = defineProps({
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  invoiceId: {
    type: String,
    default: null
  }
})

const router = useRouter()
const paymentStore = usePaymentStore()

const loading = ref(true)
const error = ref(null)
let paypalLoaded = false

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value || 0)
}

const loadPayPalScript = () => {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.paypal) {
      resolve()
      return
    }

    const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID
    
    if (!clientId) {
      reject(new Error('PayPal client ID not configured'))
      return
    }

    const script = document.createElement('script')
    script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=${props.currency}`
    script.addEventListener('load', resolve)
    script.addEventListener('error', () => reject(new Error('Failed to load PayPal SDK')))
    document.body.appendChild(script)
  })
}

const initializePayPal = async () => {
  try {
    loading.value = true
    error.value = null

    // Load PayPal SDK
    await loadPayPalScript()

    // Render PayPal buttons
    window.paypal.Buttons({
      style: {
        layout: 'vertical',
        color: 'blue',
        shape: 'rect',
        label: 'paypal'
      },
      
      // Create order on backend
      createOrder: async () => {
        try {
          const order = await paymentStore.createPayPalOrder(
            props.amount,
            props.currency,
            props.invoiceId
          )
          
          // Store payment ID for later
          sessionStorage.setItem('paypal_payment_id', order.paymentId)
          
          return order.orderId
        } catch (err) {
          console.error('Create order error:', err)
          error.value = err.message || 'Failed to create PayPal order'
          throw err
        }
      },

      // Capture payment after approval
      onApprove: async (data) => {
        try {
          const paymentId = sessionStorage.getItem('paypal_payment_id')
          
          await paymentStore.capturePayPalPayment(data.orderID, paymentId)
          
          // Clear session storage
          sessionStorage.removeItem('paypal_payment_id')
          
          // Redirect to success page
          router.push({
            name: 'payment-success',
            query: {
              payment_id: paymentId,
              amount: props.amount,
              method: 'paypal'
            }
          })
        } catch (err) {
          console.error('Capture payment error:', err)
          error.value = err.message || 'Failed to capture payment'
          
          // Redirect to failure page
          router.push({
            name: 'payment-failure',
            query: {
              error: err.message
            }
          })
        }
      },

      // Handle errors
      onError: (err) => {
        console.error('PayPal error:', err)
        error.value = 'Payment failed. Please try again.'
      },

      // Handle cancellation
      onCancel: () => {
        error.value = 'Payment was cancelled. You can try again when ready.'
      }
    }).render('#paypal-button-container')

    loading.value = false
  } catch (err) {
    console.error('PayPal initialization error:', err)
    error.value = err.message || 'Failed to initialize PayPal'
    loading.value = false
  }
}

const retryPayment = () => {
  error.value = null
  initializePayPal()
}

onMounted(() => {
  initializePayPal()
})
</script>