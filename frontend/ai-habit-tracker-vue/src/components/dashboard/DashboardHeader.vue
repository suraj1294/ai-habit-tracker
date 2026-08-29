<script setup lang="ts">
import { Plus, Sparkles } from '@lucide/vue'
import { useDashboard } from '../../composables/dashboard-context'
import useAuthStore from '../../stores/auth-store'

const { openNewHabit, suggestOpen } = useDashboard()
const authStore = useAuthStore()
</script>

<template>
  <div class="flex items-center justify-between gap-3">
    <div>
      <h1 class="text-2xl md:text-3xl font-semibold tracking-tight">
        Hey {{ authStore.user?.name?.split(' ')[0] }} 👋
      </h1>
      <p class="text-sm text-muted mt-0.5">
        {{
          new Date().toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
          })
        }}
      </p>
    </div>
    <div class="flex items-center gap-2">
      <button class="btn-secondary" @click="suggestOpen = true">
        <Sparkles :size="14" />
        <span class="hidden sm:inline">Suggest a habit</span>
      </button>
      <button class="btn-primary" @click="openNewHabit">
        <Plus :size="14" />
        New habit
      </button>
    </div>
  </div>
</template>
