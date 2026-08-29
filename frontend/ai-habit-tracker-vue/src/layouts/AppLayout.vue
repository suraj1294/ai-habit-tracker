<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import {
  BarChart3,
  Brain,
  CalendarDays,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Moon,
  Settings,
  Sparkles,
  Sun,
} from '@lucide/vue'
import api from '../api/axios'
import Modal from '../components/Modal.vue'
import useAuthStore from '../stores/auth-store'
import { useThemeStore } from '../stores/theme-store'
import type { ProfileResponse } from '../types/auth'

const router = useRouter()
const authStore = useAuthStore()
const themeStore = useThemeStore()

const settingsOpen = ref(false)
const name = ref('')
const morningMotivation = ref(false)
const saving = ref(false)

const openSettings = () => {
  name.value = authStore.user?.name ?? ''
  morningMotivation.value = authStore.user?.morningMotivation ?? false
  settingsOpen.value = true
}

const saveSettings = async () => {
  saving.value = true
  try {
    const res = await api.put<ProfileResponse>('/auth/profile', {
      name: name.value,
      morningMotivation: morningMotivation.value,
    })
    authStore.updateUser(res.data.user)
    settingsOpen.value = false
  } finally {
    saving.value = false
  }
}

const logout = async () => {
  await authStore.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div class="min-h-screen">
    <aside
      class="hidden md:flex md:flex-col w-64 fixed inset-y-0 left-0 z-30 glass border-r divider"
    >
      <div class="px-6 py-5 border-b divider">
        <div class="flex items-center gap-2">
          <div
            class="w-9 h-9 rounded-xl bg-linear-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center shadow-lg shadow-brand-500/30"
          >
            <Sparkles :size="18" />
          </div>
          <div class="font-semibold text-lg tracking-tight">AI Habit Tracker</div>
        </div>
      </div>

      <nav class="flex-1 px-3 py-4 space-y-1">
        <RouterLink
          to="/dashboard"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition"
          active-class="bg-gradient-to-r from-brand-500/15 to-brand-500/5 text-brand-700 dark:text-brand-300 ring-1 ring-brand-500/20"
          exact-active-class="bg-gradient-to-r from-brand-500/15 to-brand-500/5 text-brand-700 dark:text-brand-300 ring-1 ring-brand-500/20"
        >
          <LayoutDashboard :size="18" />
          Dashboard
        </RouterLink>
        <RouterLink
          to="/habits"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition"
          active-class="bg-gradient-to-r from-brand-500/15 to-brand-500/5 text-brand-700 dark:text-brand-300 ring-1 ring-brand-500/20"
        >
          <ListChecks :size="18" />
          Habits
        </RouterLink>
        <RouterLink
          to="/weekly"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition"
          active-class="bg-gradient-to-r from-brand-500/15 to-brand-500/5 text-brand-700 dark:text-brand-300 ring-1 ring-brand-500/20"
        >
          <CalendarDays :size="18" />
          Weekly
        </RouterLink>
        <RouterLink
          to="/stats"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition"
          active-class="bg-gradient-to-r from-brand-500/15 to-brand-500/5 text-brand-700 dark:text-brand-300 ring-1 ring-brand-500/20"
        >
          <BarChart3 :size="18" />
          Statistics
        </RouterLink>
        <RouterLink
          to="/insights"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition"
          active-class="bg-gradient-to-r from-brand-500/15 to-brand-500/5 text-brand-700 dark:text-brand-300 ring-1 ring-brand-500/20"
        >
          <Brain :size="18" />
          Insights
        </RouterLink>
      </nav>

      <div class="p-3 border-t divider space-y-1">
        <button
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-soft hover:bg-(--surface-hover) transition"
          @click="themeStore.toggle"
        >
          <Sun v-if="themeStore.theme === 'dark'" :size="18" />
          <Moon v-else :size="18" />
          {{ themeStore.theme === 'dark' ? 'Light mode' : 'Dark mode' }}
        </button>

        <button
          class="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-soft hover:bg-(--surface-hover) transition"
          @click="openSettings"
        >
          <Settings :size="18" />
          Settings
        </button>

        <div class="px-2 py-2 flex items-center gap-3">
          <div
            class="w-9 h-9 rounded-full bg-linear-to-br from-brand-500 to-brand-700 text-white font-semibold flex items-center justify-center shadow-md shadow-brand-500/30"
          >
            {{ authStore.user?.avatar || authStore.user?.name?.charAt(0).toUpperCase() || 'U' }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-sm font-medium truncate">{{ authStore.user?.name }}</div>
            <div class="text-xs text-faint truncate">{{ authStore.user?.email }}</div>
          </div>
          <button
            class="p-2 rounded-lg text-soft hover:bg-(--surface-hover)"
            title="Log out"
            @click="logout"
          >
            <LogOut :size="16" />
          </button>
        </div>
      </div>
    </aside>

    <header
      class="md:hidden sticky top-0 z-20 glass border-b divider px-4 py-3 flex items-center justify-between"
    >
      <div class="flex items-center gap-2">
        <div
          class="w-8 h-8 rounded-lg bg-linear-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center shadow-md shadow-brand-500/30"
        >
          <Sparkles :size="16" />
        </div>
        <div class="font-semibold">AI Habit Tracker</div>
      </div>
      <div class="flex items-center gap-2">
        <button
          class="p-2 rounded-lg text-soft hover:bg-(--surface-hover)"
          aria-label="Toggle theme"
          @click="themeStore.toggle"
        >
          <Sun v-if="themeStore.theme === 'dark'" :size="16" />
          <Moon v-else :size="16" />
        </button>
        <div
          class="w-8 h-8 rounded-full bg-linear-to-br from-brand-500 to-brand-700 text-white text-sm font-semibold flex items-center justify-center"
        >
          {{ authStore.user?.avatar || authStore.user?.name?.charAt(0).toUpperCase() || 'U' }}
        </div>
        <button
          class="p-2 rounded-lg text-soft hover:bg-(--surface-hover)"
          aria-label="Log out"
          @click="logout"
        >
          <LogOut :size="16" />
        </button>
      </div>
    </header>

    <main class="md:ml-64 px-4 md:px-8 py-6 md:py-8 pb-24 md:pb-10 max-w-6xl mx-auto">
      <RouterView />
    </main>

    <nav
      class="md:hidden fixed bottom-0 inset-x-0 z-30 glass border-t divider flex justify-around py-2"
    >
      <RouterLink
        to="/dashboard"
        class="flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg text-xs text-faint"
        active-class="text-brand-700 dark:text-brand-300"
        exact-active-class="text-brand-700 dark:text-brand-300"
      >
        <LayoutDashboard :size="18" />
        Home
      </RouterLink>
      <RouterLink
        to="/habits"
        class="flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg text-xs text-faint"
        active-class="text-brand-700 dark:text-brand-300"
      >
        <ListChecks :size="18" />
        Habits
      </RouterLink>
      <RouterLink
        to="/weekly"
        class="flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg text-xs text-faint"
        active-class="text-brand-700 dark:text-brand-300"
      >
        <CalendarDays :size="18" />
        Weekly
      </RouterLink>
      <RouterLink
        to="/stats"
        class="flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg text-xs text-faint"
        active-class="text-brand-700 dark:text-brand-300"
      >
        <BarChart3 :size="18" />
        Stats
      </RouterLink>
    </nav>

    <Modal :open="settingsOpen" title="Settings" @close="settingsOpen = false">
      <div class="space-y-4">
        <div>
          <label class="label" for="display-name">Display name</label>
          <input id="display-name" v-model="name" class="input" />
        </div>

        <label
          class="flex items-start gap-3 p-3 rounded-xl glass cursor-pointer hover:bg-(--surface-hover)"
        >
          <input v-model="morningMotivation" type="checkbox" class="mt-1 accent-brand-600" />
          <div>
            <div class="text-sm font-medium">Morning motivation</div>
            <div class="text-xs text-faint">
              Show a short personalised AI message every morning on the dashboard.
            </div>
          </div>
        </label>

        <div class="flex justify-end gap-2 pt-2">
          <button class="btn-secondary" @click="settingsOpen = false">Cancel</button>
          <button class="btn-primary" :disabled="saving" @click="saveSettings">
            {{ saving ? 'Saving...' : 'Save' }}
          </button>
        </div>
      </div>
    </Modal>
  </div>
</template>
