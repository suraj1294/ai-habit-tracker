import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api/axios'
import type { AuthResponse, ProfileResponse, User } from '../types/auth'

const authStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const initialized = ref(false)

  const setUser = (u: User | null) => {
    user.value = u
  }

  const initialize = async () => {
    if (initialized.value) return

    try {
      const res = await api.get<ProfileResponse>('/auth/me')
      setUser(res.data.user)
    } catch {
      setUser(null)
    } finally {
      initialized.value = true
    }
  }

  const login = async (email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/login', { email, password })
    setUser(res.data.user)
    initialized.value = true
    return res.data.user
  }

  const register = async (name: string, email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/register', { name, email, password })
    setUser(res.data.user)
    initialized.value = true
    return res.data.user
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setUser(null)
      initialized.value = true
    }
  }

  const updateUser = (u: User) => {
    setUser(u)
  }

  const isAuthenticated = computed(() => user.value !== null)

  return {
    user,
    initialized,
    setUser,
    initialize,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated,
  }
})

export default authStore
