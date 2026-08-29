<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  Plus,
  Search,
  Archive,
  Pencil,
  Trash2,
  Flame,
  Trophy,
  ArchiveRestore,
  Sparkles,
} from '@lucide/vue'
import api from '../api/axios'
import Modal from '../components/Modal.vue'
import HabitForm from '../components/HabitForm.vue'
import HabitSuggestionModal from '../components/HabitSuggestionModal.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import { CATEGORIES } from '../utils/constants'
import { streakFromKeys } from '../utils/dateHelpers'
import { format, subDays } from 'date-fns'
import type { Habit, HabitInput, HabitLog, HabitSuggestion } from '../types/habits'

const habits = ref<Habit[]>([])
const logsByHabit = ref<Record<string, string[]>>({})
const loading = ref(true)

const showArchived = ref(false)
const query = ref('')
const category = ref('All')

const formOpen = ref(false)
const editing = ref<Habit | null>(null)
const submitting = ref(false)
const suggestOpen = ref(false)
const deleteTarget = ref<Habit | null>(null)

const load = async () => {
  loading.value = true
  try {
    const [habitsRes, rangeRes] = await Promise.all([
      api.get<Habit[]>('/habits', { params: { includeArchived: 'true' } }),
      api.get<HabitLog[]>('/logs/range', {
        params: {
          start: format(subDays(new Date(), 89), 'yyyy-MM-dd'),
          end: format(new Date(), 'yyyy-MM-dd'),
        },
      }),
    ])
    habits.value = habitsRes.data
    const byId: Record<string, string[]> = {}
    for (const h of habitsRes.data) byId[h._id] = []
    for (const l of rangeRes.data) {
      const logs = byId[l.habitId] ?? (byId[l.habitId] = [])
      logs.push(l.completedDate)
    }
    for (const k of Object.keys(byId)) {
      const logs = byId[k]
      if (logs) byId[k] = logs.sort().reverse()
    }
    logsByHabit.value = byId
  } finally {
    loading.value = false
  }
}

onMounted(() => load())

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase()
  return habits.value.filter((h) => {
    if (!showArchived.value && h.isArchived) return false
    if (showArchived.value && !h.isArchived) return false
    if (category.value !== 'All' && h.category !== category.value) return false
    if (q && !h.name.toLowerCase().includes(q)) return false
    return true
  })
})

const activeCount = computed(() => habits.value.filter((h) => !h.isArchived).length)
const archivedCount = computed(() => habits.value.filter((h) => h.isArchived).length)

const save = async (data: HabitInput) => {
  submitting.value = true
  try {
    if (editing.value) {
      const res = await api.put<Habit>(`/habits/${editing.value._id}`, data)
      habits.value = habits.value.map((h) => (h._id === res.data._id ? res.data : h))
    } else {
      const res = await api.post<Habit>('/habits', data)
      habits.value = [...habits.value, res.data]
      logsByHabit.value = { ...logsByHabit.value, [res.data._id]: [] }
    }
    formOpen.value = false
    editing.value = null
  } finally {
    submitting.value = false
  }
}

const archive = async (habit: Habit) => {
  const res = await api.put<Habit>(`/habits/${habit._id}/archive`)
  habits.value = habits.value.map((h) => (h._id === res.data._id ? res.data : h))
}

const remove = async (habit: Habit) => {
  await api.delete(`/habits/${habit._id}`)
  habits.value = habits.value.filter((h) => h._id !== habit._id)
  deleteTarget.value = null
}

const acceptSuggestion = async (s: HabitSuggestion) => {
  const res = await api.post<Habit>('/habits', {
    name: s.name,
    description: s.description,
    category: s.category,
    frequency: s.frequency,
    icon: s.icon,
    targetDays: s.frequency === 'daily' ? 7 : 3,
  })
  habits.value = [...habits.value, res.data]
  logsByHabit.value = { ...logsByHabit.value, [res.data._id]: [] }
}

const openNew = () => {
  editing.value = null
  formOpen.value = true
}

const openEdit = (habit: Habit) => {
  editing.value = habit
  formOpen.value = true
}

const closeForm = () => {
  formOpen.value = false
  editing.value = null
}
</script>

<template>
  <LoadingSpinner v-if="loading" full />

  <div v-else class="space-y-6 animate-fade-in">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl md:text-3xl font-semibold tracking-tight">All habits</h1>
        <p class="text-sm text-muted mt-0.5">Manage every habit you've ever created.</p>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn-secondary" @click="suggestOpen = true">
          <Sparkles :size="14" />
          <span class="hidden sm:inline">Suggest</span>
        </button>
        <button class="btn-primary" @click="openNew">
          <Plus :size="14" />
          New habit
        </button>
      </div>
    </div>

    <div class="card p-4">
      <div class="flex flex-col md:flex-row gap-3 md:items-center">
        <div class="relative flex-1">
          <Search
            :size="16"
            class="absolute left-3 top-1/2 -translate-y-1/2 text-faint pointer-events-none"
          />
          <input class="input pl-9" placeholder="Search habits..." v-model="query" />
        </div>
        <select class="input md:w-52" v-model="category">
          <option value="All">All categories</option>
          <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
        </select>
        <div class="inline-flex rounded-xl glass overflow-hidden text-sm">
          <button
            @click="showArchived = false"
            :class="[
              'px-3.5 py-2.5 font-medium transition',
              !showArchived
                ? 'bg-brand-500/15 text-brand-700 dark:text-brand-300'
                : 'text-soft hover:bg-[var(--surface-hover)]',
            ]"
          >
            Active · {{ activeCount }}
          </button>
          <button
            @click="showArchived = true"
            :class="[
              'px-3.5 py-2.5 font-medium transition border-l divider',
              showArchived
                ? 'bg-brand-500/15 text-brand-700 dark:text-brand-300'
                : 'text-soft hover:bg-[var(--surface-hover)]',
            ]"
          >
            Archived · {{ archivedCount }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="filtered.length === 0" class="card p-10 text-center">
      <div class="text-5xl mb-3">{{ showArchived ? '🗂️' : '🎯' }}</div>
      <div class="font-medium">
        {{
          showArchived
            ? 'Nothing archived'
            : habits.length === 0
              ? 'No habits yet'
              : 'No habits match your filter'
        }}
      </div>
      <div class="text-sm text-muted mt-1">
        {{
          showArchived
            ? 'Archived habits keep their history but stay out of your daily list.'
            : habits.length === 0
              ? 'Start small — something you can do in under 5 minutes.'
              : 'Try clearing your search or category filter.'
        }}
      </div>
      <button
        v-if="!showArchived && habits.length === 0"
        class="btn-primary mt-4"
        @click="openNew"
      >
        <Plus :size="14" />
        Create habit
      </button>
    </div>

    <div v-else class="space-y-2">
      <div
        v-for="h in filtered"
        :key="h._id"
        :class="['card p-4 flex items-center gap-4', h.isArchived ? 'opacity-70' : '']"
      >
        <div
          class="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
          :style="{ background: h.color + '26', color: h.color }"
        >
          {{ h.icon }}
        </div>

        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <div class="font-medium truncate">{{ h.name }}</div>
            <span class="chip">{{ h.category }}</span>
            <span class="chip">{{ h.frequency }}</span>
            <span
              v-if="h.isArchived"
              class="chip bg-amber-500/15 text-amber-700 dark:text-amber-300"
            >
              Archived
            </span>
          </div>
          <div v-if="h.description" class="text-sm text-muted truncate mt-0.5">
            {{ h.description }}
          </div>
        </div>

        <div class="hidden sm:flex items-center gap-4 text-sm">
          <div class="flex items-center gap-1" title="Current streak">
            <Flame
              :size="14"
              :class="(logsByHabit[h._id] || []).length > 0 ? 'text-orange-500' : 'text-faint'"
            />
            <span class="font-medium">{{ streakFromKeys(logsByHabit[h._id] || []).current }}</span>
          </div>
          <div class="flex items-center gap-1" title="Longest streak">
            <Trophy :size="14" class="text-amber-500" />
            <span class="font-medium">{{ streakFromKeys(logsByHabit[h._id] || []).longest }}</span>
          </div>
          <div class="text-muted text-xs hidden md:block">
            {{ (logsByHabit[h._id] || []).length }} total
          </div>
        </div>

        <div class="flex items-center gap-1">
          <button class="btn-ghost p-2" @click="openEdit(h)" title="Edit">
            <Pencil :size="16" />
          </button>
          <button class="btn-ghost p-2" @click="archive(h)" :title="h.isArchived ? 'Unarchive' : 'Archive'">
            <ArchiveRestore v-if="h.isArchived" :size="16" />
            <Archive v-else :size="16" />
          </button>
          <button
            class="btn-ghost p-2 text-rose-500 hover:bg-rose-500/10 hover:text-rose-400"
            @click="deleteTarget = h"
            title="Delete"
          >
            <Trash2 :size="16" />
          </button>
        </div>
      </div>
    </div>

    <Modal :open="formOpen" @close="closeForm" :title="editing ? 'Edit habit' : 'New habit'">
      <HabitForm
        :initial="editing"
        :submitting="submitting"
        @cancel="closeForm"
        @submit="save"
      />
    </Modal>

    <Modal
      :open="!!deleteTarget"
      @close="deleteTarget = null"
      title="Delete habit?"
      max-width="max-w-sm"
    >
      <p class="text-sm text-soft">
        This will permanently delete <b>{{ deleteTarget?.name }}</b> and all its history. This can't
        be undone.
      </p>
      <div class="flex justify-end gap-2 mt-5">
        <button class="btn-secondary" @click="deleteTarget = null">Cancel</button>
        <button
          class="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-br from-rose-500 to-red-600 px-4 py-2.5 text-sm font-medium text-white hover:brightness-110 shadow-lg shadow-rose-500/30 transition"
          @click="remove(deleteTarget!)"
        >
          Delete
        </button>
      </div>
    </Modal>

    <HabitSuggestionModal
      :open="suggestOpen"
      @close="suggestOpen = false"
      @accept="acceptSuggestion"
    />
  </div>
</template>
