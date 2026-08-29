<script setup lang="ts">
import { computed } from 'vue'
import { VisAxis, VisStackedBar, VisTooltip, VisXYContainer } from '@unovis/vue'
import { StackedBar } from '@unovis/ts'

type DataRecord = {
  x: number
  y: number
}

type StackedBarDatum = {
  datum: DataRecord
}

interface ChartDatum {
  label: string
  count: number
}

const props = withDefaults(
  defineProps<{
    data: ChartDatum[]
    title?: string
  }>(),
  { data: () => [], title: 'Last 7 days' },
)

const chartData = computed<DataRecord[]>(() =>
  props.data.map((datum, index) => ({ x: index, y: datum.count })),
)
const x = (d: DataRecord) => d.x
const y = [(d: DataRecord) => d.y]
const xTickFormat = (value: number) => props.data[value]?.label ?? ''
const xTickValues = computed(() => chartData.value.map((datum) => datum.x))
const svgDefs = `
  <linearGradient id="weekly-bar-gradient" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#fcd34d" />
    <stop offset="100%" stop-color="#d97706" />
  </linearGradient>
`
const tooltipTriggers = {
  [StackedBar.selectors.bar]: ({ datum }: StackedBarDatum) => {
    const label = xTickFormat(datum.x)
    return `<div style="font-weight: 600; margin-bottom: 4px">${label}</div><div style="color: var(--text-soft); font-size: 12px">${datum.y} completion${datum.y === 1 ? '' : 's'}</div>`
  },
}
</script>

<template>
  <div class="card p-5">
    <div class="text-sm font-medium mb-3">{{ title }}</div>
    <div v-if="data.length" class="habit-bar-chart">
      <VisXYContainer
        :data="chartData"
        :height="240"
        :margin="{ top: 8, right: 8, bottom: 32, left: 28 }"
        :svgDefs="svgDefs"
      >
        <VisStackedBar
          :x="x"
          :y="y"
          color="url(#weekly-bar-gradient)"
          :barPadding="0.2"
          :roundedCorners="8"
        />
        <VisAxis
          type="x"
          :tickValues="xTickValues"
          :tickFormat="xTickFormat"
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
        <VisTooltip :triggers="tooltipTriggers" />
      </VisXYContainer>
    </div>
    <div v-else class="text-sm text-muted py-10 text-center">No data yet.</div>
  </div>
</template>

<style scoped>
.habit-bar-chart {
  --vis-axis-grid-line-stroke-color: var(--divider);
  --vis-axis-grid-line-stroke-dasharray: none;
  --vis-tooltip-background-color: var(--chart-tooltip-bg);
  --vis-tooltip-border-color: var(--chart-tooltip-border);
  --vis-tooltip-text-color: var(--text);
  --vis-tooltip-backdrop-filter: blur(12px);
  --vis-tooltip-box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
  --vis-tooltip-border-radius: 10px;
}
</style>
