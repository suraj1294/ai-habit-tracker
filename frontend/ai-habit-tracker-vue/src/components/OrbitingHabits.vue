<script setup lang="ts">
import type { Component } from 'vue'
import { BookOpen, Dumbbell, Droplets, Goal, PenTool, PersonStanding, Sparkles } from '@lucide/vue'
import { useThemeStore } from '../stores/theme-store'

type OrbitName = 'outer' | 'middle' | 'inner'

type Orbit = {
  inset: string
  duration: number
  planet: number
}

type OrbitHabit = {
  icon: Component
  color: string
  orbit: OrbitName
  delay: number
  reverse?: boolean
}

const orbits: Record<OrbitName, Orbit> = {
  outer: { inset: '0%', duration: 32, planet: 52 },
  middle: { inset: '18%', duration: 24, planet: 46 },
  inner: { inset: '36%', duration: 18, planet: 40 },
}

const habits: OrbitHabit[] = [
  { icon: Droplets, color: '#0ea5e9', orbit: 'outer', delay: 0 },
  { icon: PersonStanding, color: '#ef4444', orbit: 'outer', delay: -10 },
  { icon: BookOpen, color: '#6366f1', orbit: 'outer', delay: -20 },
  { icon: Goal, color: '#8b5cf6', orbit: 'middle', delay: -4, reverse: true },
  { icon: Dumbbell, color: '#f59e0b', orbit: 'middle', delay: -16, reverse: true },
  { icon: PenTool, color: '#ec4899', orbit: 'inner', delay: -2 },
  { icon: Goal, color: '#10b981', orbit: 'inner', delay: -10 },
]

const stars = [
  [8, 12, 3, -0.2], [16, 73, 2, -1.1], [22, 34, 4, -2], [33, 89, 3, -0.7],
  [42, 7, 2, -1.8], [51, 58, 3, -0.4], [62, 20, 4, -1.4], [70, 77, 2, -2.3],
  [79, 40, 3, -0.9], [88, 11, 2, -1.6], [91, 65, 4, -0.5], [38, 45, 2, -2.1],
  [11, 49, 3, -1.3], [57, 93, 2, -0.8],
] as const

const themeStore = useThemeStore()
</script>

<template>
  <div
    :class="['orbit-scene', themeStore.theme === 'dark' && 'is-dark']"
    class="relative mx-auto w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] lg:w-[460px] lg:h-[460px]"
  >
    <span
      v-for="([top, left, size, delay], index) in stars"
      :key="index"
      class="absolute rounded-full bg-amber-400/70 dark:bg-amber-200/70"
      :style="{ top: `${top}%`, left: `${left}%`, width: `${size}px`, height: `${size}px`, animation: `twinkle ${2.5 + (index % 3)}s ease-in-out ${delay}s infinite` }"
    />

    <div
      v-for="(orbit, name) in orbits"
      :key="name"
      class="absolute rounded-full border border-dashed border-[var(--surface-border)] dark:border-white/10"
      :style="{ inset: orbit.inset }"
    />

    <div class="orbit-halo" />
    <div class="orbit-sun">
      <Sparkles class="w-1/2 h-1/2" :stroke-width="1.5" />
    </div>

    <div
      v-for="(habit, index) in habits"
      :key="index"
      class="absolute rounded-full"
      :style="{
        inset: orbits[habit.orbit].inset,
        animation: `${habit.reverse ? 'orbit-reverse' : 'orbit'} ${orbits[habit.orbit].duration}s linear ${habit.delay}s infinite`,
      }"
    >
      <div
        class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl flex items-center justify-center backdrop-blur-md glass-strong"
        :style="{
          width: `${orbits[habit.orbit].planet}px`,
          height: `${orbits[habit.orbit].planet}px`,
          background: `${habit.color}33`,
          borderColor: `${habit.color}55`,
          boxShadow: `0 8px 28px ${habit.color}55, 0 0 0 1px ${habit.color}33`,
          color: habit.color,
          animation: `${habit.reverse ? 'orbit' : 'orbit-reverse'} ${orbits[habit.orbit].duration}s linear ${habit.delay}s infinite`,
        }"
      >
        <component :is="habit.icon" :size="orbits[habit.orbit].planet * 0.45" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.orbit-halo,
.orbit-sun {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 9999px;
}

.orbit-halo {
  width: 34%;
  height: 34%;
  background: radial-gradient(circle, rgba(251, 191, 36, 0.24), transparent 70%);
  animation: pulse-ring 4.5s ease-in-out infinite;
}

.orbit-sun {
  width: 20%;
  height: 20%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #b45309;
  background: radial-gradient(circle at 30% 25%, #fff, #fef3c7 45%, #fde68a 100%);
  border: 1px solid rgba(255, 255, 255, 0.8);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 8px 24px rgba(217, 119, 6, 0.22), 0 2px 6px rgba(217, 119, 6, 0.14);
}

.orbit-scene.is-dark .orbit-sun {
  color: #fde68a;
  background: radial-gradient(circle at 30% 25%, rgba(253, 224, 71, 0.4), rgba(251, 191, 36, 0.24) 60%, rgba(217, 119, 6, 0.2));
  border-color: rgba(255, 255, 255, 0.2);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 6px 24px rgba(251, 191, 36, 0.3);
}
</style>
