import { createRouter, createWebHistory } from 'vue-router'

import DashboardView from '../views/dashboard.vue'
import HabitsView from '../views/habits.vue'
import WeeklyView from '../views/weekly.vue'
import StatsView from '../views/stats.vue'
import InsightsView from '../views/insights.vue'
import AboutView from '../views/about.vue'
import LandingView from '../views/landing.vue'
import LoginView from '../views/login.vue'
import RegisterView from '../views/register.vue'
import useAuthStore from '../stores/auth-store'
import AppLayout from '../layouts/AppLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'landing',
      component: LandingView,
      meta: { guestOnly: true },
    },
    {
      path: '/',
      component: AppLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: DashboardView,
        },
        {
          path: 'habits',
          name: 'habits',
          component: HabitsView,
        },
        {
          path: 'weekly',
          name: 'weekly',
          component: WeeklyView,
        },
        {
          path: 'stats',
          name: 'stats',
          component: StatsView,
        },
        {
          path: 'insights',
          name: 'insights',
          component: InsightsView,
        },
      ],
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { guestOnly: true },
    },
    {
      path: '/about',
      name: 'about',
      component: AboutView,
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  await authStore.initialize()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: 'dashboard' }
  }

  return true
})

export default router
