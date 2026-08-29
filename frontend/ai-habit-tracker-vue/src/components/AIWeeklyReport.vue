<script setup lang="ts">
import { ref } from 'vue'
import { Sparkles, ChevronDown, RefreshCw } from '@lucide/vue'
import api from '../api/axios'
import Markdown from './Markdown.vue'

const expanded = ref(false)
const content = ref('')
const loading = ref(false)
const generatedAt = ref<Date | null>(null)

const generate = async () => {
  loading.value = true
  try {
    const res = await api.post('/ai/weekly-report')
    content.value = res.data.content
    generatedAt.value = new Date()
    expanded.value = true
  } catch {
    content.value = 'Failed to generate report. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="card p-5 relative overflow-hidden">
    <div
      class="absolute inset-0 pointer-events-none opacity-40"
      style="
        background: radial-gradient(circle at 0% 0%, rgba(99, 102, 241, 0.25), transparent 60%);
      "
    />
    <button @click="expanded = !expanded" class="w-full flex items-center gap-3 text-left relative">
      <div
        class="w-10 h-10 rounded-xl bg-linear-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center shrink-0 shadow-lg shadow-brand-500/30"
      >
        <Sparkles :size="18" />
      </div>
      <div class="flex-1 min-w-0">
        <div class="text-sm font-medium">AI Weekly Report</div>
        <div class="text-xs text-muted">
          <template v-if="content">
            Generated {{ generatedAt ? generatedAt.toLocaleTimeString() : '' }}
          </template>
          <template v-else>
            See patterns and personalised encouragement from the past 7 days
          </template>
        </div>
      </div>
      <ChevronDown :size="18" class="text-faint transition" :class="expanded ? 'rotate-180' : ''" />
    </button>

    <div v-if="expanded" class="mt-4 animate-slide-up relative">
      <button v-if="!content" class="btn-primary" @click="generate" :disabled="loading">
        <RefreshCw v-if="loading" :size="14" class="animate-spin" />
        <Sparkles v-else :size="14" />
        {{ loading ? 'Analyzing your week...' : 'Generate weekly report' }}
      </button>

      <template v-if="content">
        <Markdown class="mt-1 glass rounded-xl p-4 text-sm" :content="content" />
        <div class="mt-3 flex justify-end">
          <button class="btn-ghost" @click="generate" :disabled="loading">
            <RefreshCw :size="14" :class="loading ? 'animate-spin' : ''" />
            Regenerate
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
