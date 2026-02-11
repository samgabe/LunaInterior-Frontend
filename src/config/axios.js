import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080',
  
  timeout: 10000, // 10 seconds
  
  // Default headers sent with every request
  headers: {
    'Content-Type': 'application/json',
  },
})
api.interceptors.request.use(
  (config) => {

    const token = localStorage.getItem('auth_token')
    
    // If token exists, add it to the Authorization header
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Return the modified config
    return config
  },
  (error) => {
    // If something goes wrong before sending the request
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
 
    // Check if the error is a 401 (Unauthorized)
    if (error.response?.status === 401) {

      localStorage.removeItem('auth_token')

      window.location.href = '/'
    }
    
    return Promise.reject(error)
  }
)

// Export the configured axios instance
export default api
