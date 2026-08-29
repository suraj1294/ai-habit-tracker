<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue'
import { MessageCircle, Send, X, Sparkles, RefreshCw } from '@lucide/vue'
import api from '../api/axios'
import Markdown from './Markdown.vue'

const SAMPLES = [
  'Which day of the week am I most consistent?',
  'What is my best performing category?',
  'Why do I keep failing my exercise habit?',
]

const open = ref(false)
const messages = ref<{ role: string; content: string }[]>([
  {
    role: 'assistant',
    content:
      'Hi — ask me anything about your habit data. Try one of the examples below.',
  },
])
const input = ref('')
const loading = ref(false)
const scrollRef = ref<HTMLElement | null>(null)

const scrollDown = () => {
  nextTick(() => {
    scrollRef.value?.scrollTo(0, scrollRef.value.scrollHeight)
  })
}

watch(messages, scrollDown)
watch(open, scrollDown)

const send = async (text?: string) => {
  const q = (text ?? input.value).trim()
  if (!q || loading.value) return
  input.value = ''
  messages.value = [...messages.value, { role: 'user', content: q }]
  loading.value = true
  try {
    const res = await api.post('/ai/chat', { question: q })
    messages.value = [
      ...messages.value,
      { role: 'assistant', content: res.data.content },
    ]
  } catch {
    messages.value = [
      ...messages.value,
      { role: 'assistant', content: "Sorry, I couldn't answer that right now." },
    ]
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <button
    @click="open = !open"
    class="fixed bottom-20 md:bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-2xl shadow-brand-500/40 flex items-center justify-center hover:scale-105 active:scale-95 transition"
    :aria-label="open ? 'Close chat' : 'Open chat'"
  >
    <X v-if="open" :size="22" />
    <MessageCircle v-else :size="22" />
  </button>

  <Teleport to="body">
    <div
      v-if="open"
      class="fixed bottom-36 md:bottom-24 right-6 z-40 w-[min(92vw,380px)] h-[min(70vh,520px)] glass-strong rounded-2xl flex flex-col animate-slide-up shadow-2xl overflow-hidden"
    >
      <div class="px-4 py-3 border-b divider flex items-center gap-2">
        <div
          class="w-8 h-8 rounded-lg bg-linear-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center shadow-md shadow-brand-500/30"
        >
          <Sparkles :size="14" />
        </div>
        <div>
          <div class="text-sm font-medium">Habit Analysis</div>
          <div class="text-xs text-muted">AI-powered insights</div>
        </div>
      </div>

      <div ref="scrollRef" class="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        <div v-for="(m, i) in messages" :key="i" :class="['flex', m.role === 'user' ? 'justify-end' : 'justify-start']">
          <div
            v-if="m.role === 'user'"
            class="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed bg-linear-to-br from-brand-500 to-brand-700 text-white rounded-br-md shadow-md shadow-brand-500/30"
          >
            {{ m.content }}
          </div>
          <div v-else class="max-w-[85%] glass rounded-2xl rounded-bl-md px-3.5 py-2.5 text-sm leading-relaxed">
            <Markdown :content="m.content" />
          </div>
        </div>

        <div v-if="loading" class="flex justify-start">
          <div
            class="glass rounded-2xl rounded-bl-md px-3.5 py-2.5 text-sm text-soft flex items-center gap-2"
          >
            <RefreshCw :size="12" class="animate-spin" />
            Thinking...
          </div>
        </div>

        <div v-if="messages.length === 1" class="pt-2 space-y-1.5">
          <button
            v-for="(s, i) in SAMPLES"
            :key="i"
            @click="send(s)"
            class="block w-full text-left text-xs rounded-lg glass hover:bg-[var(--surface-hover)] px-3 py-2 text-soft"
          >
            {{ s }}
          </button>
        </div>
      </div>

      <form
        @submit.prevent="send()"
        class="p-3 border-t divider flex gap-2"
      >
        <input
          class="input"
          placeholder="Ask about your habits..."
          v-model="input"
        />
        <button type="submit" class="btn-primary px-3" :disabled="loading">
          <Send :size="16" />
        </button>
      </form>
    </div>
  </Teleport>
</template>
