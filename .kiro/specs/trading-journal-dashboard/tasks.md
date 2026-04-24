# Implementation Plan: Trading Journal Dashboard

## Overview

Build a zero-backend React 18 + TypeScript + Tailwind CSS + Recharts dashboard from the ground up. Tasks flow from project scaffolding → data layer → hooks → components → integration, with property-based tests placed close to the code they validate.

## Tasks

- [x] 1. Scaffold project and install dependencies
  - Initialize Vite project with React + TypeScript template (`npm create vite@latest`)
  - Install dependencies: `tailwindcss`, `postcss`, `autoprefixer`, `recharts`
  - Install dev dependencies: `fast-check` (property-based testing), `vitest`, `@testing-library/react`, `@testing-library/jest-dom`
  - Run `npx tailwindcss init -p` and configure `tailwind.config.js` content paths
  - Add Tailwind directives to `src/index.css`
  - Configure `vitest` in `vite.config.ts` with jsdom environment
  - _Requirements: architecture, technology choices_

- [x] 2. Create seed data and core TypeScript interfaces
  - [x] 2.1 Define TypeScript interfaces in `src/types/index.ts`
    - `Trade`, `DateRange`, `DailyPnL`, `WeekSummary`, `MetricCardProps`, `RadarDimension`
    - _Requirements: data models_

  - [x] 2.2 Create `src/data/trades.json` with at least 30 realistic seed trades
    - Spread across 8–10 weeks, mix of wins/losses, multiple symbols (AAPL, ES, TSLA, SPY)
    - Each entry must conform to the `Trade` interface
    - _Requirements: seed data format_

- [x] 3. Implement metric calculation utilities
  - [x] 3.1 Create `src/utils/metrics.ts` with pure functions
    - `calcNetPnL(trades)`, `calcWinRate(trades)`, `calcAvgWin(trades)`, `calcAvgLoss(trades)`
    - `calcProfitFactor(trades)`, `calcStreak(trades)`, `calcDailyPnL(trades): DailyPnL[]`
    - `calcWeeklySummaries(trades): WeekSummary[]`, `calcRadarScores(trades): RadarDimension[]`
    - _Requirements: derived metric calculations, radar score calculation_

  - [ ]* 3.2 Write property test: Net P&L equals sum of individual trade P&Ls
    - **Property 1: Net P&L additivity** — `calcNetPnL(trades) === trades.reduce((s,t) => s + t.pnl, 0)`
    - **Validates: derived metric calculations**

  - [ ]* 3.3 Write property test: Win % is always in [0, 100]
    - **Property 2: Win % bounds** — for any non-empty trade list, `0 <= calcWinRate(trades) <= 100`
    - **Validates: derived metric calculations**

  - [ ]* 3.4 Write property test: Profit Factor is always non-negative
    - **Property 3: Profit Factor non-negativity** — `calcProfitFactor(trades) >= 0` for any trade list
    - **Validates: derived metric calculations**

  - [ ]* 3.5 Write property test: DailyPnL cumulative values are monotonically consistent
    - **Property 4: Cumulative P&L consistency** — each `cumulative[i] === cumulative[i-1] + pnl[i]`
    - **Validates: derived metric calculations**

- [x] 4. Implement DataContext and DataProvider
  - [x] 4.1 Create `src/context/DataContext.tsx`
    - Define `DataContextValue` interface and create context with `createContext`
    - Implement `<DataProvider>` that loads `trades.json`, initializes `dateRange` to full data range
    - Expose `trades`, `filtered` (date-filtered subset), `dateRange`, `setDateRange`
    - Memoize `filtered` with `useMemo` keyed on `trades` and `dateRange`
    - _Requirements: DataContext provider, zero-backend architecture_

  - [ ]* 4.2 Write property test: date range filter never returns trades outside the range
    - **Property 5: Date range filter correctness** — all trades in `filtered` satisfy `start <= date <= end`
    - **Validates: date range filter_

- [x] 5. Implement custom hooks
  - [x] 5.1 Create `src/hooks/useTradeMetrics.ts`
    - Consume `DataContext`, call all metric utilities on `filtered` trades
    - Return memoized metrics object: `{ netPnL, winRate, avgWin, avgLoss, profitFactor, streak, dailyPnL, weeklySummaries, radarScores }`
    - _Requirements: useTradeMetrics hook_

  - [x] 5.2 Create `src/hooks/useDateFilter.ts`
    - Thin wrapper that reads `dateRange` and `setDateRange` from `DataContext`
    - _Requirements: useDateFilter hook_

- [x] 6. Implement MetricCard and MetricsBar
  - [x] 6.1 Create `src/components/MetricCard.tsx`
    - Accept `MetricCardProps` (`label`, `value`, `positive?`, `suffix?`)
    - Apply green text when `positive === true`, red when `positive === false`, neutral otherwise
    - _Requirements: MetricsBar, sign-based color coding_

  - [ ]* 6.2 Write property test: MetricCard color coding matches sign of value
    - **Property 6: Sign-based color coding** — positive P&L renders green class, negative renders red class
    - **Validates: sign-based color coding**

  - [x] 6.3 Create `src/components/MetricsBar.tsx`
    - Use `useTradeMetrics` to get all metrics, render a row of `<MetricCard>` components
    - Display: Net P&L, Win %, Avg Win, Avg Loss, Profit Factor, Streak
    - _Requirements: MetricsBar_

- [x] 7. Implement ControlsBar
  - Create `src/components/ControlsBar.tsx`
  - Render two date `<input type="date">` fields bound to `dateRange` via `useDateFilter`
  - Render a "Reset" button that restores the full date range
  - Render a "Start my day" CTA button (no-op placeholder)
  - _Requirements: ControlsBar_

- [x] 8. Implement PnLChart
  - [x] 8.1 Create `src/components/PnLChart.tsx`
    - Use `useTradeMetrics` to get `dailyPnL`
    - Render Recharts `<AreaChart>` with `<Area>` using a green `<linearGradient>` fill
    - X-axis: `date`, Y-axis: `cumulative`, custom `<Tooltip>` showing date + value
    - Show centered empty-state message when `dailyPnL` is empty
    - _Requirements: PnLChart_

- [x] 9. Implement CalendarHeatmap
  - [x] 9.1 Create `src/components/DayCell.tsx`
    - Accept `date`, `pnl` (nullable), `onClick?`
    - Derive background color: green shades for profit, red shades for loss, neutral gray for no trade
    - Show tooltip on hover with date + P&L
    - _Requirements: CalendarHeatmap, calendar color_

  - [ ]* 9.2 Write property test: DayCell color is always green for positive P&L and red for negative
    - **Property 7: Calendar color correctness** — positive pnl → green class, negative pnl → red class, null → neutral
    - **Validates: calendar color**

  - [x] 9.3 Create `src/components/CalendarHeatmap.tsx`
    - Build a 7-column CSS grid for the current month
    - Map `dailyPnL` by date, render a `<DayCell>` for each day of the month
    - _Requirements: CalendarHeatmap_

- [x] 10. Implement WeeklySidebar
  - [x] 10.1 Create `src/components/WeekRow.tsx`
    - Accept `WeekSummary` props, display week label, total P&L (colored by sign), trade count, win rate
    - _Requirements: WeeklySidebar_

  - [ ]* 10.2 Write property test: WeekSummary totals are consistent with underlying trades
    - **Property 8: Weekly summary consistency** — sum of all `WeekSummary.totalPnL` equals `calcNetPnL(trades)`
    - **Validates: weekly summary**

  - [x] 10.3 Create `src/components/WeeklySidebar.tsx`
    - Use `useTradeMetrics` to get `weeklySummaries`, render a `<WeekRow>` per entry
    - _Requirements: WeeklySidebar_

- [x] 11. Implement RadarPerformance
  - Create `src/components/RadarPerformance.tsx`
  - Use `useTradeMetrics` to get `radarScores`
  - Render Recharts `<RadarChart>` with `<Radar>`, `<PolarGrid>`, `<PolarAngleAxis>`
  - Display overall score (weighted average of five dimension scores) as a number above the chart
  - _Requirements: RadarPerformance, radar score calculation_

- [x] 12. Implement Dashboard layout and App root
  - [x] 12.1 Create `src/components/Dashboard.tsx`
    - CSS Grid layout: `ControlsBar` full-width top, `MetricsBar` below, then a two-column grid with `PnLChart` + `CalendarHeatmap` left, `WeeklySidebar` + `RadarPerformance` right
    - _Requirements: Dashboard_

  - [x] 12.2 Update `src/App.tsx`
    - Wrap `<Dashboard>` in `<DataProvider>`
    - _Requirements: App, DataProvider_

- [x] 13. Checkpoint — wire everything together and verify
  - Ensure all components import from `DataContext` correctly with no prop-drilling
  - Verify Tailwind classes compile (run `npm run build` — no errors)
  - Ensure all tests pass, ask the user if questions arise.

- [x] 14. Polish and accessibility
  - [x] 14.1 Add `aria-label` attributes to all interactive controls and chart containers
    - _Requirements: ControlsBar, MetricsBar_

  - [x] 14.2 Add CSS `transition` classes to MetricCard and DayCell for smooth hover/update animations
    - _Requirements: animations_

  - [x] 14.3 Ensure color contrast meets readable thresholds for green/red metric values
    - _Requirements: sign-based color coding, calendar color_

- [x] 15. Final checkpoint — full test suite
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests use `fast-check` for generative input; unit tests use `vitest` + `@testing-library/react`
- All metric utilities in `src/utils/metrics.ts` are pure functions — easy to test in isolation
- `DataContext` is the single source of truth; no component fetches or transforms data independently
