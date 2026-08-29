<script setup lang="ts">
import { Plus } from '@lucide/vue'
import { useDashboard } from '../../composables/dashboard-context'
import TodayHabitCard from '../TodayHabitCard.vue'
import ProgressRing from '../ProgressRing.vue'

const {
  habits,
  completedToday,
  todayProgress,
  streaksById,
  toggleHabit,
  openNewHabit,
  openEditHabit,
  archiveHabit,
  setDeleteTarget,
} = useDashboard()
</script>

<template>
  <div class="card p-5">
    <div class="flex items-center justify-between mb-4">
      <div>
        <div class="text-sm font-medium">Today's habits</div>
        <div class="text-xs text-muted">
          {{ completedToday.size }} of {{ habits.length }} complete
        </div>
      </div>
      <div class="flex items-center gap-3">
        <div class="relative">
          <ProgressRing :value="todayProgress" :size="52" :stroke="5" />
          <div class="absolute inset-0 flex items-center justify-center text-xs font-semibold">
            {{ todayProgress }}%
          </div>
        </div>
      </div>
    </div>

    <div v-if="habits.length === 0" class="text-center py-8">
      <div class="text-5xl mb-3">🎯</div>
      <div class="font-medium">Let's build your first habit</div>
      <div class="text-sm text-muted mt-1">
        Start small — something you can do in under 5 minutes.
      </div>
      <button class="btn-primary mt-4" @click="openNewHabit">
        <Plus :size="14" />
        Create habit
      </button>
    </div>

    <div v-else class="space-y-2">
      <div v-for="h in habits" :key="h._id">
        <TodayHabitCard
          :habit="h"
          :completed="completedToday.has(String(h._id))"
          :streak="streaksById[h._id]?.current || 0"
          @toggle="toggleHabit(h)"
          @edit="openEditHabit(h)"
          @archive="archiveHabit(h)"
          @delete="setDeleteTarget(h)"
        />
      </div>
    </div>
  </div>
</template>
