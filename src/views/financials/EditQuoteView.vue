<template>
  <div class="min-h-screen bg-gray-50 p-4 sm:p-6">
    <div class="max-w-6xl mx-auto">
      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Loading quote...</p>
      </div>

      <!-- Edit Form -->
      <div v-else>
        <!-- Header -->
        <div class="mb-6 flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <button
              @click="$router.back()"
              class="p-2 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">Edit Quote</h1>
              <p class="text-gray-600 mt-1">{{ form.quote_number }}</p>
            </div>
          </div>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- Quote Details Card -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Quote Details</h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Quote Number (Read-only) -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Quote Number
                </label>
                <input
                  v-model="form.quote_number"
                  type="text"
                  disabled
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>

              <!-- Project ID (Read-only) -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Project ID
                </label>
                <input
                  v-model="form.project_id"
                  type="text"
                  disabled
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>

              <!-- Valid Until -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Valid Until
                </label>
                <input
                  v-model="form.valid_until"
                  type="date"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <!-- Tax -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Tax ($)
                </label>
                <input
                  v-model.number="form.tax"
                  type="number"
                  step="0.01"
                  min="0"
                  @input="recalculateTotal"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <!-- Discount -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Discount ($)
                </label>
                <input
                  v-model.number="form.discount"
                  type="number"
                  step="0.01"
                  min="0"
                  @input="recalculateTotal"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <!-- Notes -->
              <div class="md:col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  v-model="form.notes"
                  rows="3"
                  placeholder="Additional notes or terms..."
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                ></textarea>
              </div>
            </div>
          </div>

          <!-- Quote Items Management -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <div class="flex justify-between items-center mb-4">
              <h2 class="text-xl font-semibold text-gray-900">Quote Items</h2>
              <button
                type="button"
                @click="addNewItem"
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                <span>Add Item</span>
              </button>
            </div>

            <!-- Existing Items (Read-only) -->
            <div v-if="existingItems.length > 0" class="mb-6">
              <h3 class="text-sm font-medium text-gray-700 mb-3">Current Items</h3>
              <div class="space-y-3">
                <div
                  v-for="item in existingItems"
                  :key="item.id"
                  class="border border-gray-200 rounded-lg p-4 bg-gray-50"
                >
                  <div class="flex justify-between items-start">
                    <div class="flex-1">
                      <p class="font-medium text-gray-900">{{ item.description }}</p>
                      <p class="text-sm text-gray-600 mt-1">
                        Quantity: {{ item.quantity }} × ${{ formatCurrency(item.unit_price) }} = ${{ formatCurrency(item.total) }}
                      </p>
                    </div>
                    <button
                      type="button"
                      @click="deleteExistingItem(item.id)"
                      class="text-red-600 hover:text-red-800 ml-4"
                      title="Delete item"
                    >
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- New Items -->
            <div v-if="newItems.length > 0">
              <h3 class="text-sm font-medium text-gray-700 mb-3">New Items</h3>
              <div class="space-y-4">
                <div
                  v-for="(item, index) in newItems"
                  :key="'new-' + index"
                  class="border border-blue-200 rounded-lg p-4 bg-blue-50"
                >
                  <button
                    type="button"
                    @click="removeNewItem(index)"
                    class="float-right text-red-600 hover:text-red-800"
                    title="Remove item"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>

                  <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div class="md:col-span-5">
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        Description <span class="text-red-500">*</span>
                      </label>
                      <input
                        v-model="item.description"
                        type="text"
                        required
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div class="md:col-span-2">
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        Quantity <span class="text-red-500">*</span>
                      </label>
                      <input
                        v-model.number="item.quantity"
                        type="number"
                        required
                        min="1"
                        @input="calculateItemTotal(item)"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div class="md:col-span-2">
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        Unit Price <span class="text-red-500">*</span>
                      </label>
                      <input
                        v-model.number="item.unit_price"
                        type="number"
                        step="0.01"
                        required
                        min="0"
                        @input="calculateItemTotal(item)"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div class="md:col-span-3">
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        Total
                      </label>
                      <input
                        :value="formatCurrency(item.total)"
                        type="text"
                        disabled
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 font-semibold"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Summary -->
          <div class="bg-white rounded-lg shadow-sm p-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">Summary</h2>
            <div class="space-y-3 max-w-md ml-auto">
              <div class="flex justify-between text-gray-700">
                <span>Subtotal:</span>
                <span class="font-semibold">${{ formatCurrency(calculatedSubtotal) }}</span>
              </div>
              <div class="flex justify-between text-gray-700">
                <span>Tax:</span>
                <span class="font-semibold">${{ formatCurrency(form.tax) }}</span>
              </div>
              <div class="flex justify-between text-gray-700">
                <span>Discount:</span>
                <span class="font-semibold text-red-600">-${{ formatCurrency(form.discount) }}</span>
              </div>
              <div class="border-t pt-3 flex justify-between text-lg font-bold text-gray-900">
                <span>Total:</span>
                <span>${{ formatCurrency(calculatedTotal) }}</span>
              </div>
            </div>
          </div>

          <!-- Form Actions -->
          <div class="flex justify-end space-x-4">
            <button
              type="button"
              @click="$router.back()"
              class="px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="quoteStore.loading"
              class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              <svg v-if="quoteStore.loading" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>{{ quoteStore.loading ? 'Saving...' : 'Save Changes' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuoteStore } from '@/stores/quote'

const route = useRoute()
const router = useRouter()
const quoteStore = useQuoteStore()

const quoteId = route.params.id
const loading = ref(true)

const form = ref({
  quote_number: '',
  project_id: '',
  tax: 0,
  discount: 0,
  notes: '',
  valid_until: '',
  subtotal: 0,
  total: 0
})

const existingItems = ref([])
const newItems = ref([])

const calculatedSubtotal = computed(() => {
  const existingTotal = existingItems.value.reduce((sum, item) => sum + (item.total || 0), 0)
  const newTotal = newItems.value.reduce((sum, item) => sum + (item.total || 0), 0)
  return existingTotal + newTotal
})

const calculatedTotal = computed(() => {
  return calculatedSubtotal.value + (form.value.tax || 0) - (form.value.discount || 0)
})

const formatCurrency = (value) => {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value || 0)
}

const calculateItemTotal = (item) => {
  item.total = (item.quantity || 0) * (item.unit_price || 0)
  recalculateTotal()
}

const recalculateTotal = () => {
  form.value.subtotal = calculatedSubtotal.value
  form.value.total = calculatedTotal.value
}

const addNewItem = () => {
  newItems.value.push({
    description: '',
    quantity: 1,
    unit_price: 0,
    total: 0,
    product_id: null
  })
}

const removeNewItem = (index) => {
  newItems.value.splice(index, 1)
  recalculateTotal()
}

const deleteExistingItem = async (itemId) => {
  if (confirm('Are you sure you want to delete this item?')) {
    try {
      await quoteStore.deleteQuoteItem(quoteId, itemId)
      existingItems.value = existingItems.value.filter(item => item.id !== itemId)
      recalculateTotal()
      alert('Item deleted successfully')
    } catch (error) {
      alert('Failed to delete item')
    }
  }
}

const handleSubmit = async () => {
  try {
    // Update quote details
    const quoteData = {
      quote_number: form.value.quote_number,
      project_id: form.value.project_id,
      tax: form.value.tax || 0,
      discount: form.value.discount || 0,
      subtotal: calculatedSubtotal.value,
      total: calculatedTotal.value,
      notes: form.value.notes || null,
      valid_until: form.value.valid_until || null
    }

    await quoteStore.updateQuote(quoteId, quoteData)

    // Add new items
    for (const item of newItems.value) {
      await quoteStore.addQuoteItem(quoteId, item)
    }

    alert('Quote updated successfully!')
    router.push(`/quotes/${quoteId}`)
  } catch (error) {
    alert('Failed to update quote. Please try again.')
  }
}

onMounted(async () => {
  loading.value = true
  
  const data = await quoteStore.fetchQuote(quoteId)
  
  if (data) {
    form.value = {
      quote_number: data.quote.quote_number,
      project_id: data.quote.project_id,
      tax: data.quote.tax || 0,
      discount: data.quote.discount || 0,
      notes: data.quote.notes || '',
      valid_until: data.quote.valid_until ? data.quote.valid_until.split('T')[0] : '',
      subtotal: data.quote.subtotal || 0,
      total: data.quote.total || 0
    }
    
    existingItems.value = data.items || []
  }
  
  loading.value = false
})
</script>
