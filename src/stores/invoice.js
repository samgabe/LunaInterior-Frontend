// stores/invoice.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/config/axios' // Use your configured axios instance

const unwrap = (response) => response?.data?.data ?? response?.data
const getErrorMessage = (err, fallback) =>
  err?.response?.data?.error?.message ||
  err?.response?.data?.error ||
  err?.response?.data?.message ||
  fallback

const normalizeInvoice = (payload) => {
  if (!payload) return null
  if (payload.invoice) {
    return {
      ...payload.invoice,
      items: Array.isArray(payload.items) ? payload.items : []
    }
  }
  return {
    ...payload,
    items: Array.isArray(payload.items) ? payload.items : []
  }
}

export const useInvoiceStore = defineStore('invoice', () => {
  // State
  const invoices = ref([])
  const currentInvoice = ref(null)
  const stats = ref({
    total_paid: 0,
    total_unpaid: 0,
    total_overdue: 0,
    count_paid: 0,
    count_unpaid: 0,
    count_overdue: 0,
    count_draft: 0
  })
  const pagination = ref({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })
  const loading = ref(false)
  const error = ref(null)

  // Computed
  const draftInvoices = computed(() => 
    invoices.value.filter(inv => inv.status === 'draft')
  )

  const sentInvoices = computed(() => 
    invoices.value.filter(inv => inv.status === 'sent')
  )

  const paidInvoices = computed(() => 
    invoices.value.filter(inv => inv.status === 'paid')
  )

  const overdueInvoices = computed(() => {
    const now = new Date()
    return invoices.value.filter(inv => 
      inv.status === 'sent' && 
      inv.due_at && 
      new Date(inv.due_at) < now
    )
  })

  // Actions

  /**
   * Fetch all invoices with pagination and optional status filter
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @param {string} status - Optional status filter
   */
  async function fetchInvoices(page = 1, limit = 10, status = '') {
    loading.value = true
    error.value = null
    
    try {
      const params = { page, limit }
      if (status) params.status = status

      const response = await api.get('/invoices', { params })
      const payload = unwrap(response)

      invoices.value = payload?.invoices || []
      pagination.value = payload?.pagination || {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0
      }

      return payload
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to fetch invoices')
      console.error('Error fetching invoices:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Fetch a single invoice by ID
   * @param {string} id - Invoice UUID
   */
  async function fetchInvoice(id) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.get(`/invoices/${id}`)
      const payload = unwrap(response)
      const normalized = normalizeInvoice(payload)
      currentInvoice.value = normalized
      return normalized
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to fetch invoice')
      console.error('Error fetching invoice:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Fetch invoices for a specific user
   * @param {string} userId - User UUID
   */
  async function fetchUserInvoices(userId) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.get(`/invoices/user/${userId}`)
      const payload = unwrap(response)
      invoices.value = payload?.invoices || []
      return payload
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to fetch user invoices')
      console.error('Error fetching user invoices:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Create a new invoice
   * @param {object} invoiceData - Invoice data with items
   */
  async function createInvoice(invoiceData) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.post('/invoices', invoiceData)
      const normalized = normalizeInvoice(unwrap(response))

      // Add to local state
      if (normalized) {
        invoices.value.unshift(normalized)
        currentInvoice.value = normalized
      }

      return normalized
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to create invoice')
      console.error('Error creating invoice:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Update an existing invoice
   * @param {string} id - Invoice UUID
   * @param {object} updates - Updated invoice data
   */
  async function updateInvoice(id, updates) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.put(`/invoices/${id}`, updates)
      const payload = unwrap(response)
      const updated = normalizeInvoice(payload)
      const merged = {
        ...(currentInvoice.value || {}),
        ...(updated || payload || {})
      }

      // Update in local state
      const index = invoices.value.findIndex(inv => inv.id === id)
      if (index !== -1) {
        invoices.value[index] = merged
      }

      if (currentInvoice.value?.id === id) {
        currentInvoice.value = merged
      }

      return merged
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to update invoice')
      console.error('Error updating invoice:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Delete an invoice
   * @param {string} id - Invoice UUID
   */
  async function deleteInvoice(id) {
    loading.value = true
    error.value = null
    
    try {
      await api.delete(`/invoices/${id}`)
      
      // Remove from local state
      invoices.value = invoices.value.filter(inv => inv.id !== id)
      
      if (currentInvoice.value?.id === id) {
        currentInvoice.value = null
      }

      return true
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to delete invoice')
      console.error('Error deleting invoice:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Mark an invoice as paid
   * @param {string} id - Invoice UUID
   */
  async function markAsPaid(id) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.post(`/invoices/${id}/pay`)
      const payload = unwrap(response)
      const paidInvoice = normalizeInvoice(payload) || payload
      const merged = {
        ...(currentInvoice.value || {}),
        ...(paidInvoice || {})
      }

      // Update in local state
      const index = invoices.value.findIndex(inv => inv.id === id)
      if (index !== -1) {
        invoices.value[index] = merged
      }

      if (currentInvoice.value?.id === id) {
        currentInvoice.value = merged
      }

      return merged
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to mark invoice as paid')
      console.error('Error marking invoice as paid:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Create invoice from quote
   * @param {object} quoteData - Quote conversion data
   */
  async function createFromQuote(quoteData) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.post('/invoices/from-quote', quoteData)
      const normalized = normalizeInvoice(unwrap(response))

      // Add to local state
      if (normalized) {
        invoices.value.unshift(normalized)
        currentInvoice.value = normalized
      }

      return normalized
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to create invoice from quote')
      console.error('Error creating invoice from quote:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Fetch invoice statistics
   */
  async function fetchStats() {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.get('/invoices/stats')
      const payload = unwrap(response)
      stats.value = payload
      return payload
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to fetch stats')
      console.error('Error fetching stats:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Download invoice as PDF
   * @param {string} id - Invoice UUID
   * @param {string} invoiceNumber - Optional invoice number for filename
   */
  async function downloadInvoicePdf(id, invoiceNumber = 'invoice') {
    loading.value = true
    error.value = null

    try {
      const response = await api.get(`/invoices/${id}/pdf`, {
        responseType: 'blob'
      })

      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${invoiceNumber}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      return true
    } catch (err) {
      error.value = getErrorMessage(err, 'Failed to download invoice PDF')
      console.error('Error downloading invoice PDF:', err)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Clear current invoice
   */
  function clearCurrentInvoice() {
    currentInvoice.value = null
  }

  /**
   * Clear error
   */
  function clearError() {
    error.value = null
  }

  /**
   * Reset store to initial state
   */
  function $reset() {
    invoices.value = []
    currentInvoice.value = null
    stats.value = {
      total_paid: 0,
      total_unpaid: 0,
      total_overdue: 0,
      count_paid: 0,
      count_unpaid: 0,
      count_overdue: 0,
      count_draft: 0
    }
    pagination.value = {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0
    }
    loading.value = false
    error.value = null
  }

  return {
    // State
    invoices,
    currentInvoice,
    stats,
    pagination,
    loading,
    error,

    // Computed
    draftInvoices,
    sentInvoices,
    paidInvoices,
    overdueInvoices,

    // Actions
    fetchInvoices,
    fetchInvoice,
    fetchUserInvoices,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    markAsPaid,
    createFromQuote,
    fetchStats,
    downloadInvoicePdf,
    clearCurrentInvoice,
    clearError,
    $reset
  }
})
