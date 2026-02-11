<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useInvoiceStore } from '@/stores/invoice'
import { useAuthStore } from '@/stores/auth'
import { Plus, Trash2, Save, ArrowLeft } from 'lucide-vue-next'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const router = useRouter()
const route = useRoute()
const invoiceStore = useInvoiceStore()
const authStore = useAuthStore()

const isEditMode = computed(() => !!route.params.id)
const loading = computed(() => invoiceStore.loading)
const canSetPaidStatus = computed(() => authStore.isAdmin)

// Form data
const form = ref({
  client_name: '',
  client_email: '',
  client_address: '',
  issued_at: new Date().toISOString().split('T')[0],
  due_at: '',
  status: 'draft',
  notes: '',
  terms: 'Net 30',
  tax_rate: 8,
  discount: 0,
  items: [
    { description: '', quantity: 1, unit_price: 0 }
  ]
})

// Load invoice data if editing
onMounted(async () => {
  if (isEditMode.value) {
    try {
      const invoice = await invoiceStore.fetchInvoice(route.params.id)
      form.value = {
        client_name: invoice.client_name || '',
        client_email: invoice.client_email || '',
        client_address: invoice.client_address || '',
        issued_at: invoice.issued_at ? invoice.issued_at.split('T')[0] : '',
        due_at: invoice.due_at ? invoice.due_at.split('T')[0] : '',
        status: invoice.status || 'draft',
        notes: invoice.notes || '',
        terms: invoice.terms || 'Net 30',
        tax_rate: invoice.tax ? (invoice.tax / invoice.subtotal * 100) : 8,
        discount: invoice.discount || 0,
        items: invoice.items?.map(item => ({
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price
        })) || [{ description: '', quantity: 1, unit_price: 0 }]
      }
    } catch (error) {
      console.error('Failed to load invoice:', error)
      alert('Failed to load invoice')
    }
  }
})

// Computed values
const subtotal = computed(() => {
  return form.value.items.reduce((sum, item) => {
    return sum + (item.quantity * item.unit_price)
  }, 0)
})

const tax = computed(() => {
  return subtotal.value * (form.value.tax_rate / 100)
})

const total = computed(() => {
  return subtotal.value + tax.value - form.value.discount
})

// Item management
function addItem() {
  form.value.items.push({
    description: '',
    quantity: 1,
    unit_price: 0
  })
}

function removeItem(index) {
  if (form.value.items.length > 1) {
    form.value.items.splice(index, 1)
  }
}

function calculateItemTotal(item) {
  return item.quantity * item.unit_price
}

// Form submission
async function saveInvoice(status = 'draft') {
  // Validation
  if (!form.value.client_name || !form.value.client_email) {
    alert('Please fill in client name and email')
    return
  }

  if (form.value.items.some(item => !item.description || item.quantity <= 0 || item.unit_price <= 0)) {
    alert('Please fill in all item details with valid values')
    return
  }

  const invoiceData = {
    client_name: form.value.client_name,
    client_email: form.value.client_email,
    client_address: form.value.client_address,
    issued_at: form.value.issued_at ? new Date(form.value.issued_at).toISOString() : null,
    due_at: form.value.due_at ? new Date(form.value.due_at).toISOString() : null,
    status: status,
    notes: form.value.notes,
    terms: form.value.terms,
    subtotal: subtotal.value,
    tax: tax.value,
    discount: form.value.discount,
    total: total.value,
    items: form.value.items.map(item => ({
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total: calculateItemTotal(item)
    }))
  }

  try {
    if (isEditMode.value) {
      await invoiceStore.updateInvoice(route.params.id, invoiceData)
      alert('Invoice updated successfully')
    } else {
      await invoiceStore.createInvoice(invoiceData)
      alert('Invoice created successfully')
    }
    router.push('/invoices')
  } catch (error) {
    console.error('Failed to save invoice:', error)
    alert('Failed to save invoice: ' + (error.response?.data?.error || error.message))
  }
}

function saveDraft() {
  saveInvoice('draft')
}

function saveAndSend() {
  if (!form.value.issued_at || !form.value.due_at) {
    alert('Please set issue date and due date before sending')
    return
  }
  saveInvoice('sent')
}
</script>

<template>
  <div class="p-6">
    <div class="max-w-5xl mx-auto">
      <!-- Header -->
      <div class="flex justify-between items-center mb-6">
        <div class="flex items-center gap-4">
          <button @click="router.back()" class="text-gray-600 hover:text-gray-900">
            <ArrowLeft class="w-5 h-5" />
          </button>
          <h1 class="text-2xl font-semibold">
            {{ isEditMode ? 'Edit Invoice' : 'Create Invoice' }}
          </h1>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center py-8">
        <LoadingSpinner />
      </div>

      <form v-else @submit.prevent="saveDraft" class="space-y-6">
        <!-- Client Information -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h2 class="text-lg font-semibold mb-4">Client Information</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Client Name *
              </label>
              <input
                v-model="form.client_name"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter client name"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Client Email *
              </label>
              <input
                v-model="form.client_email"
                type="email"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="client@example.com"
              />
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Client Address
              </label>
              <textarea
                v-model="form.client_address"
                rows="2"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter client address"
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Invoice Details -->
        <div class="bg-white p-6 rounded-lg shadow">
          <h2 class="text-lg font-semibold mb-4">Invoice Details</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Issue Date
              </label>
              <input
                v-model="form.issued_at"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Due Date
              </label>
              <input
                v-model="form.due_at"
                type="date"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                v-model="form.status"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option v-if="canSetPaidStatus" value="paid">Paid</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Line Items -->
        <div class="bg-white p-6 rounded-lg shadow">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-semibold">Line Items</h2>
            <button
              type="button"
              @click="addItem"
              class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              <Plus class="w-4 h-4" />
              Add Item
            </button>
          </div>

          <div class="space-y-4">
            <div
              v-for="(item, index) in form.items"
              :key="index"
              class="grid grid-cols-12 gap-4 items-end"
            >
              <div class="col-span-5">
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <input
                  v-model="item.description"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Item description"
                />
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Quantity *
                </label>
                <input
                  v-model.number="item.quantity"
                  type="number"
                  min="1"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Unit Price *
                </label>
                <input
                  v-model.number="item.unit_price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div class="col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Total
                </label>
                <input
                  :value="calculateItemTotal(item).toFixed(2)"
                  type="text"
                  disabled
                  class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50"
                />
              </div>
              <div class="col-span-1">
                <button
                  type="button"
                  @click="removeItem(index)"
                  :disabled="form.items.length === 1"
                  class="w-full p-2 text-red-600 hover:bg-red-50 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Remove item"
                >
                  <Trash2 class="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Totals & Additional Info -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Additional Information -->
          <div class="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 class="text-lg font-semibold mb-4">Additional Information</h2>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                v-model="form.notes"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Any additional notes..."
              ></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Payment Terms
              </label>
              <input
                v-model="form.terms"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Net 30"
              />
            </div>
          </div>

          <!-- Totals -->
          <div class="bg-white p-6 rounded-lg shadow">
            <h2 class="text-lg font-semibold mb-4">Invoice Totals</h2>
            <div class="space-y-3">
              <div class="flex justify-between items-center">
                <span class="text-gray-700">Subtotal:</span>
                <span class="font-semibold">${{ subtotal.toFixed(2) }}</span>
              </div>
              <div class="flex justify-between items-center gap-4">
                <label class="text-gray-700">Tax Rate (%):</label>
                <input
                  v-model.number="form.tax_rate"
                  type="number"
                  step="0.1"
                  min="0"
                  class="w-24 px-3 py-1 border border-gray-300 rounded-md text-right"
                />
              </div>
              <div class="flex justify-between items-center">
                <span class="text-gray-700">Tax:</span>
                <span class="font-semibold">${{ tax.toFixed(2) }}</span>
              </div>
              <div class="flex justify-between items-center gap-4">
                <label class="text-gray-700">Discount ($):</label>
                <input
                  v-model.number="form.discount"
                  type="number"
                  step="0.01"
                  min="0"
                  class="w-24 px-3 py-1 border border-gray-300 rounded-md text-right"
                />
              </div>
              <div class="pt-3 border-t-2 border-gray-300">
                <div class="flex justify-between items-center">
                  <span class="text-lg font-bold text-gray-900">Total:</span>
                  <span class="text-2xl font-bold text-blue-600">${{ total.toFixed(2) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex justify-end gap-4">
          <button
            type="button"
            @click="router.back()"
            class="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="saveDraft"
            class="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center gap-2"
          >
            <Save class="w-4 h-4" />
            Save as Draft
          </button>
          <button
            type="button"
            @click="saveAndSend"
            class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2"
          >
            <Save class="w-4 h-4" />
            {{ isEditMode ? 'Update & Send' : 'Save & Send' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
