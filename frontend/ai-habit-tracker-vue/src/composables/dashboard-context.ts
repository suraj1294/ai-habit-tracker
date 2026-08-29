import { type InjectionKey, type Ref, type ComputedRef, inject } from 'vue'
import type { Habit, HeatmapEntry } from '../types/habits'

export interface DashboardContext {
  habits: Ref<Habit[]>
  completedToday: ComputedRef<Set<string>>
  weekLogsByHabit: ComputedRef<Record<string, string[]>>
  streaksById: ComputedRef<Record<string, { current: number; longest: number }>>
  todayProgress: ComputedRef<number>
  heatmap: Ref<HeatmapEntry[]>
  suggestOpen: Ref<boolean>

  toggleHabit: (habit: Habit) => Promise<void>
  openNewHabit: () => void
  openEditHabit: (habit: Habit) => void
  archiveHabit: (habit: Habit) => Promise<void>
  setDeleteTarget: (habit: Habit | null) => void
}

export const dashboardKey: InjectionKey<DashboardContext> = Symbol('dashboard')

export function useDashboard(): DashboardContext {
  const ctx = inject(dashboardKey)
  if (!ctx) {
    throw new Error('useDashboard() must be used within a dashboard provider (home.vue)')
  }
  return ctx
}
