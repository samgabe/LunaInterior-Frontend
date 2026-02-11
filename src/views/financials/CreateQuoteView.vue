<template>
  <div class="min-h-screen bg-gray-50 p-4 sm:p-6">
    <div class="max-w-6xl mx-auto">
      <div class="mb-6 flex items-start justify-between gap-3">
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
            <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">Create New Quote</h1>
            <p class="text-gray-600 mt-1">Fill in the details below</p>
          </div>
        </div>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <div class="bg-white rounded-lg shadow-sm p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Quote Details</h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Project <span class="text-red-500">*</span>
              </label>
              <select
                v-model="form.project_id"
                required
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option disabled value="">Select a project</option>
                <option v-for="project in projects" :key="project.id" :value="project.id">
                  {{ project.name || project.title || project.id }}
                </option>
              </select>
              <p v-if="projectStore.loading" class="text-xs text-gray-500 mt-2">Loading projects...</p>
              <p v-else-if="projects.length === 0" class="text-xs text-amber-600 mt-2">
                No projects found. Create a project first.
              </p>
            </div>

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

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Tax ($)
              </label>
              <input
                v-model.number="form.tax"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Discount ($)
              </label>
              <input
                v-model.number="form.discount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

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

        <div class="bg-white rounded-lg shadow-sm p-6">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-xl font-semibold text-gray-900">Quote Items</h2>
            <button
              type="button"
              @click="addItem"
              class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              <span>Add Item</span>
            </button>
          </div>

          <div v-if="form.items.length === 0" class="text-center py-8 text-gray-500">
            <svg class="w-16 h-16 mx-auto text-gray-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p>No items added yet. Click "Add Item" to get started.</p>
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="(item, index) in form.items"
              :key="index"
              class="border border-gray-200 rounded-lg p-4 relative"
            >
              <button
                type="button"
                @click="removeItem(index)"
                class="absolute top-2 right-2 text-red-600 hover:text-red-800"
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
                    placeholder="Item description"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 font-semibold"
                  />
                </div>
              </div>

              <div class="mt-4">
                <button
                  type="button"
                  @click="openProductSelector(index)"
                  class="text-sm text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <span>Select from products</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-sm p-6">
          <h2 class="text-xl font-semibold text-gray-900 mb-4">Summary</h2>

          <div class="space-y-3">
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
            :disabled="quoteStore.loading || form.items.length === 0 || !form.project_id"
            class="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            <svg v-if="quoteStore.loading" class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ quoteStore.loading ? 'Creating...' : 'Create Quote' }}</span>
          </button>
        </div>
      </form>

      <ProductSelectorModal
        v-if="showProductSelector"
        @close="showProductSelector = false"
        @select="selectProduct"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuoteStore } from '@/stores/quote'
import { useProjectStore } from '@/stores/project'
import ProductSelectorModal from '@/components/financial/ProductSelectorModal.vue'

const router = useRouter()
const quoteStore = useQuoteStore()
const projectStore = useProjectStore()

const form = ref({
  project_id: '',
  tax: 0,
  discount: 0,
  notes: '',
  valid_until: '',
  items: []
})

const showProductSelector = ref(false)
const selectedItemIndex = ref(null)

const projects = computed(() => Array.isArray(projectStore.projects) ? projectStore.projects : [])

const calculatedSubtotal = computed(() => {
  return form.value.items.reduce((sum, item) => sum + (item.total || 0), 0)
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

const addItem = () => {
  form.value.items.push({
    description: '',
    quantity: 1,
    unit_price: 0,
    total: 0,
    product_id: null
  })
}

const removeItem = (index) => {
  form.value.items.splice(index, 1)
}

const calculateItemTotal = (item) => {
  item.total = (item.quantity || 0) * (item.unit_price || 0)
}

const openProductSelector = (index) => {
  selectedItemIndex.value = index
  showProductSelector.value = true
}

const selectProduct = (product) => {
  if (selectedItemIndex.value !== null) {
    const item = form.value.items[selectedItemIndex.value]
    item.description = product.name
    item.unit_price = product.unit_price
    item.product_id = product.id
    calculateItemTotal(item)
  }
  showProductSelector.value = false
  selectedItemIndex.value = null
}

const handleSubmit = async () => {
  try {
    const quoteData = {
      project_id: form.value.project_id,
      tax: form.value.tax || 0,
      discount: form.value.discount || 0,
      notes: form.value.notes || null,
      valid_until: form.value.valid_until || null,
      items: form.value.items.map(item => ({
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total: item.total,
        product_id: item.product_id || null
      }))
    }

    const result = await quoteStore.createQuote(quoteData)

    alert('Quote created successfully!')
    router.push(`/quotes/${result.quote.id}`)
  } catch (error) {
    alert('Failed to create quote. Please try again.')
  }
}

onMounted(async () => {
  addItem()
  try {
    await projectStore.fetchProjects()
    if (!form.value.project_id && projects.value.length > 0) {
      form.value.project_id = projects.value[0].id
    }
  } catch {
    // handled by store
  }
})
</script>
