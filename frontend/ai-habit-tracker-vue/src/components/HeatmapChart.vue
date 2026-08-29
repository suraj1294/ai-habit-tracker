<script setup lang="ts">
import { computed } from 'vue'
import { format, parseISO } from 'date-fns'

const props = withDefaults(defineProps<{ data: { date: string; count: number }[] }>(), {
  data: () => [],
})

const levelColor = (count: number, max: number) => {
  if (!count) return 'var(--heat-0)'
  const ratio = count / Math.max(1, max)
  if (ratio < 0.25) return 'var(--heat-1)'
  if (ratio < 0.5) return 'var(--heat-2)'
  if (ratio < 0.85) return 'var(--heat-3)'
  return 'var(--heat-4)'
}

const { cols, max } = computed(() => {
  if (!props.data.length) return { cols: [], max: 0 }
  const max = Math.max(...props.data.map((d) => d.count))
  const cols: ({ date: string; count: number } | null)[][] = []
  let col: ({ date: string; count: number } | null)[] = []
  props.data.forEach((d, i) => {
    const dow = new Date(d.date).getDay()
    const shifted = (dow + 6) % 7
    if (i === 0) {
      for (let j = 0; j < shifted; j++) col.push(null)
    }
    col.push(d)
    if (shifted === 6) {
      cols.push(col)
      col = []
    }
  })
  if (col.length) {
    while (col.length < 7) col.push(null)
    cols.push(col)
  }
  return { cols, max }
}).value

const totalCount = props.data.reduce((s, d) => s + d.count, 0)
</script>

<template>
  <div class="card p-5">
    <div class="flex items-center justify-between mb-3">
      <div>
        <div class="text-sm font-medium">Consistency</div>
        <div class="text-xs text-muted">
          {{ totalCount }} completions in the last 90 days
        </div>
      </div>
      <div class="flex items-center gap-1.5 text-xs text-muted">
        Less
        <span
          v-for="(r, i) in [0, 0.2, 0.5, 0.8, 1]"
          :key="i"
          class="w-3 h-3 rounded-sm"
          :style="{ background: levelColor(r * Math.max(max, 1), Math.max(max, 1)) }"
        />
        More
      </div>
    </div>

    <div class="overflow-x-auto">
      <div class="flex gap-1">
        <div v-for="(col, ci) in cols" :key="ci" class="flex flex-col gap-1">
          <template v-for="(d, ri) in col" :key="ri">
            <div
              v-if="d"
              class="w-3.5 h-3.5 rounded-sm transition-colors"
              :style="{ background: levelColor(d.count, max) }"
              :title="`${format(parseISO(d.date), 'MMM d, yyyy')} — ${d.count} completion${d.count === 1 ? '' : 's'}`"
            />
            <div v-else class="w-3.5 h-3.5" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>
