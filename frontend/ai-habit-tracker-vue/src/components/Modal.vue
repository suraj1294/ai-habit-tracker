<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'
import { X } from '@lucide/vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title?: string
    maxWidth?: string
  }>(),
  { maxWidth: 'max-w-lg' },
)

const emit = defineEmits<{
  close: []
}>()

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.open) emit('close')
}

watch(
  () => props.open,
  (val) => {
    document.body.style.overflow = val ? 'hidden' : ''
  },
)

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 dark:bg-black/60 backdrop-blur-md animate-fade-in"
      @click="emit('close')"
    >
      <div
        :class="[maxWidth, 'w-full max-h-[90vh] glass-strong rounded-2xl animate-slide-up shadow-2xl flex flex-col overflow-hidden']"
        @click.stop
      >
        <div class="flex items-center justify-between px-6 pt-6 pb-3 shrink-0">
          <h3 class="text-lg font-semibold">{{ title }}</h3>
          <button class="btn-ghost p-2" @click="emit('close')" aria-label="Close">
            <X :size="18" />
          </button>
        </div>
        <div class="px-6 pb-6 overflow-y-auto flex-1 min-h-0">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>
