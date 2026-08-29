<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { format, parseISO, subDays } from 'date-fns'
import { Trophy, Flame, TrendingDown } from '@lucide/vue'
import api from '../api/axios'
import HabitStatsCard from '../components/HabitStatsCard.vue'
import WeeklyBarChart from '../components/WeeklyBarChart.vue'
import MonthlyBarChart from '../components/MonthlyBarChart.vue'
import CategoryPieChart from '../components/CategoryPieChart.vue'
import AIChat from '../components/AIChat.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import type { Habit, HabitLog } from '../types/habits'

interface PerHabitStat {
  habitId: string
  name: string
  icon: string
  color: string
  category: string
  currentStreak: number
  longestStreak: number
  completions30d: number
}

const stats = ref<{ perHabit: PerHabitStat[] } | null>(null)
const habits = ref<Habit[]>([])
const logs = ref<HabitLog[]>([])
const loading = ref(true)

onMounted(async () => {
  loading.value = true
  try {
    const [statsRes, habitsRes] = await Promise.all([api.get('/logs/stats'), api.get('/habits')])
    stats.value = statsRes.data
    habits.value = habitsRes.data
    const end = new Date()
    const start = subDays(end, 29)
    const rangeRes = await api.get('/logs/range', {
      params: {
        start: format(start, 'yyyy-MM-dd'),
        end: format(end, 'yyyy-MM-dd'),
      },
    })
    logs.value = rangeRes.data
  } finally {
    loading.value = false
  }
})

const monthly = computed(() => {
  if (!logs.value.length) return []
  const end = new Date()
  const byDate: Record<string, number> = {}
  for (let i = 29; i >= 0; i--) {
    const d = subDays(end, i)
    const key = format(d, 'yyyy-MM-dd')
    byDate[key] = 0
  }
  for (const l of logs.value) {
    if (l.completedDate && byDate[l.completedDate] !== undefined) byDate[l.completedDate]! += 1
  }
  return Object.entries(byDate).map(([k, v]) => ({
    label: format(parseISO(k), 'MMM d'),
    count: v,
  }))
})

const weekly = computed(() => {
  if (!logs.value.length) return []
  const end = new Date()
  const out = []
  for (let i = 6; i >= 0; i--) {
    const d = subDays(end, i)
    const key = format(d, 'yyyy-MM-dd')
    const count = logs.value.filter((l) => l.completedDate === key).length
    out.push({ label: format(d, 'EEE'), count })
  }
  return out
})

const categoryData = computed(() => {
  if (!stats.value) return []
  const map: Record<string, string> = {}
  for (const h of habits.value) map[h._id] = h.category
  const counts: Record<string, number> = {}
  for (const l of logs.value) {
    const cat = map[l.habitId]
    if (!cat) continue
    counts[cat] = (counts[cat] || 0) + 1
  }
  return Object.entries(counts).map(([name, value]) => ({ name, value }))
})

const sortedByStreak = computed(() =>
  [...(stats.value?.perHabit || [])].sort((a, b) => b.currentStreak - a.currentStreak),
)

const best = computed(() => sortedByStreak.value[0] ?? null)

const sortedByComp = computed(() =>
  [...(stats.value?.perHabit || [])].sort((a, b) => b.completions30d - a.completions30d),
)

const longestLongest = computed(
  () =>
    [...(stats.value?.perHabit || [])].sort((a, b) => b.longestStreak - a.longestStreak)[0] ?? null,
)

const worst = computed(
  () =>
    [...(stats.value?.perHabit || [])]
      .filter((s) => s.completions30d < 30)
      .sort((a, b) => a.completions30d - b.completions30d)[0] ?? null,
)
</script>

<template>
  <div class="space-y-6 animate-fade-in">
    <div>
      <h1 class="text-2xl md:text-3xl font-semibold tracking-tight">Statistics</h1>
      <p class="text-sm text-muted mt-0.5">Deep insights from your habit data.</p>
    </div>

    <LoadingSpinner v-if="loading || !stats" full />

    <template v-else>
      <div v-if="!stats.perHabit.length" class="card p-10 text-center">
        <div class="text-5xl mb-3">📊</div>
        <div class="font-medium">No data yet</div>
        <div class="text-sm text-muted mt-1">
          Create a habit and check it off a few times to unlock statistics.
        </div>
      </div>

      <template v-else>
        <div class="grid md:grid-cols-3 gap-4">
          <div v-if="best" class="card p-5">
            <div
              class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400"
            >
              <Flame :size="14" class="text-orange-500" /> Best streak
            </div>
            <div class="mt-2 flex items-center gap-3">
              <span class="text-3xl">{{ best.icon }}</span>
              <div>
                <div class="font-semibold">{{ best.name }}</div>
                <div class="text-sm text-muted">
                  {{ best.currentStreak }} day{{ best.currentStreak === 1 ? '' : 's' }} running
                </div>
              </div>
            </div>
          </div>

          <div v-if="longestLongest" class="card p-5">
            <div
              class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400"
            >
              <Trophy :size="14" class="text-amber-500" /> Longest ever
            </div>
            <div class="mt-2 flex items-center gap-3">
              <span class="text-3xl">{{ longestLongest.icon }}</span>
              <div>
                <div class="font-semibold">{{ longestLongest.name }}</div>
                <div class="text-sm text-muted">{{ longestLongest.longestStreak }} day record</div>
              </div>
            </div>
          </div>

          <div v-if="worst" class="card p-5">
            <div
              class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400"
            >
              <TrendingDown :size="14" class="text-rose-500" /> Needs attention
            </div>
            <div class="mt-2 flex items-center gap-3">
              <span class="text-3xl">{{ worst.icon }}</span>
              <div>
                <div class="font-semibold">{{ worst.name }}</div>
                <div class="text-sm text-muted">
                  {{ worst.completions30d }}/30 in the last 30 days
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="grid lg:grid-cols-2 gap-5">
          <WeeklyBarChart :data="weekly" title="Completions — last 7 days" />
          <MonthlyBarChart :data="monthly" />
        </div>

        <div class="grid lg:grid-cols-[1fr_1fr] gap-5">
          <CategoryPieChart :data="categoryData" />
          <div class="card p-5">
            <div class="text-sm font-medium mb-3">Top habits by completion (30d)</div>
            <div class="space-y-3">
              <div v-for="s in sortedByComp.slice(0, 5)" :key="s.habitId">
                <div class="flex items-center justify-between text-sm mb-1">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="text-lg shrink-0">{{ s.icon }}</span>
                    <span class="truncate">{{ s.name }}</span>
                  </div>
                  <span class="text-muted text-xs"
                    >{{ s.completions30d }}/30 ·
                    {{ Math.round((s.completions30d / 30) * 100) }}%</span
                  >
                </div>
                <div
                  class="h-2 rounded-full overflow-hidden"
                  :style="{ background: 'var(--chip-bg)' }"
                >
                  <div
                    class="h-full rounded-full transition-all"
                    :style="{
                      width: Math.round((s.completions30d / 30) * 100) + '%',
                      background: s.color,
                    }"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-2">
          <div class="text-sm font-medium">All habits</div>
          <HabitStatsCard v-for="s in stats.perHabit" :key="s.habitId" :stat="s" />
        </div>
      </template>
    </template>

    <AIChat />
  </div>
</template>
