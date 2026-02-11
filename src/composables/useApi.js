import { ref } from 'vue'
import { useToast } from './useToast'

export function useApi(apiCall) {
  const data = ref(null)
  const loading = ref(false)
  const error = ref(null)
  const toast = useToast()

  const execute = async (...args) => {
    loading.value = true
    error.value = null
    
    try {
      const result = await apiCall(...args)
      data.value = result
      return result
    } catch (err) {
      error.value = err.response?.data?.message || err.message
      toast.error(error.value)
      throw err
    } finally {
      loading.value = false
    }
  }

  const reset = () => {
    data.value = null
    error.value = null
    loading.value = false
  }

  return {
    data,
    loading,
    error,
    execute,
    reset,
  }
}
