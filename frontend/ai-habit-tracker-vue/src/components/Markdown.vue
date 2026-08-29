<script setup lang="ts">
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({ html: false })

const props = defineProps<{
  content: string
}>()

const rendered = md.render(props.content)
</script>

<template>
  <div v-html="rendered" />
</template>

<style scoped>
:deep(p) {
  margin-bottom: 0.5rem;
  line-height: 1.6;
}
:deep(p:last-child) {
  margin-bottom: 0;
}
:deep(strong) {
  font-weight: 600;
}
:deep(em) {
  font-style: italic;
}
:deep(ul) {
  list-style: disc;
  padding-left: 1.25rem;
  margin: 0.5rem 0;
}
:deep(ol) {
  list-style: decimal;
  padding-left: 1.25rem;
  margin: 0.5rem 0;
}
:deep(li) {
  line-height: 1.6;
  margin-bottom: 0.25rem;
}
:deep(h1),
:deep(h2),
:deep(h3) {
  font-weight: 600;
  font-size: 1rem;
  margin-top: 0.75rem;
  margin-bottom: 0.25rem;
}
:deep(blockquote) {
  border-left: 2px solid rgba(245, 158, 11, 0.4);
  padding-left: 0.75rem;
  margin: 0.5rem 0;
  font-style: italic;
  color: var(--text-soft);
}
:deep(code) {
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  font-size: 0.85em;
  font-family: monospace;
  background: var(--chip-bg);
}
:deep(pre code) {
  display: block;
  padding: 0.75rem;
  border-radius: 0.5rem;
  overflow-x: auto;
  background: var(--chip-bg);
}
:deep(a) {
  color: var(--color-brand-700);
  text-decoration: underline;
  text-underline-offset: 2px;
}
:deep(.dark) a {
  color: var(--color-brand-300);
}
:deep(hr) {
  margin: 0.75rem 0;
  border-color: var(--divider);
}
</style>
