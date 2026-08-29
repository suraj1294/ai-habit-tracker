<script setup lang="ts">
import { reactive } from 'vue'
import { CATEGORIES, COLORS, ICONS } from '../utils/constants'

const props = withDefaults(
  defineProps<{
    initial?: any | null
    submitting?: boolean
  }>(),
  { initial: null, submitting: false },
)

const emit = defineEmits<{
  submit: [data: any]
  cancel: []
}>()

const form = reactive({
  name: props.initial?.name || '',
  description: props.initial?.description || '',
  category: props.initial?.category || 'Health',
  frequency: props.initial?.frequency || 'daily',
  targetDays: props.initial?.targetDays || 7,
  color: props.initial?.color || COLORS[0],
  icon: props.initial?.icon || ICONS[0],
})

const handleSubmit = (e: Event) => {
  e.preventDefault()
  if (!form.name.trim()) return
  emit('submit', {
    ...form,
    targetDays: Number(form.targetDays),
  })
}
</script>

<template>
  <form @submit="handleSubmit" class="space-y-4">
    <div>
      <label class="label">Habit name</label>
      <input
        class="input"
        placeholder="e.g. Drink 2L of water"
        v-model="form.name"
        required
        autofocus
      />
    </div>

    <div>
      <label class="label">Description</label>
      <textarea
        class="input resize-none"
        rows="2"
        placeholder="Why does this habit matter to you?"
        v-model="form.description"
      />
    </div>

    <div class="grid grid-cols-2 gap-3">
      <div>
        <label class="label">Category</label>
        <select class="input" v-model="form.category">
          <option v-for="c in CATEGORIES" :key="c">{{ c }}</option>
        </select>
      </div>
      <div>
        <label class="label">Frequency</label>
        <select class="input" v-model="form.frequency">
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
      </div>
    </div>

    <div>
      <label class="label">
        Target days per week:
        <span class="font-semibold">{{ form.targetDays }}</span>
      </label>
      <input
        type="range"
        min="1"
        max="7"
        v-model.number="form.targetDays"
        class="w-full accent-brand-600"
      />
    </div>

    <div>
      <label class="label">Icon</label>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="i in ICONS"
          :key="i"
          type="button"
          @click="form.icon = i"
          :class="[
            'w-10 h-10 rounded-xl text-xl flex items-center justify-center transition',
            form.icon === i
              ? 'ring-2 ring-brand-500 bg-brand-500/15'
              : 'glass hover:bg-[var(--surface-hover)]',
          ]"
        >
          {{ i }}
        </button>
      </div>
    </div>

    <div>
      <label class="label">Color</label>
      <div class="flex gap-2">
        <button
          v-for="c in COLORS"
          :key="c"
          type="button"
          @click="form.color = c"
          :class="[
            'w-8 h-8 rounded-full transition',
            form.color === c ? 'ring-4 ring-offset-2 ring-offset-[var(--bg-base)] ring-[var(--surface-ring)]' : '',
          ]"
          :style="{ background: c }"
          :aria-label="`Select color ${c}`"
        />
      </div>
    </div>

    <div class="flex justify-end gap-2 pt-2">
      <button type="button" class="btn-secondary" @click="emit('cancel')">
        Cancel
      </button>
      <button type="submit" class="btn-primary" :disabled="submitting">
        {{ submitting ? 'Saving...' : initial ? 'Save changes' : 'Create habit' }}
      </button>
    </div>
  </form>
</template>
