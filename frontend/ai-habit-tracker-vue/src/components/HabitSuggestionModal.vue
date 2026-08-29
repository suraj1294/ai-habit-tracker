<script setup lang="ts">
import { ref } from 'vue'
import { Sparkles, Check, RefreshCw } from '@lucide/vue'
import Modal from './Modal.vue'
import api from '../api/axios'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
  accept: [suggestion: any]
}>()

const step = ref(0)
const goals = ref('')
const productiveTime = ref('')
const struggles = ref('')
const suggestions = ref<any[]>([])
const loading = ref(false)
const added = ref<Record<number, boolean>>({})

const reset = () => {
  step.value = 0
  goals.value = ''
  productiveTime.value = ''
  struggles.value = ''
  suggestions.value = []
  added.value = {}
}

const close = () => {
  reset()
  emit('close')
}

const submit = async () => {
  loading.value = true
  try {
    const res = await api.post('/ai/suggest-habits', {
      goals: goals.value,
      productiveTime: productiveTime.value,
      struggles: struggles.value,
    })
    suggestions.value = res.data.suggestions || []
    step.value = 3
  } finally {
    loading.value = false
  }
}

const accept = async (s: any, idx: number) => {
  await emit('accept', s)
  added.value[idx] = true
}
</script>

<template>
  <Modal :open="open" @close="close" title="AI Habit Suggestions" max-width="max-w-xl">
    <!-- Step 0: Goals -->
    <div v-if="step === 0" class="space-y-4">
      <div class="text-sm text-soft">
        Answer 3 quick questions and I'll suggest 3 personalised habits.
      </div>
      <div>
        <label class="label">What are your goals right now?</label>
        <textarea
          class="input resize-none"
          rows="3"
          placeholder="e.g. Get fitter, read more, reduce phone time..."
          v-model="goals"
          autofocus
        />
      </div>
      <div class="flex justify-end gap-2">
        <button class="btn-secondary" @click="close">Cancel</button>
        <button class="btn-primary" @click="step = 1" :disabled="!goals.trim()">Next</button>
      </div>
    </div>

    <!-- Step 1: Productive time -->
    <div v-if="step === 1" class="space-y-4">
      <div>
        <label class="label">When are you most productive during the day?</label>
        <textarea
          class="input resize-none"
          rows="3"
          placeholder="e.g. Early morning, late evenings..."
          v-model="productiveTime"
          autofocus
        />
      </div>
      <div class="flex justify-between gap-2">
        <button class="btn-ghost" @click="step = 0">Back</button>
        <button class="btn-primary" @click="step = 2" :disabled="!productiveTime.trim()">
          Next
        </button>
      </div>
    </div>

    <!-- Step 2: Struggles -->
    <div v-if="step === 2" class="space-y-4">
      <div>
        <label class="label">What habits have you struggled with?</label>
        <textarea
          class="input resize-none"
          rows="3"
          placeholder="e.g. Gym in the morning, journaling at night..."
          v-model="struggles"
          autofocus
        />
      </div>
      <div class="flex justify-between gap-2">
        <button class="btn-ghost" @click="step = 1">Back</button>
        <button class="btn-primary" @click="submit" :disabled="loading || !struggles.trim()">
          <RefreshCw v-if="loading" :size="14" class="animate-spin" />
          <Sparkles v-else :size="14" />
          {{ loading ? 'Thinking...' : 'Get suggestions' }}
        </button>
      </div>
    </div>

    <!-- Step 3: Results -->
    <div v-if="step === 3" class="space-y-3">
      <div v-if="!suggestions.length" class="text-sm text-muted">
        No suggestions returned. Try again.
      </div>
      <div v-for="(s, i) in suggestions" :key="i" class="glass rounded-xl p-4">
        <div class="flex items-center gap-2 mb-1 flex-wrap">
          <span class="text-xl">{{ s.icon }}</span>
          <div class="font-medium">{{ s.name }}</div>
          <span class="chip">{{ s.category }}</span>
          <span class="chip">{{ s.frequency }}</span>
        </div>
        <div class="text-sm text-soft">{{ s.description }}</div>
        <div
          v-if="s.reason"
          class="text-xs text-brand-700 dark:text-brand-300 mt-2 bg-brand-500/10 rounded-lg px-2 py-1.5"
        >
          Why: {{ s.reason }}
        </div>
        <div class="mt-3 flex justify-end">
          <div v-if="added[i]" class="text-sm text-emerald-500 flex items-center gap-1">
            <Check :size="14" />
            Added
          </div>
          <button v-else class="btn-primary" @click="accept(s, i)">Add this habit</button>
        </div>
      </div>
      <div class="flex justify-end">
        <button class="btn-secondary" @click="close">Done</button>
      </div>
    </div>
  </Modal>
</template>
