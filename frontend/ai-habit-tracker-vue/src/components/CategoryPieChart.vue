<script setup lang="ts">
import { VisDonut, VisSingleContainer, VisTooltip } from '@unovis/vue'
import { Donut } from '@unovis/ts'

interface CategoryDatum {
  name: string
  value: number
}

type DonutSegmentDatum = {
  data: CategoryDatum
}

const props = withDefaults(
  defineProps<{ data?: CategoryDatum[] }>(),
  { data: () => [] },
)

const colors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#14b8a6']
const value = (d: CategoryDatum) => d.value
const label = (d: CategoryDatum) => d.name
const color = (_: CategoryDatum, index: number) => colors[index % colors.length]!
const tooltipTriggers = {
  [Donut.selectors.segment]: ({ data }: DonutSegmentDatum) =>
    `<div style="font-weight: 600; margin-bottom: 4px">${data.name}</div><div style="color: var(--text-soft); font-size: 12px">${data.value} completion${data.value === 1 ? '' : 's'}</div>`,
}
</script>

<template>
  <div class="card p-5">
    <div class="text-sm font-medium mb-3">Completions by category</div>
    <div v-if="!data.length" class="text-sm text-muted py-10 text-center">No data yet.</div>
    <template v-else>
      <VisSingleContainer :data="data" :height="240" class="category-donut">
        <VisDonut
          :value="value"
          :label="label"
          :color="color"
          :radius="80"
          :arcWidth="30"
          :padAngle="0.035"
          :cornerRadius="2"
          :showBackground="false"
        />
        <VisTooltip :triggers="tooltipTriggers" />
      </VisSingleContainer>

      <div class="flex flex-wrap justify-center gap-x-4 gap-y-2 pt-2 text-sm">
        <div v-for="(category, index) in props.data" :key="category.name" class="flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: color(category, index) }" />
          <span :style="{ color: color(category, index) }">{{ category.name }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.category-donut {
  --vis-donut-segment-stroke-width: 2px;
  --vis-donut-segment-stroke-color: var(--bg-base);
  --vis-tooltip-background-color: var(--chart-tooltip-bg);
  --vis-tooltip-border-color: var(--chart-tooltip-border);
  --vis-tooltip-text-color: var(--text);
  --vis-tooltip-backdrop-filter: blur(12px);
  --vis-tooltip-box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
  --vis-tooltip-border-radius: 10px;
}
</style>
