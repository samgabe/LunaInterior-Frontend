<!-- 1. InvoiceStatsWidget.vue - Add to Dashboard -->
<script setup>
import { computed, onMounted } from 'vue'
import { useInvoiceStore } from '@/stores/invoice'
import { DollarSign, FileText, AlertCircle, CheckCircle } from 'lucide-vue-next'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const invoiceStore = useInvoiceStore()

onMounted(() => {
  invoiceStore.fetchStats()
})

const stats = computed(() => invoiceStore.stats)
const loading = computed(() => invoiceStore.loading)
</script>

<template>
  <div class="mb-6">
    <h2 class="text-xl font-semibold mb-4">Invoice Overview</h2>
    
    <div v-if="loading" class="flex justify-center py-8">
      <LoadingSpinner />
    </div>
    
    <div v-else class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <!-- Total Paid -->
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Total Paid</p>
            <p class="text-2xl font-bold text-green-600">
              ${{ stats.total_paid.toLocaleString() }}
            </p>
            <p class="text-xs text-gray-500">{{ stats.count_paid }} invoices</p>
          </div>
          <div class="bg-green-100 p-3 rounded-full">
            <CheckCircle class="w-6 h-6 text-green-600" />
          </div>
        </div>
      </div>

      <!-- Total Unpaid -->
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Total Unpaid</p>
            <p class="text-2xl font-bold text-blue-600">
              ${{ stats.total_unpaid.toLocaleString() }}
            </p>
            <p class="text-xs text-gray-500">{{ stats.count_unpaid }} invoices</p>
          </div>
          <div class="bg-blue-100 p-3 rounded-full">
            <FileText class="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </div>

      <!-- Total Overdue -->
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Total Overdue</p>
            <p class="text-2xl font-bold text-red-600">
              ${{ stats.total_overdue.toLocaleString() }}
            </p>
            <p class="text-xs text-gray-500">{{ stats.count_overdue }} invoices</p>
          </div>
          <div class="bg-red-100 p-3 rounded-full">
            <AlertCircle class="w-6 h-6 text-red-600" />
          </div>
        </div>
      </div>

      <!-- Draft Count -->
      <div class="bg-white p-4 rounded-lg shadow">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600">Draft Invoices</p>
            <p class="text-2xl font-bold text-gray-600">{{ stats.count_draft }}</p>
            <p class="text-xs text-gray-500">Awaiting completion</p>
          </div>
          <div class="bg-gray-100 p-3 rounded-full">
            <FileText class="w-6 h-6 text-gray-600" />
          </div>
        </div>
      </div>
    </div>

    <div class="mt-4 text-right">
      <router-link to="/invoices" class="text-blue-600 hover:underline">
        View All Invoices →
      </router-link>
    </div>
  </div>
</template>
