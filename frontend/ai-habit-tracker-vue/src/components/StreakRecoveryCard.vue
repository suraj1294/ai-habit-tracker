<script setup lang="ts">
import { ref } from 'vue'
import { Heart, RefreshCw, X } from '@lucide/vue'
import api from '../api/axios'
import Markdown from './Markdown.vue'

const props = defineProps<{
  habit: any
}>()

const emit = defineEmits<{
  dismiss: []
}>()

const content = ref('')
const loading = ref(false)

const generate = async () => {
  loading.value = true
  try {
    const res = await api.post('/ai/recovery-plan', { habitId: props.habit._id })
    content.value = res.data.content
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="relative rounded-2xl p-5 glass overflow-hidden animate-slide-up">
    <div
      class="absolute inset-0 pointer-events-none opacity-60"
      style="
        background: radial-gradient(circle at 0% 0%, rgba(244, 114, 182, 0.22), transparent 55%),
          radial-gradient(circle at 100% 100%, rgba(239, 68, 68, 0.15), transparent 55%);
      "
    />
    <button
      @click="emit('dismiss')"
      class="absolute top-3 right-3 text-soft hover:text-[var(--text)] z-10"
      aria-label="Dismiss"
    >
      <X :size="16" />
    </button>

    <div class="flex items-start gap-3 pr-6 relative">
      <div
        class="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-rose-500/30"
      >
        <Heart :size="18" />
      </div>
      <div class="flex-1">
        <div class="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-300">
          Streak paused · {{ habit.name }}
        </div>
        <div class="mt-1 text-sm text-soft">
          You had a great run. Broken streaks are part of the journey — let's get back on track.
        </div>

        <button
          v-if="!content"
          class="mt-3 btn-primary"
          @click="generate"
          :disabled="loading"
        >
          <RefreshCw v-if="loading" :size="14" class="animate-spin" />
          {{ loading ? 'Building your plan...' : 'Get back on track' }}
        </button>

        <Markdown
          v-if="content"
          class="mt-3 glass rounded-xl p-4 text-sm"
          :content="content"
        />
      </div>
    </div>
  </div>
</template>
