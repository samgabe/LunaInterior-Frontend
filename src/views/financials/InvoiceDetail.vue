<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useInvoiceStore } from '@/stores/invoice'
import { useAuthStore } from '@/stores/auth'
import { ArrowLeft, Download, Edit, Trash2, DollarSign, Printer } from 'lucide-vue-next'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()
const invoiceStore = useInvoiceStore()
const authStore = useAuthStore()

const invoice = computed(() => invoiceStore.currentInvoice)
const loading = computed(() => invoiceStore.loading)
const canEditInvoice = computed(() => authStore.isAdmin || authStore.isDesigner)
const canDeleteInvoice = computed(() => authStore.isAdmin)
const canMarkPaid = computed(() => authStore.isAdmin)

onMounted(() => {
  invoiceStore.fetchInvoice(route.params.id)
})

function getStatusClass(status) {
  const classes = {
    paid: 'bg-green-100 text-green-800',
    sent: 'bg-blue-100 text-blue-800',
    overdue: 'bg-red-100 text-red-800',
    draft: 'bg-gray-100 text-gray-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

async function markAsPaid() {
  try {
    await invoiceStore.markAsPaid(route.params.id)
    alert('Invoice marked as paid')
  } catch (error) {
    alert('Failed to update invoice')
  }
}

async function deleteInvoice() {
  if (confirm('Are you sure you want to delete this invoice?')) {
    try {
      await invoiceStore.deleteInvoice(route.params.id)
      alert('Invoice deleted successfully')
      router.push('/invoices')
    } catch (error) {
      alert('Failed to delete invoice')
    }
  }
}

async function downloadPDF() {
  try {
    await invoiceStore.downloadInvoicePdf(route.params.id, invoice.value?.invoice_number || 'invoice')
  } catch (error) {
    alert('Failed to download invoice PDF')
  }
}

function printInvoice() {
  window.print()
}
</script>

<template>
  <div class="p-6">
    <div v-if="loading" class="flex justify-center py-8">
      <LoadingSpinner />
    </div>

    <div v-else-if="invoice" class="max-w-4xl mx-auto">
      <!-- Header Actions -->
      <div class="flex justify-between items-center mb-6">
        <button @click="router.back()" class="flex items-center gap-2 text-gray-600 hover:text-gray-900">
          <ArrowLeft class="w-4 h-4" />
          Back
        </button>
        <div class="flex gap-2">
          <button
            @click="printInvoice"
            class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center gap-2"
          >
            <Printer class="w-4 h-4" />
            Print
          </button>
          <button
            @click="downloadPDF"
            class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2"
          >
            <Download class="w-4 h-4" />
            Download PDF
          </button>
          <button
            v-if="canMarkPaid && invoice.status !== 'paid'"
            @click="markAsPaid"
            class="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 flex items-center gap-2"
          >
            <DollarSign class="w-4 h-4" />
            Mark as Paid
          </button>
          <router-link
            v-if="canEditInvoice"
            :to="`/invoices/${invoice.id}/edit`"
            class="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 flex items-center gap-2"
          >
            <Edit class="w-4 h-4" />
            Edit
          </router-link>
          <button
            v-if="canDeleteInvoice"
            @click="deleteInvoice"
            class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center gap-2"
          >
            <Trash2 class="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      <!-- Invoice Document -->
      <div class="bg-white rounded-lg shadow-lg p-8">
        <!-- Invoice Header -->
        <div class="flex justify-between items-start mb-8">
          <div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">INVOICE</h1>
            <p class="text-xl font-semibold text-gray-700">{{ invoice.invoice_number }}</p>
            <span
              :class="['mt-2 inline-block px-3 py-1 text-sm font-semibold rounded-full', getStatusClass(invoice.status)]"
            >
              {{ invoice.status.toUpperCase() }}
            </span>
          </div>
          <div class="text-right">
            <p class="text-2xl font-bold text-blue-600">Luna Interiors</p>
            <p class="text-sm text-gray-600">Your Company Address</p>
            <p class="text-sm text-gray-600">City, State ZIP</p>
            <p class="text-sm text-gray-600">contact@lunainteriors.com</p>
          </div>
        </div>

        <!-- Client & Date Info -->
        <div class="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 class="text-sm font-semibold text-gray-600 mb-2">BILL TO:</h3>
            <p class="font-semibold text-gray-900">{{ invoice.client_name }}</p>
            <p class="text-sm text-gray-600">{{ invoice.client_email }}</p>
            <p class="text-sm text-gray-600">{{ invoice.client_address }}</p>
          </div>
          <div class="text-right">
            <div class="mb-2">
              <span class="text-sm font-semibold text-gray-600">Issue Date:</span>
              <span class="ml-2 text-sm text-gray-900">
                {{ invoice.issued_at ? new Date(invoice.issued_at).toLocaleDateString() : 'N/A' }}
              </span>
            </div>
            <div class="mb-2">
              <span class="text-sm font-semibold text-gray-600">Due Date:</span>
              <span class="ml-2 text-sm text-gray-900">
                {{ invoice.due_at ? new Date(invoice.due_at).toLocaleDateString() : 'N/A' }}
              </span>
            </div>
            <div v-if="invoice.paid_at">
              <span class="text-sm font-semibold text-gray-600">Paid Date:</span>
              <span class="ml-2 text-sm text-green-600">
                {{ new Date(invoice.paid_at).toLocaleDateString() }}
              </span>
            </div>
          </div>
        </div>

        <!-- Items Table -->
        <div class="mb-8">
          <table class="min-w-full">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Description</th>
                <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Quantity</th>
                <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Unit Price</th>
                <th class="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="item in invoice.items" :key="item.id">
                <td class="px-4 py-3 text-sm text-gray-900">{{ item.description }}</td>
                <td class="px-4 py-3 text-sm text-right text-gray-900">{{ item.quantity }}</td>
                <td class="px-4 py-3 text-sm text-right text-gray-900">${{ item.unit_price?.toFixed(2) }}</td>
                <td class="px-4 py-3 text-sm text-right text-gray-900">${{ item.total?.toFixed(2) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Totals -->
        <div class="flex justify-end mb-8">
          <div class="w-64">
            <div class="flex justify-between py-2 border-b">
              <span class="text-sm text-gray-600">Subtotal:</span>
              <span class="text-sm font-semibold text-gray-900">${{ invoice.subtotal?.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between py-2 border-b">
              <span class="text-sm text-gray-600">Tax:</span>
              <span class="text-sm font-semibold text-gray-900">${{ invoice.tax?.toFixed(2) }}</span>
            </div>
            <div v-if="invoice.discount > 0" class="flex justify-between py-2 border-b">
              <span class="text-sm text-gray-600">Discount:</span>
              <span class="text-sm font-semibold text-red-600">-${{ invoice.discount?.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between py-3 border-t-2 border-gray-300">
              <span class="text-lg font-bold text-gray-900">Total:</span>
              <span class="text-lg font-bold text-blue-600">${{ invoice.total?.toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <!-- Notes & Terms -->
        <div class="grid grid-cols-2 gap-8 pt-8 border-t">
          <div v-if="invoice.notes">
            <h3 class="text-sm font-semibold text-gray-600 mb-2">Notes:</h3>
            <p class="text-sm text-gray-700">{{ invoice.notes }}</p>
          </div>
          <div v-if="invoice.terms">
            <h3 class="text-sm font-semibold text-gray-600 mb-2">Terms:</h3>
            <p class="text-sm text-gray-700">{{ invoice.terms }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
@media print {
  body * {
    visibility: hidden;
  }
  .bg-white, .bg-white * {
    visibility: visible;
  }
  .bg-white {
    position: absolute;
    left: 0;
    top: 0;
  }
  button {
    display: none !important;
  }
}
</style>
