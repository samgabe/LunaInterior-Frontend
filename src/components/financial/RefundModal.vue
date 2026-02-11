<template>
  <div class="fixed inset-0 z-50 overflow-y-auto">
    <!-- Backdrop -->
    <div class="fixed inset-0 bg-black bg-opacity-50 transition-opacity" @click="$emit('close')"></div>

    <!-- Modal -->
    <div class="flex items-center justify-center min-h-screen p-4">
      <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full">
        <!-- Header -->
        <div class="flex items-center justify-between p-6 border-b">
          <h3 class="text-xl font-semibold text-gray-900">Refund Payment</h3>
          <button
            @click="$emit('close')"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Body -->
        <div class="p-6">
          <!-- Payment Info -->
          <div class="bg-gray-50 rounded-lg p-4 mb-4">
            <div class="flex justify-between text-sm mb-2">
              <span class="text-gray-600">Payment ID:</span>
              <span class="font-mono text-gray-900">{{ payment.id.substring(0, 8) }}...</span>
            </div>
            <div class="flex justify-between text-sm mb-2">
              <span class="text-gray-600">Original Amount:</span>
              <span class="font-semibold text-gray-900">${{ formatCurrency(payment.amount) }}</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-gray-600">Payment Method:</span>
              <span class="text-gray-900 capitalize">{{ formatMethod(payment.method) }}</span>
            </div>
          </div>

          <!-- Refund Amount -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Refund Amount <span class="text-red-500">*</span>
            </label>
            <div class="relative">
              <span class="absolute left-3 top-2.5 text-gray-500">$</span>
              <input
                v-model.number="refundAmount"
                type="number"
                step="0.01"
                min="0.01"
                :max="payment.amount"
                required
                class="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0.00"
              />
            </div>
            <p v-if="refundAmount > payment.amount" class="text-red-600 text-sm mt-1">
              Refund amount cannot exceed original payment amount
            </p>
            <div class="flex space-x-2 mt-2">
              <button
                @click="refundAmount = payment.amount"
                class="text-xs text-blue-600 hover:text-blue-800 underline"
              >
                Full refund (${{ formatCurrency(payment.amount) }})
              </button>
              <button
                @click="refundAmount = payment.amount / 2"
                class="text-xs text-blue-600 hover:text-blue-800 underline"
              >
                50% refund (${{ formatCurrency(payment.amount / 2) }})
              </button>
            </div>
          </div>

          <!-- Reason -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Reason (Optional)
            </label>
            <textarea
              v-model="reason"
              rows="3"
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Why are you refunding this payment?"
            ></textarea>
          </div>

          <!-- Warning -->
          <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <div class="flex">
              <svg class="w-5 h-5 text-yellow-600 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
              <div class="text-sm text-yellow-800">
                <p class="font-semibold">This action cannot be undone</p>
                <p class="mt-1">The refund will be processed immediately and the funds will be returned to the customer.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex justify-end space-x-3 p-6 border-t bg-gray-50">
          <button
            @click="$emit('close')"
            class="px-4 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            @click="handleConfirm"
            :disabled="!isValid || processing"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            <svg v-if="processing" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ processing ? 'Processing...' : 'Confirm Refund' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineProps, defineEmits } from 'vue'

const props = defineProps({
  payment: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'confirm'])

const refundAmount = ref(props.payment.amount)
const reason = ref('')
const processing = ref(false)

const isValid = computed(() => {
  return refundAmount.value > 0 && refundAmount.value <= props.payment.amount
})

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

const handleConfirm = () => {
  if (!isValid.value || processing.value) return

  if (confirm(`Are you sure you want to refund $${formatCurrency(refundAmount.value)}? This action cannot be undone.`)) {
    processing.value = true
    emit('confirm', refundAmount.value, reason.value)
  }
}
</script>