<script setup lang="ts">
import { Check } from '@lucide/vue'
import { weekKeys } from '../utils/dateHelpers'

const props = withDefaults(
  defineProps<{
    habits: any[]
    logsByHabit: Record<string, string[]>
    days?: { key: string; label: string; short: string; date: Date }[]
  }>(),
  {},
)

const days = props.days || weekKeys()
const todayKey = new Date().toISOString().slice(0, 10)
</script>

<template>
  <div v-if="!habits.length" class="card p-6 text-center text-muted text-sm">
    Create a habit to see your weekly grid.
  </div>

  <div v-else class="card w-full max-w-full overflow-x-auto p-5">
    <div class="min-w-max">
      <div
        class="grid grid-cols-[180px_repeat(7,minmax(0,1fr))] gap-2 items-center mb-2"
      >
        <div class="text-xs font-medium text-muted uppercase tracking-wider">
          Habit
        </div>
        <div
          v-for="d in days"
          :key="d.key"
          :class="[
            'text-center text-xs font-medium',
            d.key === todayKey
              ? 'text-brand-600 dark:text-brand-300'
              : 'text-muted',
          ]"
        >
          <div>{{ d.label }}</div>
          <div class="text-faint">{{ d.short }}</div>
        </div>
      </div>

      <div
        v-for="h in habits"
        :key="h._id"
        class="grid grid-cols-[180px_repeat(7,minmax(0,1fr))] gap-2 items-center py-2 border-t divider"
      >
        <div class="flex items-center gap-2 min-w-0">
          <span
            class="w-7 h-7 rounded-lg flex items-center justify-center text-base shrink-0"
            :style="{ background: h.color + '26', color: h.color }"
          >
            {{ h.icon }}
          </span>
          <span class="text-sm truncate">{{ h.name }}</span>
        </div>
        <div
          v-for="d in days"
          :key="d.key"
          class="flex items-center justify-center"
        >
          <div
            v-if="(logsByHabit[h._id] || []).includes(d.key)"
            class="w-7 h-7 rounded-lg flex items-center justify-center text-white shadow-md"
            :style="{
              background: h.color,
              boxShadow: `0 4px 12px ${h.color}55`,
            }"
          >
            <Check :size="14" stroke-width="3" />
          </div>
          <div v-else class="w-7 h-7 rounded-lg" :style="{ background: 'var(--chip-bg)' }" />
        </div>
      </div>
    </div>
  </div>
</template>
