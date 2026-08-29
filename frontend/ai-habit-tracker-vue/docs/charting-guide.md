# Charting Guide

This application uses `@unovis/vue` and `@unovis/ts` (currently v1.6.7). Treat the existing chart components as the source of truth:

- `src/components/WeeklyBarChart.vue`
- `src/components/MonthlyBarChart.vue`
- `src/components/CategoryPieChart.vue`
- `src/views/insights.vue`

## Non-negotiable implementation rules

1. Do not guess Unovis props, event payloads, or component nesting. Before changing a chart, inspect one of the working components above and the installed type/source files in `node_modules/@unovis` when the API is unclear.
2. For `VisStackedBar` and `VisGroupedBar`, use a **numeric x accessor**. Labels are presentation data, not the x value. Convert input data to records such as:

   ```ts
   type DataRecord = { x: number; y: number }
   const chartData = computed<DataRecord[]>(() =>
     props.data.map((item, index) => ({ x: index, y: item.count })),
   )
   const x = (d: DataRecord) => d.x
   const y = [(d: DataRecord) => d.y]
   const tickFormat = (value: number) => props.data[value]?.label ?? ''
   ```

   Passing category strings directly to `x` can result in axes without any rendered bar series.
3. Explicitly provide `tickValues` and `tickFormat` for label-based axes. For dense monthly data, select a subset of ticks; do not render every label.
4. A donut must be inside `VisSingleContainer`. Mounting `VisDonut` without its container causes the Unovis injection/runtime error.
5. Tooltips need a component selector from `@unovis/ts`, such as `StackedBar.selectors.bar`. Verify the tooltip callback payload against the existing chart before accessing its fields. Stacked bars currently expose `{ datum }`; grouped bars provide the chart datum plus the bar index.
6. Use the app's chart CSS variables for tooltip contrast:

   ```css
   --vis-tooltip-background-color: var(--chart-tooltip-bg);
   --vis-tooltip-border-color: var(--chart-tooltip-border);
   --vis-tooltip-text-color: var(--text);
   ```

7. Keep chart height and margins intentional. The established bar-chart height is `240`, with enough bottom margin for x-axis labels. Preserve the requested grid treatment—current dashboard bar charts disable grid lines rather than adding dashed lines.

## Required validation

After every chart change:

1. Run `npm run type-check`.
2. Run `npm run build`.
3. In the browser, check populated and zero-value data:
   - all expected bars render;
   - x-axis labels are readable and do not overlap;
   - tooltips show a visible background, correct label, series name, and count;
   - grouped-series colors and legend match;
   - donut renders without console errors.

If the browser behavior differs from React, compare the React data aggregation and visible design first. Do not make unverified API assumptions to imitate Recharts; implement the equivalent behaviour using the installed Unovis API and re-test.
