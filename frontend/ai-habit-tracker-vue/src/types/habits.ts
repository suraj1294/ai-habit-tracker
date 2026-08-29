export type HabitCategory =
  | 'Health'
  | 'Fitness'
  | 'Learning'
  | 'Mindfulness'
  | 'Productivity'
  | 'Social'
  | 'Finance'
  | 'Creative'
  | 'Other'

export type HabitFrequency = 'daily' | 'weekly'

export interface Habit {
  _id: string
  userId: string
  name: string
  description: string
  category: HabitCategory
  frequency: HabitFrequency
  targetDays: number
  color: string
  icon: string
  isArchived: boolean
  order: number
  createdAt: string
  updatedAt: string
}

export interface HabitLog {
  _id: string
  userId: string
  habitId: string
  completedDate: string
  notes: string
  createdAt: string
  updatedAt: string
}

export interface HeatmapEntry {
  date: string
  count: number
}

export interface HabitInput {
  name: string
  description: string
  category: HabitCategory
  frequency: HabitFrequency
  targetDays: number
  color: string
  icon: string
}

export interface HabitSuggestion {
  name: string
  description: string
  category: HabitCategory
  frequency: HabitFrequency
  icon: string
  reason: string
}
