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
        <h1 class="text-3xl font-bold text-gray-900">Pay with Stripe</h1>
        <p class="text-gray-600 mt-1">Secure payment powered by Stripe</p>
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

      <!-- Payment Form -->
      <div class="bg-white rounded-lg shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Card Details</h2>

        <!-- Loading State -->
        <div v-if="loading" class="text-center py-12">
          <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p class="text-gray-600 mt-4">Loading payment form...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800 mb-4">
          {{ error }}
        </div>

        <!-- Stripe Card Element -->
        <div v-show="!loading && !error">
          <div id="card-element" class="p-4 border border-gray-300 rounded-lg"></div>
          <div v-if="cardError" class="text-red-600 text-sm mt-2">{{ cardError }}</div>

          <!-- Pay Button -->
          <button
            @click="handleSubmit"
            :disabled="processing"
            class="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            <svg v-if="processing" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ processing ? 'Processing...' : `Pay $${formatCurrency(amount)}` }}</span>
          </button>

          <!-- Powered by Stripe -->
          <div class="mt-4 text-center text-sm text-gray-500">
            <p>Powered by <span class="font-semibold">Stripe</span></p>
            <p class="text-xs mt-1">Your payment information is secure and encrypted</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, defineProps } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { loadStripe } from '@stripe/stripe-js'
import { usePaymentStore } from '@/stores/payment'

const props = defineProps({
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'usd'
  },
  invoiceId: {
    type: String,
    default: null
  }
})

const router = useRouter()
const route = useRoute()
const paymentStore = usePaymentStore()

const loading = ref(true)
const processing = ref(false)
const error = ref(null)
const cardError = ref(null)

let stripe = null
let elements = null
let cardElement = null
let clientSecret = null
let paymentId = null

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value || 0)
}

const initializeStripe = async () => {
  try {
    // Replace with your Stripe publishable key
    const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
    
    if (!stripePublishableKey) {
      throw new Error('Stripe publishable key not configured')
    }

    // Load Stripe
    stripe = await loadStripe(stripePublishableKey)

    // Create payment intent
    const intent = await paymentStore.createStripePaymentIntent(
      props.amount,
      props.currency,
      props.invoiceId
    )

    clientSecret = intent.clientSecret
    paymentId = intent.paymentId

    // Create card element
    elements = stripe.elements()
    cardElement = elements.create('card', {
      style: {
        base: {
          fontSize: '16px',
          color: '#32325d',
          '::placeholder': {
            color: '#aab7c4'
          }
        },
        invalid: {
          color: '#fa755a',
          iconColor: '#fa755a'
        }
      }
    })

    cardElement.mount('#card-element')

    // Handle card errors
    cardElement.on('change', (event) => {
      cardError.value = event.error ? event.error.message : null
    })

    loading.value = false
  } catch (err) {
    console.error('Stripe initialization error:', err)
    error.value = err.message || 'Failed to initialize payment form'
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (processing.value) return

  processing.value = true
  cardError.value = null

  try {
    // Confirm the payment
    const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement
      }
    })

    if (stripeError) {
      throw new Error(stripeError.message)
    }

    if (paymentIntent.status === 'succeeded') {
      // Confirm payment in backend
      await paymentStore.confirmStripePayment(paymentIntent.id)

      // Redirect to success page
      router.push({
        name: 'payment-success',
        query: {
          payment_id: paymentId,
          amount: props.amount
        }
      })
    } else {
      throw new Error('Payment was not successful')
    }
  } catch (err) {
    console.error('Payment error:', err)
    cardError.value = err.message || 'Payment failed. Please try again.'
  } finally {
    processing.value = false
  }
}

onMounted(() => {
  // Get amount from route if not provided as prop
  if (!props.amount && route.query.amount) {
    // Handle route params
  }
  
  initializeStripe()
})
</script>

<style scoped>
#card-element {
  min-height: 40px;
}
</style>