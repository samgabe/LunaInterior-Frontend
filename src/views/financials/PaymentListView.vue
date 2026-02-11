<template>
  <div class="min-h-screen bg-gray-50 p-4 sm:p-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">Payments</h1>
          <p class="text-gray-600 mt-1">Manage and track all payments</p>
        </div>
        <button
          @click="$router.push('/payments/new')"
          class="inline-flex w-full items-center justify-center space-x-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700 sm:w-auto"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>New Payment</span>
        </button>
      </div>

      <!-- Stats Cards -->
      <div v-if="stats" class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-6">
        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Total Paid</p>
              <p class="text-2xl font-bold text-green-600 mt-1">${{ formatCurrency(stats.total_paid) }}</p>
            </div>
            <div class="p-3 bg-green-100 rounded-full">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p class="text-xs text-gray-500 mt-2">{{ stats.count_paid }} payments</p>
        </div>

        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Pending</p>
              <p class="text-2xl font-bold text-yellow-600 mt-1">${{ formatCurrency(stats.total_pending) }}</p>
            </div>
            <div class="p-3 bg-yellow-100 rounded-full">
              <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p class="text-xs text-gray-500 mt-2">{{ stats.count_pending }} payments</p>
        </div>

        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Refunded</p>
              <p class="text-2xl font-bold text-red-600 mt-1">${{ formatCurrency(stats.total_refunded) }}</p>
            </div>
            <div class="p-3 bg-red-100 rounded-full">
              <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 15v-1a4 4 0 00-4-4H8m0 0l3 3m-3-3l3-3" />
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-600">Failed</p>
              <p class="text-2xl font-bold text-gray-600 mt-1">{{ stats.count_failed }}</p>
            </div>
            <div class="p-3 bg-gray-100 rounded-full">
              <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div class="flex flex-wrap gap-4">
          <button
            v-for="filter in filters"
            :key="filter.value"
            @click="selectedFilter = filter.value"
            :class="[
              'px-4 py-2 rounded-lg font-medium transition-colors',
              selectedFilter === filter.value
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            {{ filter.label }}
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="paymentStore.loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Loading payments...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredPayments.length === 0" class="bg-white rounded-lg shadow-sm p-12 text-center">
        <svg class="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">No payments found</h3>
        <p class="text-gray-600 mb-6">Start accepting payments from your clients</p>
        <button
          @click="$router.push('/payments/new')"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center space-x-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>Create Payment</span>
        </button>
      </div>

      <!-- Payments Table -->
      <div v-else class="space-y-4">
        <div class="space-y-3 lg:hidden">
          <article
            v-for="payment in filteredPayments"
            :key="payment.id"
            class="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="font-mono text-sm text-gray-700">{{ payment.id.substring(0, 8) }}...</p>
                <p class="mt-1 text-base font-semibold text-gray-900">
                  ${{ formatCurrency(payment.amount) }}
                  <span class="ml-1 text-xs text-gray-500">{{ payment.currency.toUpperCase() }}</span>
                </p>
              </div>
              <span :class="getStatusClass(payment.status)" class="rounded-full px-3 py-1 text-xs font-medium">
                {{ payment.status }}
              </span>
            </div>
            <div class="mt-3 space-y-1 text-sm text-gray-600">
              <p><span class="font-medium text-gray-800">Method:</span> {{ formatMethod(payment.method) }}</p>
              <p><span class="font-medium text-gray-800">Date:</span> {{ formatDate(payment.created_at) }}</p>
              <p v-if="payment.refunded" class="text-red-600">(Refunded)</p>
            </div>
            <div class="mt-4 flex items-center justify-end gap-3">
              <button
                @click="viewPayment(payment.id)"
                class="text-blue-600 hover:text-blue-900"
                title="View"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
              <button
                v-if="payment.status === 'paid' && !payment.refunded"
                @click="initiateRefund(payment)"
                class="text-red-600 hover:text-red-900"
                title="Refund"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 15v-1a4 4 0 00-4-4H8m0 0l3 3m-3-3l3-3m9 14V5a2 2 0 00-2-2H6a2 2 0 00-2 2v16l4-2 4 2 4-2 4 2z" />
                </svg>
              </button>
            </div>
          </article>
        </div>

        <div class="hidden overflow-x-auto rounded-lg bg-white shadow-sm lg:block">
          <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Amount
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Method
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="payment in filteredPayments"
              :key="payment.id"
              class="hover:bg-gray-50 transition-colors"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-600">
                {{ payment.id.substring(0, 8) }}...
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                ${{ formatCurrency(payment.amount) }}
                <span class="text-xs text-gray-500 ml-1">{{ payment.currency.toUpperCase() }}</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">
                {{ formatMethod(payment.method) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="getStatusClass(payment.status)" class="px-3 py-1 rounded-full text-xs font-medium">
                  {{ payment.status }}
                </span>
                <span v-if="payment.refunded" class="ml-2 text-xs text-red-600">(Refunded)</span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {{ formatDate(payment.created_at) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex justify-end space-x-2">
                  <button
                    @click="viewPayment(payment.id)"
                    class="text-blue-600 hover:text-blue-900"
                    title="View"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                  <button
                    v-if="payment.status === 'paid' && !payment.refunded"
                    @click="initiateRefund(payment)"
                    class="text-red-600 hover:text-red-900"
                    title="Refund"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 15v-1a4 4 0 00-4-4H8m0 0l3 3m-3-3l3-3m9 14V5a2 2 0 00-2-2H6a2 2 0 00-2 2v16l4-2 4 2 4-2 4 2z" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="paymentStore.pagination.total > paymentStore.pagination.limit" class="flex flex-col gap-3 rounded-lg bg-gray-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div class="text-sm text-gray-700">
            Showing {{ ((paymentStore.pagination.page - 1) * paymentStore.pagination.limit) + 1 }} to 
            {{ Math.min(paymentStore.pagination.page * paymentStore.pagination.limit, paymentStore.pagination.total) }} of 
            {{ paymentStore.pagination.total }} results
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="changePage(paymentStore.pagination.page - 1)"
              :disabled="paymentStore.pagination.page === 1"
              class="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              Previous
            </button>
            <button
              @click="changePage(paymentStore.pagination.page + 1)"
              :disabled="paymentStore.pagination.page * paymentStore.pagination.limit >= paymentStore.pagination.total"
              class="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Refund Modal -->
    <RefundModal
      v-if="showRefundModal"
      :payment="selectedPayment"
      @close="showRefundModal = false"
      @confirm="handleRefund"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { usePaymentStore } from '@/stores/payment'
import RefundModal from '@/components/financial/RefundModal.vue'

const router = useRouter()
const paymentStore = usePaymentStore()

const selectedFilter = ref('all')
const stats = ref(null)
const showRefundModal = ref(false)
const selectedPayment = ref(null)

const filters = [
  { label: 'All', value: 'all' },
  { label: 'Paid', value: 'paid' },
  { label: 'Pending', value: 'pending' },
  { label: 'Failed', value: 'failed' },
  { label: 'Refunded', value: 'refunded' }
]

const filteredPayments = computed(() => {
  if (selectedFilter.value === 'all') return paymentStore.payments
  if (selectedFilter.value === 'refunded') {
    return paymentStore.payments.filter(p => p.refunded)
  }
  return paymentStore.payments.filter(p => p.status === selectedFilter.value)
})

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value || 0)
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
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

const viewPayment = (paymentId) => {
  router.push(`/payments/${paymentId}`)
}

const initiateRefund = (payment) => {
  selectedPayment.value = payment
  showRefundModal.value = true
}

const handleRefund = async (amount, reason) => {
  try {
    await paymentStore.refundPayment(selectedPayment.value.id, amount, reason)
    alert('Payment refunded successfully')
    showRefundModal.value = false
    await paymentStore.fetchPayments()
    await paymentStore.fetchPaymentStats()
  } catch (error) {
    alert('Failed to refund payment')
  }
}

const changePage = async (page) => {
  await paymentStore.fetchPayments(page, paymentStore.pagination.limit)
}

onMounted(async () => {
  await paymentStore.fetchPayments()
  stats.value = await paymentStore.fetchPaymentStats()
})
</script>
