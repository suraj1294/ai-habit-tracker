<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ChevronLeft, ChevronRight, CalendarDays } from '@lucide/vue'
import { format, addWeeks, isSameWeek } from 'date-fns'
import api from '../api/axios'
import WeeklyGrid from '../components/WeeklyGrid.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import { weekKeysFor } from '../utils/dateHelpers'
import type { Habit, HabitLog } from '../types/habits'

const cursor = ref(new Date())
const habits = ref<Habit[]>([])
const logs = ref<HabitLog[]>([])
const loading = ref(true)

const days = computed(() => weekKeysFor(cursor.value))
const isCurrentWeek = computed(() => isSameWeek(cursor.value, new Date(), { weekStartsOn: 1 }))
const weekLabel = computed(() => {
  const d = days.value
  return `${format(d[0]!.date, 'MMM d')} — ${format(d[6]!.date, 'MMM d, yyyy')}`
})

watch(days, async () => {
  loading.value = true
  try {
    const start = days.value[0]!.key
    const end = days.value[days.value.length - 1]!.key
    const [habitsRes, rangeRes] = await Promise.all([
      api.get<Habit[]>('/habits'),
      api.get<HabitLog[]>('/logs/range', { params: { start, end } }),
    ])
    habits.value = habitsRes.data
    logs.value = rangeRes.data
  } finally {
    loading.value = false
  }
}, { immediate: true })

const logsByHabit = computed(() => {
  const out: Record<string, string[]> = {}
  for (const l of logs.value) {
    const arr = out[l.habitId] ?? (out[l.habitId] = [])
    arr.push(l.completedDate)
  }
  return out
})

const totalSlots = computed(() => habits.value.length * 7)
const totalDone = computed(() => logs.value.length)
const weekRate = computed(() => totalSlots.value ? Math.round((totalDone.value / totalSlots.value) * 100) : 0)

const dayTotals = computed(() =>
  days.value.map((d) => ({
    ...d,
    count: logs.value.filter((l) => l.completedDate === d.key).length,
  })),
)

const bestDay = computed(() =>
  [...dayTotals.value].sort((a, b) => b.count - a.count)[0] ?? null,
)

const perHabitDone = computed(() =>
  habits.value
    .map((h) => ({ h, count: (logsByHabit.value[h._id] || []).length }))
    .sort((a, b) => b.count - a.count),
)

const topHabit = computed(() => perHabitDone.value[0] ?? null)

const prevWeek = () => {
  cursor.value = addWeeks(cursor.value, -1)
}

const nextWeek = () => {
  cursor.value = addWeeks(cursor.value, 1)
}

const goToday = () => {
  cursor.value = new Date()
}
</script>

<template>
  <div class="space-y-6 animate-fade-in">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl md:text-3xl font-semibold tracking-tight">Weekly overview</h1>
        <p class="text-sm text-muted mt-0.5">See every habit across all 7 days at a glance.</p>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn-secondary px-3" @click="prevWeek" aria-label="Previous week">
          <ChevronLeft :size="16" />
        </button>
        <div class="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl glass text-sm font-medium">
          <CalendarDays :size="14" class="text-muted" />
          {{ weekLabel }}
        </div>
        <button
          class="btn-secondary px-3"
          @click="nextWeek"
          :disabled="isCurrentWeek"
          aria-label="Next week"
        >
          <ChevronRight :size="16" />
        </button>
        <button v-if="!isCurrentWeek" class="btn-ghost" @click="goToday">Today</button>
      </div>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="card p-4">
          <div class="text-xs text-muted font-medium">Week rate</div>
          <div class="text-2xl font-semibold mt-1">{{ weekRate }}%</div>
          <div class="text-xs text-muted mt-0.5">{{ totalDone }} of {{ totalSlots }}</div>
        </div>
        <div class="card p-4">
          <div class="text-xs text-muted font-medium">Total completions</div>
          <div class="text-2xl font-semibold mt-1">{{ totalDone }}</div>
          <div class="text-xs text-muted mt-0.5">this week</div>
        </div>
        <div class="card p-4">
          <div class="text-xs text-muted font-medium">Best day</div>
          <div class="text-2xl font-semibold mt-1">{{ bestDay?.count ? bestDay.label : '—' }}</div>
          <div class="text-xs text-muted mt-0.5">
            {{ bestDay?.count ? `${bestDay.count} habits done` : 'no data' }}
          </div>
        </div>
        <div class="card p-4">
          <div class="text-xs text-muted font-medium">Top habit</div>
          <div class="text-2xl font-semibold mt-1 truncate" v-if="topHabit?.count">
            <span class="mr-1">{{ topHabit.h.icon }}</span>
            <span class="text-base font-medium align-middle">{{ topHabit.h.name }}</span>
          </div>
          <div class="text-2xl font-semibold mt-1" v-else>—</div>
          <div class="text-xs text-muted mt-0.5">
            {{ topHabit?.count ? `${topHabit.count}/7 days` : 'no data' }}
          </div>
        </div>
      </div>

      <div v-if="habits.length === 0" class="card p-10 text-center">
        <div class="text-5xl mb-3">📅</div>
        <div class="font-medium">No habits yet</div>
        <div class="text-sm text-muted mt-1">
          Create a habit to start filling in your weekly grid.
        </div>
      </div>

      <WeeklyGrid v-else :habits="habits" :logs-by-habit="logsByHabit" :days="days" />
    </template>
  </div>
</template>
