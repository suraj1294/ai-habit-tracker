<script setup lang="ts">
import type { Component } from 'vue'
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  CheckCircle2,
  Flame,
  Moon,
  Sparkles,
  Sun,
  Target,
} from '@lucide/vue'
import OrbitingHabits from '../components/OrbitingHabits.vue'
import { useThemeStore } from '../stores/theme-store'

type Feature = {
  icon: Component
  title: string
  description: string
}

const themeStore = useThemeStore()

const features: Feature[] = [
  {
    icon: CheckCircle2,
    title: 'Track daily habits',
    description: 'One-click check-offs with progress rings, streaks and a 90-day heatmap.',
  },
  {
    icon: Brain,
    title: 'AI weekly insights',
    description: 'Personalised reports on what worked, what struggled, and what to try next.',
  },
  {
    icon: Flame,
    title: 'Streak recovery coach',
    description: 'When streaks break, AI generates a gentle 3-day comeback plan.',
  },
  {
    icon: BarChart3,
    title: 'Beautiful statistics',
    description: 'See patterns across days, weeks, categories — with an AI chat built-in.',
  },
]

const previewHabits = [
  { icon: '💧', name: 'Drink 2L water', done: true, streak: 12 },
  { icon: '📚', name: 'Read 20 minutes', done: true, streak: 7 },
  { icon: '🏃', name: 'Morning run', done: false, streak: 3 },
]

const previewStats = [
  { label: 'Streaks', value: '4' },
  { label: 'This week', value: '86%' },
  { label: 'Best ever', value: '28d' },
]
</script>

<template>
  <div class="min-h-screen">
    <header class="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
      <RouterLink to="/" class="flex items-center gap-2">
        <div
          class="w-9 h-9 rounded-xl bg-linear-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center shadow-lg shadow-brand-500/30"
        >
          <Sparkles :size="18" />
        </div>
        <span class="font-semibold text-lg">AI Habit Tracker</span>
      </RouterLink>
      <nav class="flex items-center gap-2">
        <button class="btn-ghost p-2.5" aria-label="Toggle theme" @click="themeStore.toggle">
          <Sun v-if="themeStore.theme === 'dark'" :size="16" />
          <Moon v-else :size="16" />
        </button>
        <RouterLink to="/login" class="btn-ghost">Log in</RouterLink>
        <RouterLink to="/register" class="btn-primary">Get started</RouterLink>
      </nav>
    </header>

    <section class="max-w-6xl mx-auto px-6 pt-10 md:pt-16 pb-16">
      <div class="grid lg:grid-cols-12 gap-10 lg:gap-6 items-center">
        <div class="lg:col-span-8 text-center lg:text-left order-2 lg:order-1">
          <div
            class="inline-flex items-center gap-1.5 chip mb-5 bg-brand-500/15 text-brand-700 dark:text-brand-300"
          >
            <Sparkles :size="12" /> AI-powered habit coach
          </div>
          <h1 class="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.08]">
            Build habits that stick,<br />
            with an AI that actually
            <span class="bg-linear-to-br from-brand-400 to-brand-700 bg-clip-text text-transparent"
              >knows you</span
            >.
          </h1>
          <p class="mt-5 text-soft text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
            Track your habits, watch your streaks grow, and let AI turn your data into real
            encouragement — not generic motivation.
          </p>
          <div class="mt-8 flex items-center justify-center lg:justify-start gap-3">
            <RouterLink to="/register" class="btn-primary px-5 py-3 text-base"
              >Start free <ArrowRight :size="16"
            /></RouterLink>
            <RouterLink to="/login" class="btn-secondary px-5 py-3 text-base"
              >I have an account</RouterLink
            >
          </div>
        </div>
        <div class="lg:col-span-4 order-1 lg:order-2 flex justify-center lg:-mr-36">
          <OrbitingHabits />
        </div>
      </div>

      <div class="mt-14 md:mt-20 grid md:grid-cols-2 gap-6">
        <div class="card p-6 relative overflow-hidden">
          <div
            class="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300 mb-2"
          >
            Today
          </div>
          <div class="space-y-3">
            <div
              v-for="habit in previewHabits"
              :key="habit.name"
              :class="[
                'flex items-center gap-3 rounded-xl glass p-3',
                habit.done && 'ring-1 ring-brand-500/30',
              ]"
            >
              <span class="w-9 h-9 rounded-lg bg-brand-500/15 flex items-center justify-center">{{
                habit.icon
              }}</span>
              <div class="flex-1 text-sm font-medium">{{ habit.name }}</div>
              <div class="flex items-center gap-1 text-xs text-muted">
                <Flame :size="12" class="text-orange-500" />{{ habit.streak }}
              </div>
              <div
                :class="[
                  'w-7 h-7 rounded-full flex items-center justify-center',
                  habit.done
                    ? 'bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-500/30'
                    : 'border-2 border-[var(--surface-border)]',
                ]"
              >
                <CheckCircle2 v-if="habit.done" :size="14" />
              </div>
            </div>
          </div>
        </div>

        <div class="card p-6 relative overflow-hidden">
          <div
            class="absolute inset-0 pointer-events-none opacity-60"
            style="
              background: radial-gradient(
                circle at 0% 0%,
                rgba(99, 102, 241, 0.22),
                transparent 55%
              );
            "
          />
          <div class="relative">
            <div
              class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300 mb-2"
            >
              <Sparkles :size="12" />AI Weekly Report
            </div>
            <p class="text-sm leading-relaxed">
              Big week for hydration — 7/7 on <b>Drink 2L water</b>! Your morning runs slipped to
              3/5 on weekdays. Consistency pattern: you're strongest Mon–Wed. Try prepping shoes by
              the door tonight to protect tomorrow's momentum. Proud of you.
            </p>
            <div class="mt-6 grid grid-cols-3 gap-3">
              <div v-for="stat in previewStats" :key="stat.label" class="glass rounded-xl p-3">
                <div class="text-lg font-semibold">{{ stat.value }}</div>
                <div class="text-xs text-muted">{{ stat.label }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="max-w-6xl mx-auto px-6 py-16 border-t divider">
      <div class="text-center max-w-2xl mx-auto mb-10">
        <h2 class="text-3xl md:text-4xl font-semibold tracking-tight">
          Everything you need, nothing you don't
        </h2>
        <p class="mt-3 text-soft">
          Clean tracking, deep stats, and AI features that understand your actual data.
        </p>
      </div>
      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="feature in features" :key="feature.title" class="card p-5">
          <div
            class="w-10 h-10 rounded-xl bg-brand-500/15 text-brand-600 dark:text-brand-300 flex items-center justify-center mb-3"
          >
            <component :is="feature.icon" :size="18" />
          </div>
          <div class="font-medium">{{ feature.title }}</div>
          <div class="text-sm text-soft mt-1 leading-relaxed">{{ feature.description }}</div>
        </div>
      </div>
    </section>

    <section class="max-w-6xl mx-auto px-6 py-16">
      <div
        class="relative p-10 text-center rounded-2xl overflow-hidden bg-linear-to-br from-brand-600 to-brand-900 text-white shadow-2xl shadow-brand-500/30"
      >
        <div
          class="absolute inset-0 pointer-events-none opacity-50"
          style="
            background:
              radial-gradient(circle at 20% 10%, rgba(255, 255, 255, 0.25), transparent 55%),
              radial-gradient(circle at 80% 80%, rgba(236, 72, 153, 0.3), transparent 55%);
          "
        />
        <div class="relative">
          <div class="flex items-center justify-center gap-2 mb-3">
            <Target :size="18" /><Activity :size="18" /><Sparkles :size="18" />
          </div>
          <h2 class="text-3xl md:text-4xl font-semibold tracking-tight">
            Your first streak is 3 clicks away.
          </h2>
          <p class="mt-3 text-brand-100 max-w-lg mx-auto">
            Create your account, add a habit, check it off. That's the whole onboarding.
          </p>
          <RouterLink
            to="/register"
            class="mt-6 inline-flex items-center gap-2 rounded-xl bg-white text-brand-700 px-5 py-3 text-sm font-semibold hover:bg-brand-50 transition shadow-xl"
            >Create my account <ArrowRight :size="16"
          /></RouterLink>
        </div>
      </div>
    </section>

    <footer class="max-w-6xl mx-auto px-6 py-8 text-center text-xs text-faint border-t divider">
      Built with MERN · AI Habit Tracker © {{ new Date().getFullYear() }}
    </footer>
  </div>
</template>
