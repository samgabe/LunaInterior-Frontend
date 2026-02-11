<template>
  <div class="min-h-screen bg-gray-50 p-4 sm:p-6">
    <div class="max-w-3xl mx-auto">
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
        <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">Make a Payment</h1>
        <p class="text-gray-600 mt-1">Choose your preferred payment method</p>
      </div>

      <!-- Payment Amount -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Payment Amount</h2>
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:space-x-3">
          <span class="text-3xl text-gray-500">$</span>
          <input
            v-model.number="amount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            class="w-full border-b-2 border-gray-300 text-3xl font-bold text-gray-900 outline-none focus:border-blue-600"
          />
          <select
            v-model="currency"
            class="w-full rounded-lg border border-gray-300 px-3 py-2 text-lg text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 sm:w-auto"
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
        <p v-if="amount < 0.5" class="text-red-600 text-sm mt-2">
          Minimum payment amount is $0.50
        </p>
      </div>

      <!-- Optional: Invoice Selection -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Link to Invoice (Optional)</h2>
        <input
          v-model="invoiceId"
          type="text"
          placeholder="Enter invoice ID"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <!-- Payment Methods -->
      <div class="bg-white rounded-lg shadow-sm p-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">Select Payment Method</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Stripe -->
          <button
            @click="selectMethod('stripe')"
            :disabled="!isValidAmount"
            class="relative group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div class="border-2 border-gray-200 hover:border-blue-500 rounded-lg p-6 transition-all group-hover:shadow-lg">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center space-x-3">
                  <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg class="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"/>
                    </svg>
                  </div>
                  <div class="text-left">
                    <h3 class="font-semibold text-gray-900">Stripe</h3>
                    <p class="text-sm text-gray-600">Credit/Debit Card</p>
                  </div>
                </div>
                <svg class="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <p class="text-xs text-gray-500 text-left">Fast and secure payment with your card</p>
            </div>
          </button>

          <!-- PayPal -->
          <button
            @click="selectMethod('paypal')"
            :disabled="!isValidAmount"
            class="relative group disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div class="border-2 border-gray-200 hover:border-blue-500 rounded-lg p-6 transition-all group-hover:shadow-lg">
              <div class="flex items-center justify-between mb-3">
                <div class="flex items-center space-x-3">
                  <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg class="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.607-.541c-.013.076-.026.175-.041.254-.93 4.778-4.005 7.201-9.138 7.201h-2.19a.563.563 0 0 0-.556.479l-1.187 7.527h-.506l-.24 1.516a.56.56 0 0 0 .554.647h3.882c.46 0 .85-.334.922-.788.06-.26.76-4.852.76-4.852.072-.455.462-.788.922-.788h.58c3.76 0 6.705-1.528 7.565-5.946.36-1.847.174-3.388-.86-4.457z"/>
                    </svg>
                  </div>
                  <div class="text-left">
                    <h3 class="font-semibold text-gray-900">PayPal</h3>
                    <p class="text-sm text-gray-600">PayPal Account</p>
                  </div>
                </div>
                <svg class="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <p class="text-xs text-gray-500 text-left">Pay with your PayPal balance or card</p>
            </div>
          </button>
        </div>

        <!-- Security Notice -->
        <div class="mt-6 flex items-start space-x-2 text-sm text-gray-600">
          <svg class="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <p>Your payment information is encrypted and secure. We never store your card details.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const amount = ref(parseFloat(route.query.amount) || 0)
const currency = ref(route.query.currency || 'USD')
const invoiceId = ref(route.query.invoice_id || '')

const isValidAmount = computed(() => {
  return amount.value >= 0.5
})

const selectMethod = (method) => {
  if (!isValidAmount.value) {
    alert('Please enter a valid payment amount (minimum $0.50)')
    return
  }

  const query = {
    amount: amount.value,
    currency: currency.value
  }

  if (invoiceId.value) {
    query.invoice_id = invoiceId.value
  }

  if (method === 'stripe') {
    router.push({
      name: 'stripe-checkout',
      query
    })
  } else if (method === 'paypal') {
    router.push({
      name: 'paypal-checkout',
      query
    })
  }
}
</script>
