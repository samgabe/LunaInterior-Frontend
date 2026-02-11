<template>
  <div class="min-h-screen bg-gray-50 p-6">
    <div class="max-w-4xl mx-auto">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Loading payment details...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
        {{ error }}
      </div>

      <!-- Payment Details -->
      <div v-else-if="payment" class="space-y-6">
        <!-- Header -->
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <button
              @click="$router.push('/payments')"
              class="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Payment Details</h1>
              <p class="text-gray-600 mt-1">Transaction ID: {{ payment.id }}</p>
            </div>
          </div>

          <!-- Status Badge -->
          <span :class="getStatusClass(payment.status)" class="px-4 py-2 rounded-full text-sm font-medium">
            {{ payment.status.toUpperCase() }}
          </span>
        </div>

        <!-- Main Payment Card -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Amount -->
            <div>
              <h3 class="text-sm font-medium text-gray-500 mb-2">Amount</h3>
              <p class="text-3xl font-bold text-gray-900">
                ${{ formatCurrency(payment.amount) }}
                <span class="text-lg text-gray-500 ml-2">{{ payment.currency.toUpperCase() }}</span>
              </p>
            </div>

            <!-- Payment Method -->
            <div>
              <h3 class="text-sm font-medium text-gray-500 mb-2">Payment Method</h3>
              <div class="flex items-center space-x-2">
                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg v-if="payment.method === 'stripe'" class="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"/>
                  </svg>
                  <svg v-else-if="payment.method === 'paypal'" class="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106zm14.146-14.42a3.35 3.35 0 0 0-.607-.541c-.013.076-.026.175-.041.254-.93 4.778-4.005 7.201-9.138 7.201h-2.19a.563.563 0 0 0-.556.479l-1.187 7.527h-.506l-.24 1.516a.56.56 0 0 0 .554.647h3.882c.46 0 .85-.334.922-.788.06-.26.76-4.852.76-4.852.072-.455.462-.788.922-.788h.58c3.76 0 6.705-1.528 7.565-5.946.36-1.847.174-3.388-.86-4.457z"/>
                  </svg>
                  <svg v-else class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
                <span class="text-lg font-semibold text-gray-900 capitalize">{{ formatMethod(payment.method) }}</span>
              </div>
            </div>

            <!-- Created Date -->
            <div>
              <h3 class="text-sm font-medium text-gray-500 mb-2">Created</h3>
              <p class="text-gray-900">{{ formatDate(payment.created_at) }}</p>
            </div>

            <!-- Paid Date -->
            <div v-if="payment.paid_at">
              <h3 class="text-sm font-medium text-gray-500 mb-2">Paid</h3>
              <p class="text-gray-900">{{ formatDate(payment.paid_at) }}</p>
            </div>

            <!-- Invoice ID -->
            <div v-if="payment.invoice_id">
              <h3 class="text-sm font-medium text-gray-500 mb-2">Invoice ID</h3>
              <p class="text-gray-900 font-mono">{{ payment.invoice_id }}</p>
            </div>

            <!-- User ID -->
            <div v-if="payment.user_id">
              <h3 class="text-sm font-medium text-gray-500 mb-2">User ID</h3>
              <p class="text-gray-900 font-mono">{{ payment.user_id }}</p>
            </div>

            <!-- Payment Intent/Transaction ID -->
            <div v-if="payment.payment_intent_id" class="md:col-span-2">
              <h3 class="text-sm font-medium text-gray-500 mb-2">Stripe Payment Intent ID</h3>
              <p class="text-gray-900 font-mono text-sm">{{ payment.payment_intent_id }}</p>
            </div>

            <div v-if="payment.transaction_id" class="md:col-span-2">
              <h3 class="text-sm font-medium text-gray-500 mb-2">PayPal Transaction ID</h3>
              <p class="text-gray-900 font-mono text-sm">{{ payment.transaction_id }}</p>
            </div>
          </div>
        </div>

        <!-- Refund Information -->
        <div v-if="payment.refunded" class="bg-red-50 border border-red-200 rounded-lg p-6">
          <div class="flex items-start">
            <svg class="w-6 h-6 text-red-600 mr-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h3 class="text-lg font-semibold text-red-900 mb-2">Payment Refunded</h3>
              <p class="text-red-800">
                This payment has been refunded. Refund amount: <span class="font-bold">${{ formatCurrency(payment.refund_amount) }}</span>
              </p>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Actions</h3>
          <div class="flex flex-wrap gap-3">
            <button
              v-if="payment.status === 'paid' && !payment.refunded"
              @click="initiateRefund"
              class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 15v-1a4 4 0 00-4-4H8m0 0l3 3m-3-3l3-3m9 14V5a2 2 0 00-2-2H6a2 2 0 00-2 2v16l4-2 4 2 4-2 4 2z" />
              </svg>
              <span>Refund Payment</span>
            </button>

            <button
              @click="downloadReceipt"
              class="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-medium transition-colors flex items-center space-x-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Download Receipt</span>
            </button>

            <button
              @click="copyPaymentId"
              class="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-medium transition-colors flex items-center space-x-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span>Copy ID</span>
            </button>
          </div>
        </div>

        <!-- Timeline/Activity Log -->
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Payment Timeline</h3>
          <div class="space-y-4">
            <div class="flex items-start space-x-3">
              <div class="shrink-0 w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
              <div>
                <p class="font-medium text-gray-900">Payment Created</p>
                <p class="text-sm text-gray-600">{{ formatDate(payment.created_at) }}</p>
              </div>
            </div>

            <div v-if="payment.paid_at" class="flex items-start space-x-3">
              <div class="shrink-0 w-2 h-2 bg-green-600 rounded-full mt-2"></div>
              <div>
                <p class="font-medium text-gray-900">Payment Completed</p>
                <p class="text-sm text-gray-600">{{ formatDate(payment.paid_at) }}</p>
              </div>
            </div>

            <div v-if="payment.refunded" class="flex items-start space-x-3">
              <div class="shrink-0 w-2 h-2 bg-red-600 rounded-full mt-2"></div>
              <div>
                <p class="font-medium text-gray-900">Payment Refunded</p>
                <p class="text-sm text-gray-600">${{ formatCurrency(payment.refund_amount) }}</p>
              </div>
            </div>

            <div class="flex items-start space-x-3">
              <div class="shrink-0 w-2 h-2 bg-gray-400 rounded-full mt-2"></div>
              <div>
                <p class="font-medium text-gray-900">Last Updated</p>
                <p class="text-sm text-gray-600">{{ formatDate(payment.updated_at) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Refund Modal -->
    <RefundModal
      v-if="showRefundModal"
      :payment="payment"
      @close="showRefundModal = false"
      @confirm="handleRefund"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePaymentStore } from '@/stores/payment'
import RefundModal from '@/components/financial/RefundModal.vue'

const route = useRoute()
const router = useRouter()
const paymentStore = usePaymentStore()

const paymentId = route.params.id
const payment = ref(null)
const loading = ref(true)
const error = ref(null)
const showRefundModal = ref(false)

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value || 0)
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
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

const getStatusClass = (status) => {
  const classes = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    refunded: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-gray-100 text-gray-500'
  }
  return classes[status] || classes.pending
}

const initiateRefund = () => {
  showRefundModal.value = true
}

const handleRefund = async (amount, reason) => {
  try {
    await paymentStore.refundPayment(paymentId, amount, reason)
    alert('Payment refunded successfully')
    showRefundModal.value = false
    // Refresh payment details
    await loadPayment()
  } catch (error) {
    alert('Failed to refund payment')
  }
}

const downloadReceipt = () => {
  alert('Receipt download feature coming soon!')
}

const copyPaymentId = () => {
  navigator.clipboard.writeText(payment.value.id)
  alert('Payment ID copied to clipboard!')
}

const loadPayment = async () => {
  loading.value = true
  error.value = null

  try {
    payment.value = await paymentStore.fetchPayment(paymentId)
  } catch (err) {
    error.value = 'Failed to load payment details'
    console.error('Load payment error:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadPayment()
})
</script>