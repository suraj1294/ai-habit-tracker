<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  Sparkles,
  RefreshCw,
  Trophy,
  CalendarRange,
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
} from '@lucide/vue'
import { format, subDays } from 'date-fns'
import { VisXYContainer, VisStackedBar, VisGroupedBar, VisAxis, VisTooltip } from '@unovis/vue'
import { GroupedBar, StackedBar } from '@unovis/ts'
import api from '../api/axios'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import Markdown from '../components/Markdown.vue'
import CategoryPieChart from '../components/CategoryPieChart.vue'
import { weekKeysFor, streakFromKeys } from '../utils/dateHelpers'
import type { Habit, HabitLog } from '../types/habits'

const habits = ref<Habit[]>([])
const logs = ref<HabitLog[]>([])
const loading = ref(true)

const report = ref('')
const reportGeneratedAt = ref<Date | null>(null)
const reportLoading = ref(false)

const thisWeek = weekKeysFor(new Date())
const lastWeek = weekKeysFor(subDays(new Date(), 7))
const thisWeekStart = thisWeek[0]!.key

const REPORT_CACHE_KEY = (weekStart: string) => `weekly-report-${weekStart}`

const generateReport = async () => {
  reportLoading.value = true
  try {
    const res = await api.post('/ai/weekly-report')
    report.value = res.data.content
    const now = new Date()
    reportGeneratedAt.value = now
    localStorage.setItem(
      REPORT_CACHE_KEY(thisWeekStart),
      JSON.stringify({ content: res.data.content, generatedAt: now }),
    )
  } catch {
    report.value = 'Failed to generate the report. Please try again.'
  } finally {
    reportLoading.value = false
  }
}

onMounted(async () => {
  loading.value = true
  try {
    const start = lastWeek[0]!.key
    const end = thisWeek[6]!.key
    const [habitsRes, logsRes] = await Promise.all([
      api.get<Habit[]>('/habits'),
      api.get<HabitLog[]>('/logs/range', { params: { start, end } }),
    ])
    habits.value = habitsRes.data
    logs.value = logsRes.data

    const cached = localStorage.getItem(REPORT_CACHE_KEY(thisWeekStart))
    if (cached) {
      try {
        const { content, generatedAt } = JSON.parse(cached)
        report.value = content
        reportGeneratedAt.value = new Date(generatedAt)
      } catch { /* ignore */ }
    } else {
      await generateReport()
    }
  } finally {
    loading.value = false
  }
})

const thisWeekKeys = computed(() => new Set(thisWeek.map((d) => d.key)))
const thisWeekLogs = computed(() => logs.value.filter((l) => thisWeekKeys.value.has(l.completedDate)))
const lastWeekLogs = computed(() => logs.value.filter((l) => !thisWeekKeys.value.has(l.completedDate)))

const totalSlots = computed(() => habits.value.length * 7)
const totalDone = computed(() => thisWeekLogs.value.length)
const totalLast = computed(() => lastWeekLogs.value.length)
const completionRate = computed(() =>
  totalSlots.value ? Math.round((totalDone.value / totalSlots.value) * 100) : 0,
)
const delta = computed(() => totalDone.value - totalLast.value)
const deltaPct = computed(() =>
  totalLast.value ? Math.round(((totalDone.value - totalLast.value) / totalLast.value) * 100) : totalDone.value > 0 ? 100 : 0,
)

const dailyData = computed(() =>
  thisWeek.map((d) => {
    const count = thisWeekLogs.value.filter((l) => l.completedDate === d.key).length
    return { label: d.label, count }
  }),
)

const compareData = computed(() =>
  thisWeek.map((d, idx) => {
    const thisCount = thisWeekLogs.value.filter((l) => l.completedDate === d.key).length
    const lastCount = lastWeekLogs.value.filter((l) => l.completedDate === lastWeek[idx]!.key).length
    return { label: d.label, 'This week': thisCount, 'Last week': lastCount }
  }),
)

const bestDay = computed(() => [...dailyData.value].sort((a, b) => b.count - a.count)[0] ?? null)

const perHabit = computed(() =>
  habits.value
    .filter((h) => !h.isArchived)
    .map((h) => {
      const done = thisWeekLogs.value.filter((l) => String(l.habitId) === String(h._id)).length
      const target = h.targetDays || 7
      return { habit: h, done, target, pct: Math.min(100, Math.round((done / Math.max(1, target)) * 100)) }
    })
    .sort((a, b) => b.pct - a.pct),
)

const topHabit = computed(() => perHabit.value[0] ?? null)

const categoryData = computed(() => {
  const map: Record<string, string> = {}
  for (const h of habits.value) map[h._id] = h.category
  const counts: Record<string, number> = {}
  for (const l of thisWeekLogs.value) {
    const cat = map[l.habitId]
    if (!cat) continue
    counts[cat] = (counts[cat] || 0) + 1
  }
  return Object.entries(counts).map(([name, value]) => ({ name, value }))
})

const streakBoard = computed(() => {
  const out: Record<string, { current: number; longest: number }> = {}
  for (const h of habits.value) {
    const keys = logs.value
      .filter((l) => String(l.habitId) === String(h._id))
      .map((l) => l.completedDate)
      .sort()
      .reverse()
    out[h._id] = streakFromKeys(keys)
  }
  return out
})

const activeStreaks = computed(() =>
  Object.values(streakBoard.value).filter((s) => s.current > 0).length,
)

const activeHabits = computed(() => habits.value.filter((h) => !h.isArchived))

type DayChartRecord = {
  x: number
  completions: number
}

type ComparisonChartRecord = {
  x: number
  lastWeek: number
  thisWeek: number
}

type StackedBarDatum = {
  datum: DayChartRecord
}

const dailyChartData = computed<DayChartRecord[]>(() =>
  dailyData.value.map((datum, index) => ({ x: index, completions: datum.count })),
)

const comparisonChartData = computed<ComparisonChartRecord[]>(() =>
  compareData.value.map((datum, index) => ({
    x: index,
    lastWeek: datum['Last week'],
    thisWeek: datum['This week'],
  })),
)

const dailyX = (d: DayChartRecord) => d.x
const dailyY = [(d: DayChartRecord) => d.completions]
const comparisonX = (d: ComparisonChartRecord) => d.x
const groupedBarY = [
  (d: ComparisonChartRecord) => d.lastWeek,
  (d: ComparisonChartRecord) => d.thisWeek,
]
const groupedBarColor = (_: ComparisonChartRecord, index: number) =>
  index === 0 ? '#cbd5e1' : '#f59e0b'
const dayTickFormat = (value: number) => dailyData.value[value]?.label ?? ''
const comparisonTickFormat = (value: number) => compareData.value[value]?.label ?? ''
const dayTickValues = computed(() => dailyChartData.value.map((datum) => datum.x))
const comparisonTickValues = computed(() => comparisonChartData.value.map((datum) => datum.x))

const dailySvgDefs = `
  <linearGradient id="insights-day-bar-gradient" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#fcd34d" />
    <stop offset="100%" stop-color="#d97706" />
  </linearGradient>
`

const dailyTooltipTriggers = {
  [StackedBar.selectors.bar]: ({ datum }: StackedBarDatum) =>
    `<div style="font-weight: 600; margin-bottom: 4px">${dayTickFormat(datum.x)}</div><div style="color: var(--text-soft); font-size: 12px">${datum.completions} completion${datum.completions === 1 ? '' : 's'}</div>`,
}

const comparisonTooltipTriggers = {
  [GroupedBar.selectors.bar]: (datum: ComparisonChartRecord, index: number) => {
    const label = comparisonTickFormat(datum.x)
    const isLastWeek = index % 2 === 0
    const value = isLastWeek ? datum.lastWeek : datum.thisWeek
    const seriesName = isLastWeek ? 'Last week' : 'This week'
    const color = isLastWeek ? '#cbd5e1' : '#f59e0b'

    return `<div style="font-weight: 600; margin-bottom: 4px">${label}</div><div style="color: ${color}; font-size: 12px">${seriesName}: ${value} completion${value === 1 ? '' : 's'}</div>`
  },
}
</script>

<template>
  <div class="space-y-6 animate-fade-in">
    <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
      <div>
        <h1 class="text-2xl md:text-3xl font-semibold tracking-tight">Weekly insights</h1>
        <p class="text-sm text-muted mt-0.5 inline-flex items-center gap-2">
          <CalendarRange :size="14" />
          {{ format(thisWeek[0]!.date, 'MMM d') }} — {{ format(thisWeek[6]!.date, 'MMM d, yyyy') }}
        </p>
      </div>
      <button class="btn-secondary" @click="generateReport" :disabled="reportLoading">
        <RefreshCw :size="14" :class="reportLoading ? 'animate-spin' : ''" />
        Regenerate report
      </button>
    </div>

    <LoadingSpinner v-if="loading" full />

    <template v-else>
      <!-- AI report -->
      <div class="card p-6 relative overflow-hidden">
        <div
          class="absolute inset-0 pointer-events-none opacity-50"
          style="background: radial-gradient(circle at 0% 0%, rgba(251,191,36,0.22), transparent 55%), radial-gradient(circle at 100% 100%, rgba(236,72,153,0.12), transparent 55%)"
        />
        <div class="relative">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded-xl bg-linear-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center shadow-lg shadow-brand-500/30">
              <Sparkles :size="18" />
            </div>
            <div class="flex-1">
              <div class="text-sm font-semibold">AI Weekly Report</div>
              <div class="text-xs text-muted">
                {{ reportGeneratedAt ? `Generated ${reportGeneratedAt.toLocaleString()}` : 'Personalised review of your last 7 days' }}
              </div>
            </div>
          </div>

          <div v-if="reportLoading && !report" class="flex items-center gap-2 text-sm text-soft py-6">
            <RefreshCw :size="14" class="animate-spin" />
            Analysing your week...
          </div>

          <Markdown v-if="report" class="glass rounded-xl p-4 text-sm" :content="report" />

          <button v-if="!report && !reportLoading" class="btn-primary" @click="generateReport">
            <Sparkles :size="14" /> Generate report
          </button>
        </div>
      </div>

      <!-- Summary cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="card p-4">
          <div class="flex items-center gap-2 text-xs font-medium text-muted">
            <Activity :size="14" /> Completions
          </div>
          <div class="mt-1 flex items-baseline gap-2">
            <div class="text-2xl font-semibold">{{ totalDone }}</div>
            <span
              v-if="delta > 0"
              class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-emerald-500 bg-emerald-500/10"
            >
              <TrendingUp :size="12" /> +{{ delta }} (+{{ deltaPct }}%)
            </span>
            <span
              v-else-if="delta < 0"
              class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-rose-500 bg-rose-500/10"
            >
              <TrendingDown :size="12" /> {{ delta }} ({{ deltaPct }}%)
            </span>
            <span
              v-else
              class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-faint"
              style="background: var(--chip-bg)"
            >
              <Minus :size="12" /> no change
            </span>
          </div>
          <div class="text-xs text-muted mt-0.5">vs last week</div>
        </div>
        <div class="card p-4">
          <div class="flex items-center gap-2 text-xs font-medium text-muted">
            <TrendingUp :size="14" /> Completion rate
          </div>
          <div class="text-2xl font-semibold mt-1">{{ completionRate }}%</div>
          <div class="text-xs text-muted mt-0.5">{{ totalDone }}/{{ totalSlots }} slots</div>
        </div>
        <div class="card p-4">
          <div class="flex items-center gap-2 text-xs font-medium text-muted">
            <CalendarRange :size="14" /> Best day
          </div>
          <div class="text-2xl font-semibold mt-1">{{ bestDay?.count ? bestDay.label : '—' }}</div>
          <div class="text-xs text-muted mt-0.5">
            {{ bestDay?.count ? `${bestDay.count} habit${bestDay.count === 1 ? '' : 's'}` : 'no data' }}
          </div>
        </div>
        <div class="card p-4">
          <div class="flex items-center gap-2 text-xs font-medium text-muted">
            <Trophy :size="14" /> Top habit
          </div>
          <div v-if="topHabit?.done" class="mt-1 flex items-center gap-1.5 truncate">
            <span class="text-xl">{{ topHabit.habit.icon }}</span>
            <span class="font-medium truncate">{{ topHabit.habit.name }}</span>
          </div>
          <div v-else class="text-2xl font-semibold mt-1">—</div>
          <div class="text-xs text-muted mt-0.5">
            {{ topHabit?.done ? `${topHabit.done}/${topHabit.target} this week` : 'no completions' }}
          </div>
        </div>
      </div>

      <!-- Charts row 1 -->
      <div class="grid lg:grid-cols-2 gap-5">
        <div class="card p-5">
          <div class="text-sm font-medium mb-3">Completions by day</div>
          <div v-if="dailyData.length" class="insight-chart">
            <VisXYContainer
              :data="dailyChartData"
              :height="240"
              :margin="{ top: 8, right: 8, bottom: 32, left: 28 }"
              :svgDefs="dailySvgDefs"
            >
              <VisStackedBar
                :x="dailyX"
                :y="dailyY"
                color="url(#insights-day-bar-gradient)"
                :barPadding="0.2"
                :roundedCorners="6"
              />
              <VisAxis
                type="x"
                :tickValues="dayTickValues"
                :tickFormat="dayTickFormat"
                :gridLine="false"
                :domainLine="false"
                :tickLine="false"
                tickTextColor="var(--text-muted)"
              />
              <VisAxis
                type="y"
                :gridLine="false"
                :domainLine="false"
                :tickLine="false"
                tickTextColor="var(--text-muted)"
              />
              <VisTooltip :triggers="dailyTooltipTriggers" />
            </VisXYContainer>
          </div>
          <div v-else class="text-sm text-muted py-10 text-center">No data yet.</div>
        </div>

        <div class="card p-5">
          <div class="text-sm font-medium mb-3">This week vs last week</div>
          <div v-if="compareData.length" class="insight-chart">
            <VisXYContainer
              :data="comparisonChartData"
              :height="240"
              :margin="{ top: 8, right: 8, bottom: 32, left: 28 }"
            >
              <VisGroupedBar
                :x="comparisonX"
                :y="groupedBarY"
                :color="groupedBarColor"
                :groupPadding="0.16"
                :barPadding="0.12"
                :roundedCorners="4"
              />
              <VisAxis
                type="x"
                :tickValues="comparisonTickValues"
                :tickFormat="comparisonTickFormat"
                :gridLine="false"
                :domainLine="false"
                :tickLine="false"
                tickTextColor="var(--text-muted)"
              />
              <VisAxis
                type="y"
                :gridLine="false"
                :domainLine="false"
                :tickLine="false"
                tickTextColor="var(--text-muted)"
              />
              <VisTooltip :triggers="comparisonTooltipTriggers" />
            </VisXYContainer>
            <div class="flex justify-center gap-4 pt-1 text-xs text-muted">
              <span class="inline-flex items-center gap-1.5"><i class="chart-legend-dot chart-legend-last" />Last week</span>
              <span class="inline-flex items-center gap-1.5"><i class="chart-legend-dot chart-legend-this" />This week</span>
            </div>
          </div>
          <div v-else class="text-sm text-muted py-10 text-center">No data yet.</div>
        </div>
      </div>

      <!-- Charts row 2 -->
      <div class="grid lg:grid-cols-[1fr_1.4fr] gap-5">
        <CategoryPieChart :data="categoryData" />

        <div class="card p-5">
          <div class="flex items-center justify-between mb-3">
            <div class="text-sm font-medium">Habit performance</div>
            <div class="text-xs text-muted">vs target this week</div>
          </div>
          <div v-if="!perHabit.length" class="text-sm text-muted py-10 text-center">
            No active habits.
          </div>
          <div v-else class="space-y-3">
            <div v-for="{ habit, done, target, pct } in perHabit" :key="habit._id">
              <div class="flex items-center justify-between text-sm mb-1">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="text-lg shrink-0">{{ habit.icon }}</span>
                  <span class="truncate">{{ habit.name }}</span>
                </div>
                <span class="text-muted text-xs">{{ done }}/{{ target }} · {{ pct }}%</span>
              </div>
              <div class="h-2 rounded-full overflow-hidden" :style="{ background: 'var(--chip-bg)' }">
                <div
                  class="h-full rounded-full transition-all"
                  :style="{ width: pct + '%', background: habit.color, boxShadow: pct === 100 ? `0 0 12px ${habit.color}88` : 'none' }"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Streak board -->
      <div v-if="activeHabits.length" class="card p-5">
        <div class="flex items-center justify-between mb-3">
          <div class="text-sm font-medium">Active streaks</div>
          <div class="text-xs text-muted">{{ activeStreaks }} of {{ activeHabits.length }}</div>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          <div
            v-for="h in activeHabits" :key="h._id"
            class="rounded-xl glass p-3 flex items-center gap-3"
          >
            <span class="w-9 h-9 rounded-lg flex items-center justify-center text-lg shrink-0"
              :style="{ background: h.color + '26', color: h.color }"
            >{{ h.icon }}</span>
            <div class="min-w-0 flex-1">
              <div class="text-sm truncate">{{ h.name }}</div>
              <div :class="['text-xs font-medium', (streakBoard[h._id]?.current || 0) > 0 ? 'text-orange-500' : 'text-faint']">
                🔥 {{ streakBoard[h._id]?.current || 0 }} day{{ (streakBoard[h._id]?.current || 0) === 1 ? '' : 's' }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.insight-chart {
  --vis-axis-grid-line-stroke-color: var(--divider);
  --vis-axis-grid-line-stroke-dasharray: none;
  --vis-tooltip-background-color: var(--chart-tooltip-bg);
  --vis-tooltip-border-color: var(--chart-tooltip-border);
  --vis-tooltip-text-color: var(--text);
  --vis-tooltip-backdrop-filter: blur(12px);
  --vis-tooltip-box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
  --vis-tooltip-border-radius: 10px;
}

.chart-legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 9999px;
}

.chart-legend-last {
  background: #cbd5e1;
}

.chart-legend-this {
  background: #f59e0b;
}
</style>
