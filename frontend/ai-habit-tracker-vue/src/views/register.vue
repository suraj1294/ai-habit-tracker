<script setup lang="ts">
import { Moon, Sun, Sparkles } from '@lucide/vue'
import { useThemeStore } from '../stores/theme-store'
import useAuthStore from '../stores/auth-store'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const err = ref('')
const loading = ref(false)

const name = ref('')
const email = ref('')
const password = ref('')

const store = useThemeStore()
const authStore = useAuthStore()

const submit = async (e: Event) => {
  err.value = ''
  if (password.value.length < 6) {
    err.value = 'Password must be at least 6 characters'
    return
  }
  loading.value = true
  try {
    await authStore.register(name.value, email.value, password.value)
    router.replace({ name: 'dashboard' })
  } catch (e: any) {
    err.value = e.response?.data?.message || 'Registration failed'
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
        <h1 class="text-2xl font-semibold">Create your account</h1>
        <p class="text-sm text-muted mt-1">Free forever. Takes 30 seconds.</p>
        <form @submit.prevent="submit" class="mt-6 space-y-4">
          <div>
            <label class="label">Name</label>
            <input
              class="input"
              v-model="name"
              placeholder="Your name"
              required
              autofocus
            />
          </div>
          <div>
            <label class="label">Email</label>
            <input
              class="input"
              type="email"
              v-model="email"
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label class="label">Password</label>
            <input
              class="input"
              type="password"
              v-model="password"
              placeholder="At least 6 characters"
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
            {{ loading ? 'Creating account...' : 'Create account' }}
          </button>
        </form>
        <div class="text-center mt-5 text-sm text-soft">
          Already have an account?
          <RouterLink to="/login" class="text-brand-600 dark:text-brand-300 font-medium">
            Log in
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
