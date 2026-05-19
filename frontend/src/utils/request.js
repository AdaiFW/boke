import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000
})

// Request interceptor
request.interceptors.request.use(
  config => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  error => Promise.reject(error)
)

// Response interceptor
request.interceptors.response.use(
  response => {
    // Return data directly for blob/file downloads
    if (response.config.responseType === 'blob') return response

    const res = response.data
    if (res.code !== 200 && res.code !== 201) {
      ElMessage.error(res.message || 'Request failed')
      return Promise.reject(new Error(res.message || 'Request failed'))
    }
    return res
  },
  error => {
    const { response } = error
    if (response) {
      const { status, data } = response

      switch (status) {
        case 401:
          ElMessage.error('Please login first')
          const userStore = useUserStore()
          userStore.logout()
          window.location.href = '/login'
          break
        case 403:
          ElMessage.error(data?.message || 'Permission denied')
          break
        case 404:
          ElMessage.error(data?.message || 'Resource not found')
          break
        case 500:
          ElMessage.error('Server error')
          break
        default:
          ElMessage.error(data?.message || `Error: ${status}`)
      }
    } else {
      ElMessage.error('Network error, please try again')
    }
    return Promise.reject(error)
  }
)

export default request
