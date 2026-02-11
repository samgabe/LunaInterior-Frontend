<template>
  <div class="min-h-screen bg-gray-50 p-4 sm:p-6">
    <div class="max-w-5xl mx-auto">
      <!-- Loading State -->
      <div v-if="quoteStore.loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Loading quote...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="quoteStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
        {{ quoteStore.error }}
      </div>

      <!-- Quote Details -->
      <div v-else-if="quote" class="space-y-6">
        <!-- Header -->
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex items-center space-x-3 sm:space-x-4">
            <button
              @click="$router.push('/quotesView')"
              class="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">{{ quote.quote_number }}</h1>
              <p class="text-gray-600 mt-1">Created {{ formatDate(quote.created_at) }}</p>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex flex-wrap items-center gap-2">
            <button
              @click="handlePrint"
                class="inline-flex items-center space-x-2 rounded-lg border border-gray-300 px-4 py-2 transition-colors hover:bg-gray-50"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              <span>Print</span>
            </button>
            <button
              v-if="canEditQuote"
              @click="$router.push(`/quotes/${quote.id}/edit`)"
                class="inline-flex items-center space-x-2 rounded-lg bg-blue-600 px-4 py-2 text-white transition-colors hover:bg-blue-700"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>Edit</span>
            </button>
            <button
              v-if="canSendQuote"
              @click="changeStatus('sent')"
              class="inline-flex items-center space-x-2 rounded-lg bg-sky-600 px-4 py-2 text-white transition-colors hover:bg-sky-700"
            >
              <span>Send</span>
            </button>
            <button
              v-if="canApproveQuote"
              @click="changeStatus('approved')"
              class="inline-flex items-center space-x-2 rounded-lg bg-emerald-600 px-4 py-2 text-white transition-colors hover:bg-emerald-700"
            >
              <span>Approve</span>
            </button>
            <button
              v-if="canRejectQuote"
              @click="changeStatus('rejected')"
              class="inline-flex items-center space-x-2 rounded-lg bg-rose-600 px-4 py-2 text-white transition-colors hover:bg-rose-700"
            >
              <span>Reject</span>
            </button>
            <button
              v-if="canConvertToInvoice"
              @click="openConvertModal"
              class="inline-flex items-center space-x-2 rounded-lg bg-violet-600 px-4 py-2 text-white transition-colors hover:bg-violet-700"
            >
              <span>Create Invoice</span>
            </button>
          </div>
        </div>

        <!-- Quote Info Card -->
        <div class="bg-white rounded-lg shadow-sm p-6 print:shadow-none">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 class="text-sm font-medium text-gray-500 mb-2">Quote Number</h3>
              <p class="text-lg font-semibold text-gray-900">{{ quote.quote_number }}</p>
            </div>

            <div>
              <h3 class="text-sm font-medium text-gray-500 mb-2">Status</h3>
              <span :class="getStatusClass(quote.status)" class="px-3 py-1 rounded-full text-sm font-medium inline-block">
                {{ quote.status || 'draft' }}
              </span>
            </div>

            <div>
              <h3 class="text-sm font-medium text-gray-500 mb-2">Project ID</h3>
              <p class="text-gray-900">{{ quote.project_id }}</p>
            </div>

            <div>
              <h3 class="text-sm font-medium text-gray-500 mb-2">Valid Until</h3>
              <p class="text-gray-900">{{ quote.valid_until ? formatDate(quote.valid_until) : 'N/A' }}</p>
            </div>

            <div v-if="quote.notes" class="md:col-span-2">
              <h3 class="text-sm font-medium text-gray-500 mb-2">Notes</h3>
              <p class="text-gray-900 whitespace-pre-wrap">{{ quote.notes }}</p>
            </div>
          </div>
        </div>

        <!-- Items Table -->
        <div class="bg-white rounded-lg shadow-sm overflow-hidden print:shadow-none">
          <div class="border-b p-4 sm:p-6">
            <h2 class="text-xl font-semibold text-gray-900">Quote Items</h2>
          </div>

          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Unit Price
                  </th>
                  <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="item in items" :key="item.id">
                  <td class="px-6 py-4 text-sm text-gray-900">
                    {{ item.description }}
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-600 text-center">
                    {{ item.quantity }}
                  </td>
                  <td class="px-6 py-4 text-sm text-gray-900 text-right">
                    ${{ formatCurrency(item.unit_price) }}
                  </td>
                  <td class="px-6 py-4 text-sm font-semibold text-gray-900 text-right">
                    ${{ formatCurrency(item.total) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Summary -->
          <div class="bg-gray-50 px-4 py-4 sm:px-6">
            <div class="max-w-md ml-auto space-y-2">
              <div class="flex justify-between text-gray-700">
                <span>Subtotal:</span>
                <span class="font-semibold">${{ formatCurrency(quote.subtotal) }}</span>
              </div>
              <div class="flex justify-between text-gray-700">
                <span>Tax:</span>
                <span class="font-semibold">${{ formatCurrency(quote.tax) }}</span>
              </div>
              <div class="flex justify-between text-gray-700">
                <span>Discount:</span>
                <span class="font-semibold text-red-600">-${{ formatCurrency(quote.discount) }}</span>
              </div>
              <div class="border-t pt-2 flex justify-between text-lg font-bold text-gray-900">
                <span>Total:</span>
                <span>${{ formatCurrency(quote.total) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Timestamps -->
        <div class="bg-white rounded-lg shadow-sm p-6 print:hidden">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Additional Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-gray-500">Created:</span>
              <span class="ml-2 text-gray-900">{{ formatDateTime(quote.created_at) }}</span>
            </div>
            <div>
              <span class="text-gray-500">Last Updated:</span>
              <span class="ml-2 text-gray-900">{{ formatDateTime(quote.updated_at) }}</span>
            </div>
            <div v-if="quote.created_by">
              <span class="text-gray-500">Created By:</span>
              <span class="ml-2 text-gray-900">{{ quote.created_by }}</span>
            </div>
          </div>
        </div>

        <!-- Delete Button -->
        <div class="flex justify-end print:hidden">
          <button
            v-if="canDeleteQuote"
            @click="handleDelete"
            class="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
          >
            Delete Quote
          </button>
        </div>
      </div>
    </div>

    <div v-if="showConvertModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div class="w-full max-w-lg rounded-lg bg-white p-5 shadow-xl sm:p-6">
        <h2 class="text-xl font-semibold text-gray-900">Create Invoice From Quote</h2>
        <p class="mt-1 text-sm text-gray-600">Fill client billing details to convert this quote.</p>

        <form class="mt-4 space-y-4" @submit.prevent="submitConvertToInvoice">
          <p v-if="prefillLoading" class="text-xs text-gray-500">Loading client details...</p>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Client Name</label>
            <input
              v-model.trim="convertForm.client_name"
              type="text"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
            />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Client Email</label>
            <input
              v-model.trim="convertForm.client_email"
              type="email"
              required
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
            />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-gray-700">Client Address</label>
            <textarea
              v-model.trim="convertForm.client_address"
              rows="3"
              class="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
            />
          </div>
          <div class="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              :disabled="converting"
              @click="closeConvertModal"
              class="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="converting"
              class="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-violet-700 disabled:opacity-60"
            >
              {{ converting ? 'Creating...' : 'Create Invoice' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuoteStore } from '@/stores/quote'
import { useInvoiceStore } from '@/stores/invoice'
import { useAuthStore } from '@/stores/auth'
import { useProjectStore } from '@/stores/project'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const quoteStore = useQuoteStore()
const invoiceStore = useInvoiceStore()
const authStore = useAuthStore()
const projectStore = useProjectStore()
const userStore = useUserStore()

const quoteId = route.params.id

const quote = computed(() => quoteStore.currentQuote)
const items = computed(() => quoteStore.quoteItems)
const canEditQuote = computed(() =>
  !!quote.value && (authStore.isAdmin || authStore.isDesigner) && quote.value.status === 'draft'
)
const canDeleteQuote = computed(() => authStore.isAdmin || authStore.isDesigner)
const canSendQuote = computed(() =>
  !!quote.value &&
  (authStore.isAdmin || authStore.isDesigner) &&
  quote.value.status === 'draft'
)
const canApproveQuote = computed(() =>
  !!quote.value &&
  (authStore.isAdmin || authStore.isClient) &&
  quote.value.status === 'sent'
)
const canRejectQuote = computed(() =>
  !!quote.value &&
  (authStore.isAdmin || authStore.isClient) &&
  quote.value.status === 'sent'
)
const canConvertToInvoice = computed(() =>
  !!quote.value &&
  (authStore.isAdmin || authStore.isDesigner) &&
  quote.value.status === 'approved'
)
const showConvertModal = ref(false)
const converting = ref(false)
const prefillLoading = ref(false)
const convertForm = ref({
  client_name: '',
  client_email: '',
  client_address: ''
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
    month: 'long',
    day: 'numeric'
  })
}

const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusClass = (status) => {
  const classes = {
    draft: 'bg-gray-100 text-gray-800',
    sent: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-500'
  }
  return classes[status] || classes.draft
}

const handlePrint = () => {
  window.print()
}

const handleDelete = async () => {
  if (confirm('Are you sure you want to delete this quote? This action cannot be undone.')) {
    try {
      await quoteStore.deleteQuote(quoteId)
      alert('Quote deleted successfully')
      router.push('/quotesView')
    } catch (error) {
      alert('Failed to delete quote')
    }
  }
}

const changeStatus = async (status) => {
  try {
    await quoteStore.updateQuoteStatus(quoteId, status)
    await quoteStore.fetchQuote(quoteId)
    alert(`Quote ${status} successfully`)
  } catch (error) {
    const detail = error?.response?.data?.error || 'Failed to change quote status'
    alert(detail)
  }
}

const getDisplayName = (user) => {
  if (!user) return ''
  const first = user.first_name || ''
  const last = user.last_name || ''
  const full = `${first} ${last}`.trim()
  return full || user.email || ''
}

const prefillConvertForm = async () => {
  if (!quote.value?.project_id) return
  prefillLoading.value = true
  try {
    const project = await projectStore.fetchProjectById(quote.value.project_id)
    const clientId = project?.client_id
    if (!clientId) return

    let clientUser = userStore.users.find((u) => u.id === clientId)
    if (!clientUser) {
      clientUser = await userStore.fetchUserById(clientId)
    }

    if (clientUser) {
      if (!convertForm.value.client_name) {
        convertForm.value.client_name = getDisplayName(clientUser)
      }
      if (!convertForm.value.client_email) {
        convertForm.value.client_email = clientUser.email || ''
      }
    }
  } catch (error) {
    // Keep manual entry available if prefill fails
    console.warn('Failed to prefill client details', error)
  } finally {
    prefillLoading.value = false
  }
}

const openConvertModal = async () => {
  convertForm.value = {
    client_name: '',
    client_email: '',
    client_address: ''
  }
  showConvertModal.value = true
  await prefillConvertForm()
}

const closeConvertModal = () => {
  showConvertModal.value = false
}

const submitConvertToInvoice = async () => {
  converting.value = true

  try {
    const invoice = await invoiceStore.createFromQuote({
      quote_id: quoteId,
      client_name: convertForm.value.client_name,
      client_email: convertForm.value.client_email,
      client_address: convertForm.value.client_address
    })
    alert('Invoice created from quote successfully')
    showConvertModal.value = false
    const invoiceId = invoice?.id || invoice?.invoice?.id
    if (invoiceId) {
      router.push(`/invoices/${invoiceId}`)
      return
    }
    router.push('/invoices')
  } catch (error) {
    const detail = error?.response?.data?.error || 'Failed to create invoice from quote'
    alert(detail)
  } finally {
    converting.value = false
  }
}

onMounted(async () => {
  await quoteStore.fetchQuote(quoteId)
})
</script>

<style>
@media print {
  body * {
    visibility: hidden;
  }
  
  .print\:shadow-none,
  .print\:shadow-none * {
    visibility: visible;
  }
  
  .print\:hidden {
    display: none !important;
  }
}
</style>
