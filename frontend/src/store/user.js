import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi, register as registerApi, getProfile, updateProfile } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const user = ref(null)

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  async function login(credentials) {
    const res = await loginApi(credentials)
    token.value = res.data.token
    user.value = res.data.user
    return res
  }

  async function register(data) {
    const res = await registerApi(data)
    token.value = res.data.token
    user.value = res.data.user
    return res
  }

  async function fetchProfile() {
    const res = await getProfile()
    user.value = res.data
    return res
  }

  async function updateUserProfile(data) {
    const res = await updateProfile(data)
    user.value = res.data
    return res
  }

  function logout() {
    token.value = ''
    user.value = null
  }

  return {
    token,
    user,
    isLoggedIn,
    isAdmin,
    login,
    register,
    fetchProfile,
    updateUserProfile,
    logout
  }
}, {
  persist: {
    key: 'blog-user',
    storage: localStorage,
    paths: ['token', 'user']
  }
})
