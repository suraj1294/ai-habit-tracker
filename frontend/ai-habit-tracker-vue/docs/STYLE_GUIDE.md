# Vue styling guide

## Style ownership

- Keep application-wide tokens, base background, typography, and reusable utility classes in `src/index.css`.
- Keep visual rules that belong to a page or component in that component's `<style scoped>` block.
- A component must not alter `html`, `body`, `#app`, or another page's layout. Those selectors are reserved for `src/index.css`.

## Theme-dependent component styles

Do not use a global theme selector inside a component style, such as:

```css
:global(.dark) .component-element { /* avoid */ }
```

Although it may appear safe, global selectors can outlive route navigation and make ownership harder to reason about during a React-to-Vue migration.

Instead, make the component's root own its theme state and scope the selector beneath it:

```vue
<script setup lang="ts">
import { useThemeStore } from '../stores/theme-store'

const themeStore = useThemeStore()
</script>

<template>
  <div :class="['feature-scene', themeStore.theme === 'dark' && 'is-dark']">
    <div class="feature-element" />
  </div>
</template>

<style scoped>
.feature-scene.is-dark .feature-element {
  /* dark-only component styling */
}
</style>
```

`OrbitingHabits.vue` follows this pattern with `.orbit-scene.is-dark .orbit-sun`, so its landing animation cannot style dashboard content.

## Backgrounds and visual effects

- Full-viewport effects belong only in `src/index.css` and must be tested on long, scrollable dashboard pages.
- Prefer local, absolutely positioned decorative gradients within a card or section for landing-only effects.
- Before adding `position: fixed`, `z-index`, or `transform` to a background layer, check it at multiple scroll positions. These properties can create unexpected compositing or stacking behavior.

## Verification

After changing shared or theme-related styles:

1. Check both light and dark themes.
2. Navigate between landing and dashboard pages without a full refresh.
3. Scroll the dashboard beyond one viewport height.
4. Run `npm run type-check` and `npm run build`.
