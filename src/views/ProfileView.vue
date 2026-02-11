<script setup>
import { ref, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { storeToRefs } from 'pinia'
import { User, Mail, Phone, MapPin, Briefcase, Calendar, Edit2, Save, X } from 'lucide-vue-next'
import api from '@/config/axios'

const authStore = useAuthStore()
const { user, loading } = storeToRefs(authStore)

const isEditing = ref(false)
const isSaving = ref(false)
const message = ref({ type: '', text: '' })

// Form data for editing
const editForm = ref({
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  address: '',
  bio: ''
})

// Password change form
const passwordForm = ref({
  current_password: '',
  new_password: '',
  confirm_password: ''
})
const isChangingPassword = ref(false)

const fullName = computed(() => {
  if (!user.value?.user) return 'User'
  return `${user.value.user.first_name} ${user.value.user.last_name}`
})

const initials = computed(() => {
  if (!user.value?.user) return 'U'
  return `${user.value.user.first_name?.[0] || ''}${user.value.user.last_name?.[0] || ''}`.toUpperCase()
})

function startEdit() {
  // Populate form with current user data
  editForm.value = {
    first_name: user.value.user.first_name || '',
    last_name: user.value.user.last_name || '',
    email: user.value.user.email || '',
    phone: user.value.user.phone || '',
    address: user.value.user.address || '',
    bio: user.value.user.bio || ''
  }
  isEditing.value = true
  message.value = { type: '', text: '' }
}

function cancelEdit() {
  isEditing.value = false
  message.value = { type: '', text: '' }
}

async function saveProfile() {
  isSaving.value = true
  message.value = { type: '', text: '' }
  
  try {
    const response = await api.put('/users/me', editForm.value)
    
    // Update user in store
    user.value.user = { ...user.value.user, ...response.data }
    
    isEditing.value = false
    message.value = { type: 'success', text: 'Profile updated successfully!' }
    
    setTimeout(() => {
      message.value = { type: '', text: '' }
    }, 3000)
  } catch (error) {
    message.value = { 
      type: 'error', 
      text: error.response?.data?.error || 'Failed to update profile' 
    }
  } finally {
    isSaving.value = false
  }
}

async function changePassword() {
  if (passwordForm.value.new_password !== passwordForm.value.confirm_password) {
    message.value = { type: 'error', text: 'Passwords do not match' }
    return
  }
  
  if (passwordForm.value.new_password.length < 6) {
    message.value = { type: 'error', text: 'Password must be at least 6 characters' }
    return
  }
  
  isSaving.value = true
  message.value = { type: '', text: '' }
  
  try {
    await api.put('/users/me/password', {
      current_password: passwordForm.value.current_password,
      new_password: passwordForm.value.new_password
    })
    
    // Reset form
    passwordForm.value = {
      current_password: '',
      new_password: '',
      confirm_password: ''
    }
    isChangingPassword.value = false
    
    message.value = { type: 'success', text: 'Password changed successfully!' }
    
    setTimeout(() => {
      message.value = { type: '', text: '' }
    }, 3000)
  } catch (error) {
    message.value = { 
      type: 'error', 
      text: error.response?.data?.error || 'Failed to change password' 
    }
  } finally {
    isSaving.value = false
  }
}

function getRoleBadgeColor(role) {
  const colors = {
    admin: 'bg-purple-100 text-purple-800',
    designer: 'bg-blue-100 text-blue-800',
    client: 'bg-green-100 text-green-800'
  }
  return colors[role] || 'bg-gray-100 text-gray-800'
}
</script>

<template>
  <div class="p-6 max-w-4xl mx-auto">
    <div class="mb-6">
      <h1 class="text-2xl font-semibold">Profile</h1>
      <p class="text-gray-600">Manage your account information</p>
    </div>

    <!-- Success/Error Messages -->
    <div v-if="message.text" 
         :class="[
           'mb-6 p-4 rounded-lg',
           message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
         ]">
      {{ message.text }}
    </div>

    <!-- Profile Card -->
    <div class="bg-white rounded-lg shadow-lg overflow-hidden">
      <!-- Header with Avatar -->
      <div class="bg-linear-to-r from-blue-500 to-blue-600 h-32"></div>
      <div class="px-8 pb-8">
        <div class="flex items-end -mt-16 mb-6">
          <div class="bg-white p-2 rounded-full">
            <div class="w-32 h-32 bg-blue-600 rounded-full flex items-center justify-center text-white text-4xl font-bold">
              {{ initials }}
            </div>
          </div>
          <div class="ml-6 mb-4">
            <h2 class="text-2xl font-bold text-gray-900">{{ fullName }}</h2>
            <div class="flex items-center gap-2 mt-1">
              <span :class="['px-3 py-1 text-sm font-semibold rounded-full', getRoleBadgeColor(user?.user?.role)]">
                {{ user?.user?.role || 'User' }}
              </span>
            </div>
          </div>
          <div class="ml-auto mb-4">
            <button
              v-if="!isEditing"
              @click="startEdit"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Edit2 class="w-4 h-4" />
              Edit Profile
            </button>
            <div v-else class="flex gap-2">
              <button
                @click="saveProfile"
                :disabled="isSaving"
                class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 disabled:opacity-50"
              >
                <Save class="w-4 h-4" />
                {{ isSaving ? 'Saving...' : 'Save' }}
              </button>
              <button
                @click="cancelEdit"
                :disabled="isSaving"
                class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 flex items-center gap-2 disabled:opacity-50"
              >
                <X class="w-4 h-4" />
                Cancel
              </button>
            </div>
          </div>
        </div>

        <!-- Profile Information -->
        <div v-if="!isEditing" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="flex items-start gap-3">
              <User class="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p class="text-sm text-gray-600">Full Name</p>
                <p class="text-gray-900 font-medium">{{ fullName }}</p>
              </div>
            </div>

            <div class="flex items-start gap-3">
              <Mail class="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p class="text-sm text-gray-600">Email</p>
                <p class="text-gray-900 font-medium">{{ user?.user?.email || 'Not provided' }}</p>
              </div>
            </div>

            <div class="flex items-start gap-3">
              <Phone class="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p class="text-sm text-gray-600">Phone</p>
                <p class="text-gray-900 font-medium">{{ user?.user?.phone || 'Not provided' }}</p>
              </div>
            </div>

            <div class="flex items-start gap-3">
              <MapPin class="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p class="text-sm text-gray-600">Address</p>
                <p class="text-gray-900 font-medium">{{ user?.user?.address || 'Not provided' }}</p>
              </div>
            </div>

            <div class="flex items-start gap-3">
              <Briefcase class="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p class="text-sm text-gray-600">Role</p>
                <p class="text-gray-900 font-medium capitalize">{{ user?.user?.role || 'User' }}</p>
              </div>
            </div>

            <div class="flex items-start gap-3">
              <Calendar class="w-5 h-5 text-gray-400 mt-1" />
              <div>
                <p class="text-sm text-gray-600">Member Since</p>
                <p class="text-gray-900 font-medium">
                  {{ user?.user?.created_at ? new Date(user.user.created_at).toLocaleDateString() : 'N/A' }}
                </p>
              </div>
            </div>
          </div>

          <div v-if="user?.user?.bio" class="pt-6 border-t">
            <p class="text-sm text-gray-600 mb-2">Bio</p>
            <p class="text-gray-900">{{ user.user.bio }}</p>
          </div>
        </div>

        <!-- Edit Form -->
        <div v-else class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">First Name</label>
              <input
                v-model="editForm.first_name"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter first name"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
              <input
                v-model="editForm.last_name"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter last name"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                v-model="editForm.email"
                type="email"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter email"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input
                v-model="editForm.phone"
                type="tel"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter phone number"
              />
            </div>

            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                v-model="editForm.address"
                type="text"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter address"
              />
            </div>

            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea
                v-model="editForm.bio"
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Tell us about yourself"
              ></textarea>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Password Change Section -->
    <div class="bg-white rounded-lg shadow-lg p-8 mt-6">
      <div class="flex justify-between items-center mb-6">
        <div>
          <h3 class="text-lg font-semibold">Password</h3>
          <p class="text-sm text-gray-600">Update your password to keep your account secure</p>
        </div>
        <button
          v-if="!isChangingPassword"
          @click="isChangingPassword = true"
          class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
        >
          Change Password
        </button>
      </div>

      <div v-if="isChangingPassword" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
          <input
            v-model="passwordForm.current_password"
            type="password"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter current password"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">New Password</label>
          <input
            v-model="passwordForm.new_password"
            type="password"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter new password"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
          <input
            v-model="passwordForm.confirm_password"
            type="password"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Confirm new password"
          />
        </div>

        <div class="flex gap-2 pt-2">
          <button
            @click="changePassword"
            :disabled="isSaving"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {{ isSaving ? 'Updating...' : 'Update Password' }}
          </button>
          <button
            @click="isChangingPassword = false; passwordForm = { current_password: '', new_password: '', confirm_password: '' }"
            :disabled="isSaving"
            class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>

    <!-- Account Actions -->
    <div class="bg-white rounded-lg shadow-lg p-8 mt-6">
      <h3 class="text-lg font-semibold mb-4">Account Actions</h3>
      <div class="space-y-3">
        <button
          @click="authStore.logout(); $router.push('/login')"
          class="w-full md:w-auto px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    </div>
  </div>
</template>
