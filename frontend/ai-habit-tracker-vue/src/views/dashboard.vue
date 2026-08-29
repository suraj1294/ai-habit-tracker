<script setup lang="ts">
import { ref, computed, onMounted, watchEffect, provide } from 'vue'
import api from '../api/axios.ts'
import { celebrate, celebrateBig } from '../utils/confetti.ts'
import { streakFromKeys, todayKey, weekKeys } from '../utils/dateHelpers.ts'
import { dashboardKey } from '../composables/dashboard-context.ts'
import type { DashboardContext } from '../composables/dashboard-context.ts'
import type { Habit, HabitInput, HabitLog, HeatmapEntry, HabitSuggestion } from '../types/habits.ts'
import Modal from '../components/Modal.vue'
import HabitForm from '../components/HabitForm.vue'
import SummaryCards from '../components/SummaryCards.vue'
import MorningMotivation from '../components/MorningMotivation.vue'
import HabitSuggestionModal from '../components/HabitSuggestionModal.vue'
import StreakRecoveryCard from '../components/StreakRecoveryCard.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import DashboardHeader from '../components/dashboard/DashboardHeader.vue'
import TodayHabitsSection from '../components/dashboard/TodayHabitsSection.vue'
import DashboardInsights from '../components/dashboard/DashboardInsights.vue'

const habits = ref<Habit[]>([])
const todayLogs = ref<HabitLog[]>([])
const weekLogs = ref<HabitLog[]>([])
const heatmap = ref<HeatmapEntry[]>([])
const allLogsByHabit = ref<Record<string, string[]>>({})
const loading = ref(true)

const formOpen = ref(false)
const editing = ref<Habit | null>(null)
const submitting = ref(false)

const suggestOpen = ref(false)
const deleteTarget = ref<Habit | null>(null)
const recoveryHabit = ref<Habit | null>(null)

const completedToday = computed(() => new Set(todayLogs.value.map((l) => String(l.habitId))))

const weekLogsByHabit = computed(() => {
  const out: Record<string, string[]> = {}
  for (const l of weekLogs.value) {
    const logs = out[l.habitId] ?? (out[l.habitId] = [])
    logs.push(l.completedDate)
  }
  return out
})

const streaksById = computed(() => {
  const out: Record<string, { current: number; longest: number }> = {}
  for (const h of habits.value) {
    out[h._id] = streakFromKeys(allLogsByHabit.value[h._id] || [])
  }
  return out
})

const todayProgress = computed(() =>
  habits.value.length ? Math.round((completedToday.value.size / habits.value.length) * 100) : 0,
)

const activeStreaks = computed(
  () => Object.values(streaksById.value).filter((s) => s.current > 0).length,
)

const bestStreak = computed(() =>
  Math.max(0, ...Object.values(streaksById.value).map((s) => s.longest)),
)

const weekTotal = computed(() => habits.value.length * 7)

const weekDone = computed(() =>
  Object.values(weekLogsByHabit.value).reduce((s, arr) => s + arr.length, 0),
)

const weekRate = computed(() =>
  weekTotal.value ? Math.round((weekDone.value / weekTotal.value) * 100) : 0,
)

const openNewHabit = () => {
  editing.value = null
  formOpen.value = true
}

const openEditHabit = (habit: Habit) => {
  editing.value = habit
  formOpen.value = true
}

const closeHabitForm = () => {
  formOpen.value = false
  editing.value = null
}

const loadAll = async () => {
  loading.value = true
  try {
    const week = weekKeys()
    const start = week[0]!.key
    const end = week[week.length - 1]!.key

    const [habitsRes, todayRes, rangeRes, heatRes] = await Promise.all([
      api.get<Habit[]>('/habits'),
      api.get<HabitLog[]>('/logs/today'),
      api.get<HabitLog[]>('/logs/range', { params: { start, end } }),
      api.get<HeatmapEntry[]>('/logs/heatmap'),
    ])

    habits.value = habitsRes.data
    todayLogs.value = todayRes.data
    weekLogs.value = rangeRes.data
    heatmap.value = heatRes.data

    const byId: Record<string, string[]> = {}
    const start90 = new Date()
    start90.setDate(start90.getDate() - 89)
    const s90 = start90.toISOString().slice(0, 10)
    const e90 = new Date().toISOString().slice(0, 10)
    const allRange = await api.get<HabitLog[]>('/logs/range', {
      params: { start: s90, end: e90 },
    })
    for (const h of habitsRes.data) byId[h._id] = []
    for (const l of allRange.data) {
      const logs = byId[l.habitId] ?? (byId[l.habitId] = [])
      logs.push(l.completedDate)
    }
    for (const k of Object.keys(byId)) {
      const logs = byId[k]
      if (logs) byId[k] = logs.sort().reverse()
    }
    allLogsByHabit.value = byId
  } finally {
    loading.value = false
  }
}

onMounted(() => loadAll())

watchEffect(() => {
  if (recoveryHabit.value) return
  if (!habits.value.length) return
  const dismissed = JSON.parse(localStorage.getItem('recovery-dismissed') || '{}')
  for (const h of habits.value) {
    const s = streaksById.value[h._id]
    if (!s) continue
    if (s.longest >= 7 && s.current === 0 && !dismissed[h._id]) {
      recoveryHabit.value = h
      return
    }
  }
})

const toggleHabit = async (habit: Habit) => {
  const done = completedToday.value.has(String(habit._id))
  const today = todayKey()
  if (done) {
    await api.delete('/logs', {
      data: { habitId: habit._id, date: today },
    })
    todayLogs.value = todayLogs.value.filter((l) => String(l.habitId) !== String(habit._id))
    weekLogs.value = weekLogs.value.filter(
      (log) => String(log.habitId) !== String(habit._id) || log.completedDate !== today,
    )
    const next = { ...allLogsByHabit.value }
    next[habit._id] = (next[habit._id] || []).filter((d) => d !== today)
    allLogsByHabit.value = next
  } else {
    const res = await api.post<HabitLog>('/logs', { habitId: habit._id, date: today })
    todayLogs.value = [...todayLogs.value, res.data]
    weekLogs.value = [...weekLogs.value, res.data]
    const next = { ...allLogsByHabit.value }
    next[habit._id] = [today, ...(next[habit._id] || [])]
    allLogsByHabit.value = next
    celebrate()
    setTimeout(() => {
      const nextDone = completedToday.value.size + 1
      if (nextDone === habits.value.length && habits.value.length > 0) {
        celebrateBig()
      }
    }, 150)
  }
}

const saveHabit = async (data: HabitInput) => {
  submitting.value = true
  try {
    if (editing.value) {
      const res = await api.put<Habit>(`/habits/${editing.value._id}`, data)
      habits.value = habits.value.map((h) => (h._id === res.data._id ? res.data : h))
    } else {
      const res = await api.post<Habit>('/habits', data)
      habits.value = [...habits.value, res.data]
      allLogsByHabit.value = { ...allLogsByHabit.value, [res.data._id]: [] }
    }
    formOpen.value = false
    editing.value = null
  } finally {
    submitting.value = false
  }
}

const deleteHabit = async (habit: Habit) => {
  await api.delete(`/habits/${habit._id}`)
  habits.value = habits.value.filter((h) => h._id !== habit._id)
  todayLogs.value = todayLogs.value.filter((l) => String(l.habitId) !== String(habit._id))
  const next = { ...allLogsByHabit.value }
  delete next[habit._id]
  allLogsByHabit.value = next
  deleteTarget.value = null
}

const confirmDeleteHabit = async () => {
  if (deleteTarget.value) await deleteHabit(deleteTarget.value)
}

const archiveHabit = async (habit: Habit) => {
  const res = await api.put<Habit>(`/habits/${habit._id}/archive`)
  if (res.data.isArchived) {
    habits.value = habits.value.filter((h) => h._id !== habit._id)
  } else {
    habits.value = habits.value.map((h) => (h._id === res.data._id ? res.data : h))
  }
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
  allLogsByHabit.value = { ...allLogsByHabit.value, [res.data._id]: [] }
}

const dismissRecovery = () => {
  if (!recoveryHabit.value) return
  const dismissed = JSON.parse(localStorage.getItem('recovery-dismissed') || '{}')
  dismissed[recoveryHabit.value._id] = Date.now()
  localStorage.setItem('recovery-dismissed', JSON.stringify(dismissed))
  recoveryHabit.value = null
}

const setDeleteTarget = (habit: Habit | null) => {
  deleteTarget.value = habit
}

const ctx: DashboardContext = {
  habits,
  completedToday,
  weekLogsByHabit,
  streaksById,
  todayProgress,
  heatmap,
  suggestOpen,
  toggleHabit,
  openNewHabit,
  openEditHabit,
  archiveHabit,
  setDeleteTarget,
}

provide(dashboardKey, ctx)
</script>

<template>
  <LoadingSpinner v-if="loading" full />

  <div v-else class="space-y-6 animate-fade-in">
    <DashboardHeader />

    <MorningMotivation />

    <StreakRecoveryCard v-if="recoveryHabit" :habit="recoveryHabit" @dismiss="dismissRecovery" />

    <SummaryCards
      :total-habits="habits.length"
      :active-streaks="activeStreaks"
      :best-streak="bestStreak"
      :week-rate="weekRate"
    />

    <TodayHabitsSection />
    <DashboardInsights />

    <Modal :open="formOpen" @close="closeHabitForm" :title="editing ? 'Edit habit' : 'New habit'">
      <HabitForm
        :initial="editing"
        :submitting="submitting"
        @cancel="closeHabitForm"
        @submit="saveHabit"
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
          @click="confirmDeleteHabit"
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
