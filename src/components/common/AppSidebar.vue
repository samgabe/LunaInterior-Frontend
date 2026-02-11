<template>
  <aside>
    <div
      class="fixed inset-0 z-40 bg-black/40 lg:hidden"
      v-show="isOpen"
      @click="$emit('close')"
    />

    <div
      class="fixed inset-y-0 left-0 z-50 w-72 bg-stone-950 text-stone-100 border-r border-stone-800 transform transition-transform duration-300 lg:translate-x-0 lg:z-30"
      :class="isOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="h-16 px-5 flex items-center justify-between border-b border-stone-800">
        <router-link to="/dashboard" class="flex items-center gap-3" @click="$emit('close')">
          <div class="h-9 w-9 rounded-lg bg-amber-400/20 border border-amber-400/40 flex items-center justify-center">
            <HomeModernIcon class="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <p class="text-sm text-stone-400">Workspace</p>
            <p class="font-semibold text-stone-100">Luna Interiors</p>
          </div>
        </router-link>
        <button class="lg:hidden text-stone-400 hover:text-stone-100" @click="$emit('close')">
          <XMarkIcon class="w-5 h-5" />
        </button>
      </div>

      <nav class="h-[calc(100vh-4rem)] overflow-y-auto px-3 py-4 space-y-1">
        <p class="px-3 text-[11px] uppercase tracking-wider text-stone-500 mb-2">Operations</p>
        <NavItem to="/dashboard" label="Dashboard" :icon="Squares2X2Icon" @click="$emit('close')" />
        <NavItem to="/projectView" label="Projects" :icon="FolderIcon" @click="$emit('close')" />
        <NavItem v-if="canCreateWork" to="/taskCreateView" label="New Task" :icon="PlusCircleIcon" @click="$emit('close')" />
        <NavItem to="/taskView" label="Tasks" :icon="ClipboardDocumentListIcon" @click="$emit('close')" />
        <NavItem to="/notificationView" label="Notifications" :icon="BellIcon" @click="$emit('close')" />
        <NavItem to="/messageView" label="Messages" :icon="ChatBubbleLeftRightIcon" @click="$emit('close')" />

        <p class="px-3 pt-4 text-[11px] uppercase tracking-wider text-stone-500 mb-2">Financial</p>
        <NavItem v-if="canCreateFinancials" to="/quotes/create" label="New Quote" :icon="PlusCircleIcon" @click="$emit('close')" />
        <NavItem to="/quotesView" label="Quotes" :icon="DocumentTextIcon" @click="$emit('close')" />
        <NavItem v-if="canCreateFinancials" to="/invoices/create" label="New Invoice" :icon="PlusCircleIcon" @click="$emit('close')" />
        <NavItem to="/invoices" label="Invoices" :icon="ReceiptPercentIcon" @click="$emit('close')" />
        <NavItem to="/payments" label="Payments" :icon="CreditCardIcon" @click="$emit('close')" />

        <p class="px-3 pt-4 text-[11px] uppercase tracking-wider text-stone-500 mb-2">Studio Site</p>
        <NavItem to="/home" label="Home" :icon="HomeIcon" @click="$emit('close')" />
        <NavItem to="/about" label="About" :icon="InformationCircleIcon" @click="$emit('close')" />
        <NavItem to="/services" label="Services" :icon="SparklesIcon" @click="$emit('close')" />
        <NavItem to="/portfolio" label="Portfolio" :icon="PhotoIcon" @click="$emit('close')" />
        <NavItem to="/contact" label="Contact" :icon="EnvelopeIcon" @click="$emit('close')" />

        <p class="px-3 pt-4 text-[11px] uppercase tracking-wider text-stone-500 mb-2">Account</p>
        <NavItem to="/profile" label="Profile" :icon="UserCircleIcon" @click="$emit('close')" />
        <NavItem v-if="isAdmin" to="/admin/users" label="Users" :icon="UsersIcon" @click="$emit('close')" />
      </nav>
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import NavItem from './NavItem.vue'
import {
  BellIcon,
  ChatBubbleLeftRightIcon,
  ClipboardDocumentListIcon,
  CreditCardIcon,
  DocumentTextIcon,
  EnvelopeIcon,
  FolderIcon,
  HomeIcon,
  HomeModernIcon,
  InformationCircleIcon,
  PhotoIcon,
  ReceiptPercentIcon,
  SparklesIcon,
  Squares2X2Icon,
  UserCircleIcon,
  UsersIcon,
  XMarkIcon,
  PlusCircleIcon,
} from '@heroicons/vue/24/outline'

const authStore = useAuthStore()
const isAdmin = computed(() => authStore.currentUser?.role === 'admin')
const canCreateWork = computed(() => authStore.isAdmin || authStore.isDesigner)
const canCreateFinancials = computed(() => authStore.isAdmin || authStore.isDesigner)

defineProps({
  isOpen: { type: Boolean, default: false },
})
defineEmits(['close'])
</script>
