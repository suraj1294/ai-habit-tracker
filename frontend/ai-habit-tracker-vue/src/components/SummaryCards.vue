<script setup lang="ts">
import { ListChecks, Flame, Trophy, TrendingUp } from '@lucide/vue'

defineProps<{
  totalHabits: number
  activeStreaks: number
  bestStreak: number
  weekRate: number
}>()
</script>

<template>
  <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
    <div class="card p-4 flex items-center gap-3 overflow-hidden relative">
      <div
        class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style="background: rgba(99, 102, 241, 0.15); color: #6366f1"
      >
        <ListChecks :size="18" />
      </div>
      <div>
        <div class="text-xs font-medium text-muted">Total habits</div>
        <div class="text-xl font-semibold">{{ totalHabits }}</div>
      </div>
    </div>
    <div class="card p-4 flex items-center gap-3 overflow-hidden relative">
      <div
        class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style="background: rgba(249, 115, 22, 0.15); color: #f97316"
      >
        <Flame :size="18" />
      </div>
      <div>
        <div class="text-xs font-medium text-muted">Active streaks</div>
        <div class="text-xl font-semibold">{{ activeStreaks }}</div>
      </div>
    </div>
    <div class="card p-4 flex items-center gap-3 overflow-hidden relative">
      <div
        class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style="background: rgba(245, 158, 11, 0.15); color: #f59e0b"
      >
        <Trophy :size="18" />
      </div>
      <div>
        <div class="text-xs font-medium text-muted">Best streak</div>
        <div class="text-xl font-semibold">{{ bestStreak }}</div>
      </div>
    </div>
    <div class="card p-4 flex items-center gap-3 overflow-hidden relative">
      <div
        class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style="background: rgba(16, 185, 129, 0.15); color: #10b981"
      >
        <TrendingUp :size="18" />
      </div>
      <div>
        <div class="text-xs font-medium text-muted">This week</div>
        <div class="text-xl font-semibold">{{ weekRate }}%</div>
      </div>
    </div>
  </div>
</template>
