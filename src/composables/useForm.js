import { ref, reactive } from 'vue'

export function useForm(initialValues = {}) {
  const values = reactive({ ...initialValues })
  const errors = reactive({})
  const touched = reactive({})
  const isSubmitting = ref(false)

  const setFieldValue = (field, value) => {
    values[field] = value
    touched[field] = true
  }

  const setFieldError = (field, error) => {
    errors[field] = error
  }

  const clearFieldError = (field) => {
    delete errors[field]
  }

  const clearErrors = () => {
    Object.keys(errors).forEach(key => delete errors[key])
  }

  const reset = () => {
    Object.keys(values).forEach(key => {
      values[key] = initialValues[key]
      delete errors[key]
      touched[key] = false
    })
  }

  const validate = (rules) => {
    clearErrors()
    let isValid = true

    Object.keys(rules).forEach(field => {
      const rule = rules[field]
      const value = values[field]

      if (rule.required && !value) {
        setFieldError(field, rule.message || `${field} is required`)
        isValid = false
      }

      if (rule.min && value && value.length < rule.min) {
        setFieldError(field, `${field} must be at least ${rule.min} characters`)
        isValid = false
      }

      if (rule.email && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setFieldError(field, 'Invalid email address')
        isValid = false
      }

      if (rule.custom && value && !rule.custom(value)) {
        setFieldError(field, rule.message || 'Invalid value')
        isValid = false
      }
    })

    return isValid
  }

  return {
    values,
    errors,
    touched,
    isSubmitting,
    setFieldValue,
    setFieldError,
    clearFieldError,
    clearErrors,
    reset,
    validate,
  }
}
