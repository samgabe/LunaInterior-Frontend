<template>
  <div class="min-h-screen bg-gray-50 p-4 sm:p-6">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">Quotes</h1>
          <p class="text-gray-600 mt-1">Manage project quotes and estimates</p>
        </div>
        <button
          v-if="canCreateQuote"
          @click="$router.push('/quotes/create')"
          class="inline-flex w-full items-center justify-center space-x-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700 sm:w-auto"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>New Quote</span>
        </button>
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
            <span v-if="filter.count !== undefined" class="ml-2 text-sm">
              ({{ filter.count }})
            </span>
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="quoteStore.loading" class="text-center py-12">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p class="text-gray-600 mt-4">Loading quotes...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="quoteStore.error" class="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
        {{ quoteStore.error }}
      </div>

      <!-- Empty State -->
      <div v-else-if="filteredQuotes.length === 0" class="bg-white rounded-lg shadow-sm p-12 text-center">
        <svg class="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">No quotes found</h3>
        <p class="text-gray-600 mb-6">Get started by creating your first quote</p>
        <button
          v-if="canCreateQuote"
          @click="$router.push('/quotes/create')"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center space-x-2"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>Create Quote</span>
        </button>
      </div>

      <!-- Quotes Table -->
      <div v-else class="space-y-4">
        <div class="space-y-3 lg:hidden">
          <article
            v-for="quote in filteredQuotes"
            :key="quote.id"
            class="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-sm text-gray-500">Quote #</p>
                <p class="font-semibold text-gray-900">{{ quote.quote_number }}</p>
              </div>
              <span :class="getStatusClass(quote.status)" class="rounded-full px-3 py-1 text-xs font-medium">
                {{ quote.status || 'draft' }}
              </span>
            </div>
            <div class="mt-3 space-y-1 text-sm text-gray-600">
              <p><span class="font-medium text-gray-800">Project:</span> {{ quote.project_id }}</p>
              <p><span class="font-medium text-gray-800">Total:</span> ${{ formatCurrency(quote.total) }}</p>
              <p><span class="font-medium text-gray-800">Valid Until:</span> {{ quote.valid_until ? formatDate(quote.valid_until) : 'N/A' }}</p>
              <p><span class="font-medium text-gray-800">Created:</span> {{ formatDate(quote.created_at) }}</p>
            </div>
            <div class="mt-4 flex items-center justify-end gap-3">
              <button @click="viewQuote(quote.id)" class="text-blue-600 hover:text-blue-900" title="View">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
              <button v-if="canManageQuotes" @click="editQuote(quote.id)" class="text-green-600 hover:text-green-900" title="Edit">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button v-if="canManageQuotes" @click="confirmDelete(quote.id)" class="text-red-600 hover:text-red-900" title="Delete">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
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
                Quote #
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Project
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Valid Until
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created
              </th>
              <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr
              v-for="quote in filteredQuotes"
              :key="quote.id"
              class="hover:bg-gray-50 cursor-pointer transition-colors"
              @click="viewQuote(quote.id)"
            >
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {{ quote.quote_number }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                Project ID: {{ quote.project_id }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                ${{ formatCurrency(quote.total) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="getStatusClass(quote.status)" class="px-3 py-1 rounded-full text-xs font-medium">
                  {{ quote.status || 'draft' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {{ quote.valid_until ? formatDate(quote.valid_until) : 'N/A' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                {{ formatDate(quote.created_at) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex justify-end space-x-2" @click.stop>
                  <button
                    @click="viewQuote(quote.id)"
                    class="text-blue-600 hover:text-blue-900"
                    title="View"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                  <button
                    v-if="canManageQuotes"
                    @click="editQuote(quote.id)"
                    class="text-green-600 hover:text-green-900"
                    title="Edit"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    v-if="canManageQuotes"
                    @click="confirmDelete(quote.id)"
                    class="text-red-600 hover:text-red-900"
                    title="Delete"
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="quoteStore.pagination.total > quoteStore.pagination.limit" class="flex flex-col gap-3 rounded-lg bg-gray-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div class="text-sm text-gray-700">
            Showing {{ ((quoteStore.pagination.page - 1) * quoteStore.pagination.limit) + 1 }} to 
            {{ Math.min(quoteStore.pagination.page * quoteStore.pagination.limit, quoteStore.pagination.total) }} of 
            {{ quoteStore.pagination.total }} results
          </div>
          <div class="flex items-center gap-2">
            <button
              @click="changePage(quoteStore.pagination.page - 1)"
              :disabled="quoteStore.pagination.page === 1"
              class="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              Previous
            </button>
            <button
              @click="changePage(quoteStore.pagination.page + 1)"
              :disabled="quoteStore.pagination.page * quoteStore.pagination.limit >= quoteStore.pagination.total"
              class="px-4 py-2 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuoteStore } from '@/stores/quote'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const router = useRouter()
const quoteStore = useQuoteStore()

const selectedFilter = ref('all')

const filters = computed(() => [
  { label: 'All', value: 'all', count: quoteStore.quotes.length },
  { label: 'Draft', value: 'draft', count: quoteStore.draftQuotes.length },
  { label: 'Sent', value: 'sent', count: quoteStore.sentQuotes.length },
  { label: 'Approved', value: 'approved', count: quoteStore.approvedQuotes.length }
])

const filteredQuotes = computed(() => {
  if (selectedFilter.value === 'all') return quoteStore.quotes
  if (selectedFilter.value === 'draft') return quoteStore.draftQuotes
  if (selectedFilter.value === 'sent') return quoteStore.sentQuotes
  if (selectedFilter.value === 'approved') return quoteStore.approvedQuotes
  return quoteStore.quotes
})

const canCreateQuote = computed(() => authStore.isAdmin || authStore.isDesigner)
const canManageQuotes = computed(() => authStore.isAdmin || authStore.isDesigner)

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
    day: 'numeric'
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

const viewQuote = (quoteId) => {
  router.push(`/quotes/${quoteId}`)
}

const editQuote = (quoteId) => {
  router.push(`/quotes/${quoteId}/edit`)
}

const confirmDelete = async (quoteId) => {
  if (confirm('Are you sure you want to delete this quote?')) {
    try {
      await quoteStore.deleteQuote(quoteId)
      alert('Quote deleted successfully')
    } catch (error) {
      alert('Failed to delete quote')
    }
  }
}

const changePage = async (page) => {
  await quoteStore.fetchQuotes(page, quoteStore.pagination.limit)
}

onMounted(async () => {
  if (!authStore.isAuthenticated) {
    return
  }

  await quoteStore.fetchQuotes()
})
</script>
