<script setup lang="ts">
import { useDashboard } from '../../composables/dashboard-context'
import WeeklyGrid from '../WeeklyGrid.vue'
import HeatmapChart from '../HeatmapChart.vue'
import AIWeeklyReport from '../AIWeeklyReport.vue'

const { habits, weekLogsByHabit, heatmap } = useDashboard()
</script>

<template>
  <AIWeeklyReport />

  <div class="grid lg:grid-cols-12 gap-5">
    <div class="col-span-8 min-w-0">
      <WeeklyGrid :habits="habits" :logs-by-habit="weekLogsByHabit" />
    </div>
    <div class="lg:col-span-4 col-span-8 min-w-0">
      <HeatmapChart :data="heatmap" />
    </div>
  </div>
</template>
