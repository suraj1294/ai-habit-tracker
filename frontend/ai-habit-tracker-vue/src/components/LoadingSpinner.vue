<script setup lang="ts">
withDefaults(
  defineProps<{
    full?: boolean
    size?: number
  }>(),
  { full: false, size: 24 },
)
</script>

<template>
  <div v-if="full" class="flex items-center justify-center min-h-screen">
    <div
      class="animate-spin rounded-full border-2 border-ink-200 border-t-brand-600"
      :style="{ width: size + 'px', height: size + 'px' }"
    />
  </div>
  <div
    v-else
    class="animate-spin rounded-full border-2 border-ink-200 border-t-brand-600"
    :style="{ width: size + 'px', height: size + 'px' }"
  />
</template>
