import { createWebHistory, createRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

import DefaultLayout from '@/layouts/DefaultLayout.vue'
import DashboardLayout from '@/layouts/DashboardLayout.vue'

import Home from '@/views/Home.vue'
import About from '@/views/About.vue'
import Services from '@/views/Services.vue'
import Portfolio from '@/views/Portfolio.vue'
import Contact from '@/views/Contact.vue'

import Login from '@/views/auth/LoginView.vue'
import RegisterView from '@/views/auth/RegisterView.vue'
import DashboardView from '@/views/DashboardView.vue'
import ProfileView from '@/views/ProfileView.vue'
import ProjectCreateView from '@/views/projects/ProjectCreateView.vue'
import ProjectDetailView from '@/views/projects/ProjectDetailView.vue'
import ProjectView from '@/views/projects/ProjectsView.vue'
import TaskCreateView from '@/views/tasks/TaskCreateView.vue'
import TaskView from '@/views/tasks/TaskView.vue'
import TaskDetailView from '@/views/tasks/TaskDetailView.vue'
import MessageView from '@/views/messages/MessageView.vue'
import NotificationView from '@/views/NotificationView.vue'
import QuotesView from '@/views/financials/QuotesView.vue'
import CreateQuoteView from '@/views/financials/CreateQuoteView.vue'
import QuoteDetailView from '@/views/financials/QuoteDetailView.vue'
import EditQuoteView from '@/views/financials/EditQuoteView.vue'
import PaymentListView from '@/views/financials/PaymentListView.vue'
import PaymentSelectionView from '@/views/financials/PaymentSelectionView.vue'
import PaymentDetailView from '@/views/financials/PaymentDetailView.vue'
import StripeCheckout from '@/components/financial/StripeCheckout.vue'
import PayPalCheckout from '@/components/financial/PayPalCheckout.vue'
import PaymentSuccessView from '@/views/financials/PaymentSuccessView.vue'
import PaymentFailureView from '@/views/financials/PaymentFailureView.vue'
import InvoiceList from '@/views/financials/InvoiceList.vue'
import InvoiceDetail from '@/views/financials/InvoiceDetail.vue'
import InvoiceForm from '@/views/financials/InvoiceForm.vue'
import UserManagementView from '@/views/admin/UserManagementView.vue'

const routes = [
  {
    path: '/',
    component: DefaultLayout,
    children: [
      { path: '', redirect: '/home' },
      { path: 'home', name: 'Home', component: Home },
      { path: 'about', name: 'About', component: About },
      { path: 'services', name: 'Services', component: Services },
      { path: 'portfolio', name: 'Portfolio', component: Portfolio },
      { path: 'contact', name: 'Contact', component: Contact },
      { path: 'login', name: 'Login', component: Login, meta: { guestOnly: true } },
      { path: 'register', name: 'Register', component: RegisterView, meta: { guestOnly: true } },
    ],
  },
  {
    path: '/',
    component: DashboardLayout,
    meta: { requiresAuth: true },
    children: [
      { path: 'dashboard', name: 'DashboardView', component: DashboardView },
      { path: 'projectCreate', name: 'ProjectCreateView', component: ProjectCreateView },
      { path: 'projectDetail/:id', name: 'ProjectDetailView', component: ProjectDetailView },
      { path: 'projectView', name: 'ProjectView', component: ProjectView },
      { path: 'taskCreateView', name: 'TaskCreateView', component: TaskCreateView, meta: { roles: ['admin', 'designer'] } },
      { path: 'taskDetailView/:id', name: 'TaskDetailView', component: TaskDetailView },
      { path: 'taskView', name: 'TaskView', component: TaskView },
      { path: 'messageView', name: 'MessageView', component: MessageView },
      { path: 'notificationView', name: 'NotificationView', component: NotificationView },
      { path: 'quotes/create', name: 'quotes-create', component: CreateQuoteView, meta: { roles: ['admin', 'designer'] } },
      { path: 'quotes/:id/edit', name: 'quote-edit', component: EditQuoteView, props: true, meta: { roles: ['admin', 'designer'] } },
      { path: 'quotes/:id', name: 'quote-detail', component: QuoteDetailView, props: true },
      { path: 'quotesView', name: 'QuotesView', component: QuotesView },
      { path: 'payments', name: 'payments', component: PaymentListView },
      { path: 'payments/new', name: 'payment-selection', component: PaymentSelectionView },
      { path: 'payments/:id', name: 'payment-detail', component: PaymentDetailView },
      {
        path: 'payments/stripe',
        name: 'stripe-checkout',
        component: StripeCheckout,
        props: (route) => ({
          amount: parseFloat(route.query.amount) || 0,
          currency: route.query.currency || 'usd',
          invoiceId: route.query.invoice_id || null,
        }),
      },
      {
        path: 'payments/paypal',
        name: 'paypal-checkout',
        component: PayPalCheckout,
        props: (route) => ({
          amount: parseFloat(route.query.amount) || 0,
          currency: route.query.currency || 'USD',
          invoiceId: route.query.invoice_id || null,
        }),
      },
      { path: 'payments/success', name: 'payment-success', component: PaymentSuccessView },
      { path: 'payments/failure', name: 'payment-failure', component: PaymentFailureView },
      { path: 'invoices', name: 'InvoiceList', component: InvoiceList },
      { path: 'invoices/create', name: 'InvoiceCreate', component: InvoiceForm, meta: { roles: ['admin', 'designer'] } },
      { path: 'invoices/:id', name: 'InvoiceDetail', component: InvoiceDetail },
      { path: 'invoices/:id/edit', name: 'InvoiceEdit', component: InvoiceForm, meta: { roles: ['admin', 'designer'] } },
      { path: 'profile', name: 'Profile', component: ProfileView },
      { path: 'admin/users', name: 'AdminUsers', component: UserManagementView, meta: { roles: ['admin'] } },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  const isAuthed = !!auth.token
  const role = auth.currentUser?.role

  if (to.meta.requiresAuth && !isAuthed) {
    return { name: 'Login' }
  }

  if (to.meta.roles && (!role || !to.meta.roles.includes(role))) {
    return { name: 'DashboardView' }
  }

  if (to.meta.guestOnly && isAuthed) {
    return { name: 'DashboardView' }
  }

  return true
})

export default router
