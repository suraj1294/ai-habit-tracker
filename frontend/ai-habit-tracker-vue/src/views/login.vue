<script setup lang="ts">
import { Moon, Sun, Sparkles } from '@lucide/vue'
import { useThemeStore } from '../stores/theme-store'
import useAuthStore from '../stores/auth-store'
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const err = ref('')
const loading = ref(false)

const email = ref('')
const password = ref('')

const store = useThemeStore()
const authStore = useAuthStore()

const submit = async (e: Event) => {
  err.value = ''
  loading.value = true
  try {
    await authStore.login(email.value, password.value)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    router.replace(redirect.startsWith('/') ? redirect : { name: 'dashboard' })
  } catch (e: any) {
    err.value = e.response?.data?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <button
      @click="store.toggle()"
      class="fixed top-4 right-4 p-2.5 rounded-xl glass"
      aria-label="Toggle theme"
    >
      <Sun v-if="store.theme === 'dark'" class="w-6 h-6" />
      <Moon v-else class="w-6 h-6" />
    </button>
    <div class="w-full max-w-md">
      <RouterLink to="/" class="flex items-center justify-center gap-2 mb-6">
        <div
          class="w-9 h-9 rounded-xl bg-linear-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center shadow-lg shadow-brand-500/30"
        >
          <Sparkles class="w-5 h-5" />
        </div>
        <span class="font-semibold text-lg">AI Habit Tracker</span>
      </RouterLink>

      <div class="card p-7">
        <h1 class="text-2xl font-semibold">Welcome back</h1>
        <p class="text-sm text-muted mt-1">Log in to continue your streaks.</p>
        <form @submit.prevent="submit" class="mt-6 space-y-4">
          <div>
            <label class="label">Email</label>
            <input
              class="input"
              type="email"
              v-model="email"
              placeholder="you@example.com"
              required
              autoFocus
            />
          </div>
          <div>
            <label class="label">Password</label>
            <input
              class="input"
              type="password"
              v-model="password"
              placeholder="••••••••"
              required
            />
          </div>
          <div
            v-if="err"
            class="text-sm text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2"
          >
            {{ err }}
          </div>
          <button type="submit" class="btn-primary w-full py-3" :disabled="loading">
            {{ loading ? 'Signing in...' : 'Sign in' }}
          </button>
          <button
            type="button"
            class="btn-seconday w-full py-3"
            @click="
              () => {
                email = 'alex@ai-tracker.com'
                password = 'password123'
              }
            "
          >
            Use demo
          </button>
        </form>
        <div class="text-center mt-5 text-sm text-soft">
          Don't have an account?
          <RouterLink to="/register" class="text-brand-600 dark:text-brand-300 font-medium">
            Create one
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
