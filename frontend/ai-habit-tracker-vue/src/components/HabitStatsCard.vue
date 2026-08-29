<script setup lang="ts">
import { Flame, Trophy, Target } from '@lucide/vue'

defineProps<{ stat: any }>()
</script>

<template>
  <div class="card p-4 flex items-center gap-4">
    <div
      class="w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0"
      :style="{ background: stat.color + '26', color: stat.color }"
    >
      {{ stat.icon }}
    </div>
    <div class="flex-1 min-w-0">
      <div class="font-medium truncate">{{ stat.name }}</div>
      <div class="text-xs text-muted">{{ stat.category }}</div>
    </div>
    <div class="flex items-center gap-4 text-sm">
      <div class="flex items-center gap-1" title="Current streak">
        <Flame :size="14" class="text-orange-500" />
        <span class="font-medium">{{ stat.currentStreak }}</span>
      </div>
      <div class="flex items-center gap-1" title="Longest streak">
        <Trophy :size="14" class="text-amber-500" />
        <span class="font-medium">{{ stat.longestStreak }}</span>
      </div>
      <div class="hidden sm:flex items-center gap-1" title="30-day count">
        <Target :size="14" class="text-brand-500" />
        <span class="font-medium">{{ stat.completions30d }}/30</span>
      </div>
    </div>
  </div>
</template>
