<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useInvoiceStore } from '@/stores/invoice'
import { useAuthStore } from '@/stores/auth'
import { Plus, Download, Eye, Edit, Trash2, DollarSign } from 'lucide-vue-next'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const router = useRouter()
const invoiceStore = useInvoiceStore()
const authStore = useAuthStore()

const currentPage = ref(1)
const itemsPerPage = ref(10)
const statusFilter = ref('')

const invoices = computed(() => invoiceStore.invoices)
const pagination = computed(() => invoiceStore.pagination)
const loading = computed(() => invoiceStore.loading)
const canCreateInvoice = computed(() => authStore.isAdmin || authStore.isDesigner)
const canEditInvoice = computed(() => authStore.isAdmin || authStore.isDesigner)
const canDeleteInvoice = computed(() => authStore.isAdmin)
const canMarkPaid = computed(() => authStore.isAdmin)

onMounted(() => {
  loadInvoices()
})

function loadInvoices() {
  invoiceStore.fetchInvoices(currentPage.value, itemsPerPage.value, statusFilter.value)
}

function changePage(page) {
  currentPage.value = page
  loadInvoices()
}

function filterByStatus(status) {
  statusFilter.value = status
  currentPage.value = 1
  loadInvoices()
}

function getStatusClass(status) {
  const classes = {
    paid: 'bg-green-100 text-green-800',
    sent: 'bg-blue-100 text-blue-800',
    overdue: 'bg-red-100 text-red-800',
    draft: 'bg-gray-100 text-gray-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

function viewInvoice(id) {
  router.push(`/invoices/${id}`)
}

function editInvoice(id) {
  router.push(`/invoices/${id}/edit`)
}

async function deleteInvoice(id, invoiceNumber) {
  if (confirm(`Are you sure you want to delete invoice ${invoiceNumber}?`)) {
    try {
      await invoiceStore.deleteInvoice(id)
      alert('Invoice deleted successfully')
      loadInvoices()
    } catch (error) {
      alert('Failed to delete invoice')
    }
  }
}

async function markAsPaid(id) {
  try {
    await invoiceStore.markAsPaid(id)
    alert('Invoice marked as paid')
    loadInvoices()
  } catch (error) {
    alert('Failed to update invoice')
  }
}

function isOverdue(invoice) {
  if (invoice.status !== 'sent' || !invoice.due_at) return false
  return new Date(invoice.due_at) < new Date()
}

async function downloadInvoice(invoice) {
  try {
    await invoiceStore.downloadInvoicePdf(invoice.id, invoice.invoice_number || 'invoice')
  } catch (error) {
    alert('Failed to download invoice PDF')
  }
}
</script>

<template>
  <div class="p-6">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-semibold">Invoices</h1>
      <router-link
        v-if="canCreateInvoice"
        to="/invoices/create"
        class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
      >
        <Plus class="w-4 h-4" />
        Create Invoice
      </router-link>
    </div>

    <!-- Filters -->
    <div class="bg-white p-4 rounded-lg shadow mb-6">
      <div class="flex gap-2">
        <button
          @click="filterByStatus('')"
          :class="[
            'px-4 py-2 rounded',
            statusFilter === '' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
          ]"
        >
          All
        </button>
        <button
          @click="filterByStatus('draft')"
          :class="[
            'px-4 py-2 rounded',
            statusFilter === 'draft' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
          ]"
        >
          Draft
        </button>
        <button
          @click="filterByStatus('sent')"
          :class="[
            'px-4 py-2 rounded',
            statusFilter === 'sent' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
          ]"
        >
          Sent
        </button>
        <button
          @click="filterByStatus('paid')"
          :class="[
            'px-4 py-2 rounded',
            statusFilter === 'paid' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
          ]"
        >
          Paid
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div v-if="loading" class="flex justify-center py-8">
        <LoadingSpinner />
      </div>

      <div v-else-if="invoices.length === 0" class="text-center py-8 text-gray-500">
        No invoices found
      </div>

      <table v-else class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Invoice #
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Client
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Amount
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Status
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Issued Date
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Due Date
            </th>
            <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="invoice in invoices" :key="invoice.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
              {{ invoice.invoice_number }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ invoice.client_name }}</div>
              <div class="text-sm text-gray-500">{{ invoice.client_email }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              ${{ invoice.total?.toLocaleString() || invoice.amount?.toLocaleString() }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <span
                :class="[
                  'px-2 py-1 text-xs font-semibold rounded-full',
                  getStatusClass(isOverdue(invoice) ? 'overdue' : invoice.status)
                ]"
              >
                {{ isOverdue(invoice) ? 'Overdue' : invoice.status }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ invoice.issued_at ? new Date(invoice.issued_at).toLocaleDateString() : 'N/A' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
              {{ invoice.due_at ? new Date(invoice.due_at).toLocaleDateString() : 'N/A' }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
              <div class="flex justify-end gap-2">
                <button
                  @click="viewInvoice(invoice.id)"
                  class="text-blue-600 hover:text-blue-900"
                  title="View"
                >
                  <Eye class="w-4 h-4" />
                </button>
                <button
                  @click="downloadInvoice(invoice)"
                  class="text-green-600 hover:text-green-900"
                  title="Download PDF"
                >
                  <Download class="w-4 h-4" />
                </button>
                <button
                  v-if="canMarkPaid && invoice.status !== 'paid'"
                  @click="markAsPaid(invoice.id)"
                  class="text-emerald-600 hover:text-emerald-900"
                  title="Mark as Paid"
                >
                  <DollarSign class="w-4 h-4" />
                </button>
                <button
                  v-if="canEditInvoice"
                  @click="editInvoice(invoice.id)"
                  class="text-yellow-600 hover:text-yellow-900"
                  title="Edit"
                >
                  <Edit class="w-4 h-4" />
                </button>
                <button
                  v-if="canDeleteInvoice"
                  @click="deleteInvoice(invoice.id, invoice.invoice_number)"
                  class="text-red-600 hover:text-red-900"
                  title="Delete"
                >
                  <Trash2 class="w-4 h-4" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div v-if="pagination.totalPages > 1" class="bg-gray-50 px-6 py-3 flex justify-between items-center">
        <div class="text-sm text-gray-700">
          Showing {{ ((pagination.page - 1) * pagination.limit) + 1 }} to 
          {{ Math.min(pagination.page * pagination.limit, pagination.total) }} of 
          {{ pagination.total }} results
        </div>
        <div class="flex gap-2">
          <button
            @click="changePage(pagination.page - 1)"
            :disabled="pagination.page === 1"
            class="px-3 py-1 rounded bg-white border disabled:opacity-50"
          >
            Previous
          </button>
          <button
            v-for="page in pagination.totalPages"
            :key="page"
            @click="changePage(page)"
            :class="[
              'px-3 py-1 rounded',
              page === pagination.page ? 'bg-blue-600 text-white' : 'bg-white border'
            ]"
          >
            {{ page }}
          </button>
          <button
            @click="changePage(pagination.page + 1)"
            :disabled="pagination.page === pagination.totalPages"
            class="px-3 py-1 rounded bg-white border disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
