<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { Check, Flame, Pencil, Trash2, Archive } from '@lucide/vue'

const props = defineProps<{
  habit: any
  completed: boolean
  streak?: number
}>()

const emit = defineEmits<{
  toggle: []
  edit: []
  delete: []
  archive: []
}>()

const menu = ref(false)
const menuPos = ref({ top: 0, left: 0 })
const triggerRef = ref<HTMLElement | null>(null)
const menuWidth = 160
const menuHeight = 132

const openMenu = async () => {
  menu.value = !menu.value
  if (!menu.value) return
  await nextTick()
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const flipUp = rect.bottom + menuHeight + 8 > window.innerHeight
  menuPos.value = {
    top: flipUp ? rect.top - menuHeight - 4 : rect.bottom + 4,
    left: rect.right - menuWidth,
  }
}

const closeMenu = () => {
  menu.value = false
}

const onScrollOrResize = () => {
  if (menu.value) menu.value = false
}

onMounted(() => {
  window.addEventListener('scroll', onScrollOrResize, true)
  window.addEventListener('resize', onScrollOrResize)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScrollOrResize, true)
  window.removeEventListener('resize', onScrollOrResize)
})
</script>

<template>
  <div
    :class="[
      'card p-4 flex items-center gap-4 transition',
      completed ? 'ring-1 ring-brand-500/10 bg-brand-500/5 dark:bg-brand-500/3' : '',
    ]"
  >
    <div
      class="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
      :style="{ background: habit.color + '26', color: habit.color }"
    >
      {{ habit.icon }}
    </div>

    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2">
        <div class="font-medium truncate">{{ habit.name }}</div>
        <span class="chip">{{ habit.category }}</span>
      </div>
      <div v-if="habit.description" class="text-sm text-muted truncate mt-0.5">
        {{ habit.description }}
      </div>
    </div>

    <div class="hidden sm:flex items-center gap-1 text-sm text-soft">
      <Flame
        :size="16"
        :class="streak && streak > 0 ? 'text-orange-500' : 'text-faint'"
      />
      <span class="font-medium">{{ streak || 0 }}</span>
    </div>

    <div class="relative">
      <button
        ref="triggerRef"
        class="btn-ghost p-2"
        @click="openMenu"
        aria-label="Habit options"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="3" cy="8" r="1.5" />
          <circle cx="8" cy="8" r="1.5" />
          <circle cx="13" cy="8" r="1.5" />
        </svg>
      </button>

      <Teleport to="body">
        <template v-if="menu">
          <div class="fixed inset-0 z-[100]" @click="closeMenu" />
          <div
            class="fixed z-[110] glass-strong rounded-xl py-1 w-40 shadow-xl animate-fade-in"
            :style="{ top: menuPos.top + 'px', left: menuPos.left + 'px' }"
          >
            <button
              class="w-full flex items-center gap-2 px-3 py-2 text-sm text-soft hover:bg-[var(--surface-hover)]"
              @click="closeMenu(); emit('edit')"
            >
              <Pencil :size="14" /> Edit
            </button>
            <button
              class="w-full flex items-center gap-2 px-3 py-2 text-sm text-soft hover:bg-[var(--surface-hover)]"
              @click="closeMenu(); emit('archive')"
            >
              <Archive :size="14" />
              {{ habit.isArchived ? 'Unarchive' : 'Archive' }}
            </button>
            <button
              class="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-500 hover:bg-rose-500/10"
              @click="closeMenu(); emit('delete')"
            >
              <Trash2 :size="14" /> Delete
            </button>
          </div>
        </template>
      </Teleport>
    </div>

    <button
      @click="emit('toggle')"
      :class="[
        'shrink-0 w-11 h-11 rounded-full flex items-center justify-center transition',
        completed
          ? 'bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-500/40 animate-pop'
          : 'bg-amber-100 border-2 border-amber-400 text-amber-400 hover:border-amber-400 hover:text-amber-400',
      ]"
      :aria-label="completed ? 'Mark incomplete' : 'Mark complete'"
    >
      <Check :size="20" stroke-width="3" />
    </button>
  </div>
</template>
