<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Sun, X } from '@lucide/vue'
import api from '../api/axios'
import useAuthStore from '../stores/auth-store'
import Markdown from './Markdown.vue'

const authStore = useAuthStore()
const content = ref('')
const dismissed = ref(false)
const loading = ref(false)

onMounted(async () => {
  if (!authStore.user?.morningMotivation) return
  const today = new Date().toISOString().slice(0, 10)
  const seen = localStorage.getItem('morning-seen')
  if (seen === today) return
  loading.value = true
  try {
    const res = await api.get('/ai/morning')
    content.value = res.data.content
    localStorage.setItem('morning-seen', today)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div
    v-if="!dismissed && (content || loading)"
    class="relative rounded-2xl p-5 glass overflow-hidden animate-slide-up"
  >
    <div
      class="absolute inset-0 pointer-events-none opacity-60"
      style="
        background: radial-gradient(circle at 0% 0%, rgba(251, 191, 36, 0.25), transparent 55%),
          radial-gradient(circle at 100% 100%, rgba(99, 102, 241, 0.18), transparent 55%);
      "
    />
    <button
      @click="dismissed = true"
      class="absolute top-3 right-3 text-soft hover:text-[var(--text)] z-10"
      aria-label="Dismiss"
    >
      <X :size="16" />
    </button>
    <div class="flex items-start gap-3 pr-6 relative">
      <div
        class="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/30 animate-float"
      >
        <Sun :size="20" />
      </div>
      <div>
        <div
          class="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300"
        >
          Good morning, {{ authStore.user?.name?.split(' ')[0] }}
        </div>
        <div class="mt-1 text-sm">
          <span v-if="loading">Thinking of something nice to say...</span>
          <Markdown v-else :content="content" />
        </div>
      </div>
    </div>
  </div>
</template>
