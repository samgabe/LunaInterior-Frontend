import { defineStore } from 'pinia'
import api from '@/config/axios'
import { useAuthStore } from './auth'

export const usePaymentStore = defineStore('payment', {
  state: () => ({
    payments: [],
    currentPayment: null,
    loading: false,
    error: null,
    pagination: {
      total: 0,
      page: 1,
      limit: 20
    },
    stats: null
  }),

  getters: {
    getCurrentUserId: () => {
      const authStore = useAuthStore()
      return authStore.user?.user?.id || authStore.user?.id
    },

    paidPayments: (state) => {
      return state.payments.filter(p => p.status === 'paid')
    },

    pendingPayments: (state) => {
      return state.payments.filter(p => p.status === 'pending')
    },

    failedPayments: (state) => {
      return state.payments.filter(p => p.status === 'failed')
    },

    totalPaid: (state) => {
      return state.payments
        .filter(p => p.status === 'paid')
        .reduce((sum, p) => sum + p.amount, 0)
    }
  },

  actions: {
    // Fetch all payments with pagination
    async fetchPayments(page = 1, limit = 20) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/payments', {
          params: { page, limit }
        })

        this.payments = response.data.payments || []
        this.pagination = {
          total: response.data.total || 0,
          page: response.data.page || page,
          limit: response.data.limit || limit
        }

        return this.payments
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to fetch payments'
        console.error('Fetch payments error:', err)
        return []
      } finally {
        this.loading = false
      }
    },

    // Fetch single payment
    async fetchPayment(paymentId) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get(`/payments/${paymentId}`)
        this.currentPayment = response.data
        return this.currentPayment
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to fetch payment'
        console.error('Fetch payment error:', err)
        return null
      } finally {
        this.loading = false
      }
    },

    // Fetch payments by invoice
    async fetchPaymentsByInvoice(invoiceId) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get(`/payments/invoice/${invoiceId}`)
        this.payments = response.data.payments || []
        return this.payments
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to fetch payments'
        console.error('Fetch payments error:', err)
        return []
      } finally {
        this.loading = false
      }
    },

    // Fetch payments by user
    async fetchPaymentsByUser(userId) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get(`/payments/user/${userId}`)
        this.payments = response.data.payments || []
        return this.payments
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to fetch payments'
        console.error('Fetch payments error:', err)
        return []
      } finally {
        this.loading = false
      }
    },

    // Create Stripe payment intent
    async createStripePaymentIntent(amount, currency = 'usd', invoiceId = null) {
      this.loading = true
      this.error = null

      try {
        const response = await api.post('/payments/stripe/intent', {
          amount,
          currency,
          invoice_id: invoiceId
        })

        return {
          clientSecret: response.data.client_secret,
          paymentId: response.data.payment_id,
          amount: response.data.amount,
          currency: response.data.currency
        }
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to create payment intent'
        console.error('Create payment intent error:', err)
        throw err
      } finally {
        this.loading = false
      }
    },

    // Confirm Stripe payment
    async confirmStripePayment(paymentIntentId) {
      this.loading = true
      this.error = null

      try {
        const response = await api.post('/payments/stripe/confirm', {
          payment_intent_id: paymentIntentId
        })

        return response.data
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to confirm payment'
        console.error('Confirm payment error:', err)
        throw err
      } finally {
        this.loading = false
      }
    },

    // Create PayPal order
    async createPayPalOrder(amount, currency = 'USD', invoiceId = null) {
      this.loading = true
      this.error = null

      try {
        const response = await api.post('/payments/paypal/order', {
          amount,
          currency,
          invoice_id: invoiceId
        })

        return {
          orderId: response.data.order_id,
          paymentId: response.data.payment_id,
          amount: response.data.amount,
          currency: response.data.currency
        }
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to create PayPal order'
        console.error('Create PayPal order error:', err)
        throw err
      } finally {
        this.loading = false
      }
    },

    // Capture PayPal payment
    async capturePayPalPayment(orderId, paymentId) {
      this.loading = true
      this.error = null

      try {
        const response = await api.post('/payments/paypal/capture', {
          order_id: orderId,
          payment_id: paymentId
        })

        return response.data
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to capture PayPal payment'
        console.error('Capture PayPal payment error:', err)
        throw err
      } finally {
        this.loading = false
      }
    },

    // Refund payment
    async refundPayment(paymentId, amount, reason = '') {
      this.loading = true
      this.error = null

      try {
        const response = await api.post(`/payments/${paymentId}/refund`, {
          amount,
          reason
        })

        // Update local payment status
        const payment = this.payments.find(p => p.id === paymentId)
        if (payment) {
          payment.status = 'refunded'
          payment.refunded = true
          payment.refund_amount = amount
        }

        return response.data
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to refund payment'
        console.error('Refund payment error:', err)
        throw err
      } finally {
        this.loading = false
      }
    },

    // Fetch payment statistics
    async fetchPaymentStats() {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/payments/stats')
        this.stats = response.data
        return this.stats
      } catch (err) {
        this.error = err.response?.data?.error || 'Failed to fetch stats'
        console.error('Fetch stats error:', err)
        return null
      } finally {
        this.loading = false
      }
    },

    clearError() {
      this.error = null
    },

    resetStore() {
      this.payments = []
      this.currentPayment = null
      this.loading = false
      this.error = null
      this.pagination = {
        total: 0,
        page: 1,
        limit: 20
      }
      this.stats = null
    }
  }
})