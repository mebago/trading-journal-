# Trading Journal Dashboard - Design

## Overview

The Trading Journal Dashboard is a fully client-side React application that gives traders a professional, data-rich interface to review and analyze their trading performance. It requires no backend — all data is stored in a client-side JSON structure and all computation happens in the browser.

The UI is built with React 18, styled with Tailwind CSS, and uses Recharts for all chart visualizations. The design follows a light, minimal aesthetic with smooth animations to create a polished, focused experience.

### Key Design Goals

- Zero-backend architecture: all state lives in memory / localStorage, seeded from a JSON data file
- Component modularity: each dashboard section is an isolated, reusable React component
- Correctness: all metrics are derived from a single source-of-truth trade list so they stay consistent
- Performance: charts and heavy computations are memoized to avoid unnecessary re-renders

---

## Architecture

The application follows a unidirectional data flow pattern:

```
JSON seed data
      │
      ▼
 DataContext (React Context)
      │
      ├── useTradeMetrics()   ← derived metrics hook
      ├── useDateFilter()     ← filter state hook
      │
      ▼
 Dashboard (root layout)
      │
      ├── ControlsBar
      ├── MetricsBar
      ├── PnLChart
      ├── CalendarHeatmap
      ├── WeeklySidebar
      └── RadarPerformance
```

All child components read from `DataContext` and never manage their own data-fetching. Filter state is lifted into `DataContext` so every component reacts to the same filter simultaneously.

### Technology Choices

| Concern | Choice | Rationale |
|---|---|---|
| UI framework | React 18 | Component model, hooks ecosystem |
| Styling | Tailwind CSS v3 | Utility-first, no runtime CSS |
| Charts | Recharts | Composable, React-native, good defaults |
| Animations | CSS transitions + Tailwind `transition` | Lightweight; Framer Motion optional upgrade |
| Data storage | In-memory + localStorage | No backend required |
| Build tool | Vite | Fast HMR, minimal config |

---

## Components and Interfaces

### `<App />`
Root component. Wraps the entire tree in `<DataProvider>` and renders `<Dashboard>`.

### `<DataProvider />`
React Context provider. Loads seed trade data, exposes filtered trade list, date range state, and setter.

```ts
interface DataContextValue {
  trades: Trade[];           // all trades (unfiltered)
  filtered: Trade[];         // trades within selected date range
  dateRange: DateRange;
  setDateRange: (r: DateRange) => void;
}
```

### `<Dashboard />`
Root layout component. Arranges all sections using a CSS Grid / Flexbox layout.

### `<ControlsBar />`
Top bar with date range picker, filter button, and "Start my day" CTA button.

Props: none (reads/writes `DataContext` directly)

### `<MetricsBar />`
Horizontal strip of `<MetricCard>` components.

```ts
interface MetricCardProps {
  label: string;
  value: string | number;
  positive?: boolean;   // drives green/red color
  suffix?: string;      // e.g. "%" or "x"
}
```

Metrics displayed: Net P&L, Win %, Avg Win/Loss, Profit Factor, Streak.

### `<PnLChart />`
Area chart of cumulative P&L over time using Recharts `<AreaChart>`.

- X-axis: trade date
- Y-axis: cumulative P&L ($)
- Green gradient fill (`<defs><linearGradient>`)
- Custom `<Tooltip>` showing date + cumulative value
- Empty state: centered message when no data

### `<CalendarHeatmap />`
Custom calendar grid (7 columns × ~5 rows) for the current month.

- Each cell is a `<DayCell>` with background color derived from daily P&L
- Color scale: red (loss) → neutral (no trade) → green (profit), intensity proportional to magnitude
- Tooltip on hover showing date + daily P&L

### `<WeeklySidebar />`
Vertical list of `<WeekRow>` components, one per ISO week in the filtered range.

```ts
interface WeekSummary {
  weekLabel: string;   // e.g. "Week 23"
  totalPnL: number;
  tradeCount: number;
  winRate: number;     // 0–1
}
```

### `<RadarPerformance />`
Recharts `<RadarChart>` with five axes: Consistency, Risk Management, Win Rate, Profit Factor, Discipline. Displays an overall score (0–100) computed as a weighted average of the five dimensions.

```ts
interface RadarDimension {
  subject: string;
  score: number;   // 0–100
}
```

---

## Data Models

### `Trade`

```ts
interface Trade {
  id: string;
  date: string;          // ISO 8601 date string "YYYY-MM-DD"
  symbol: string;        // e.g. "AAPL", "ES"
  side: "long" | "short";
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  pnl: number;           // realized P&L in dollars
  notes?: string;
}
```

### `DateRange`

```ts
interface DateRange {
  start: string;   // ISO date "YYYY-MM-DD"
  end: string;     // ISO date "YYYY-MM-DD"
}
```

### `DailyPnL` (derived)

```ts
interface DailyPnL {
  date: string;
  pnl: number;
  cumulative: number;
}
```

### `WeekSummary` (derived)

```ts
interface WeekSummary {
  weekLabel: string;
  totalPnL: number;
  tradeCount: number;
  winRate: number;
}
```

### Seed Data Format

Trade data is stored in `src/data/trades.json` as an array of `Trade` objects. On app load, `DataProvider` reads this file and optionally merges with any trades persisted in `localStorage`.

### Derived Metric Calculations

| Metric | Formula |
|---|---|
| Net P&L | `sum(trade.pnl)` |
| Win % | `wins / total * 100` |
| Avg Win | `sum(winning pnl) / wins` |
| Avg Loss | `sum(losing pnl) / losses` |
| Profit Factor | `sum(winning pnl) / abs(sum(losing pnl))` |
| Streak | Longest consecutive win or loss run (signed: +N = win streak, -N = loss streak) |

### Radar Score Calculation

Each dimension maps to a normalized metric:

| Dimension | Source metric | Normalization |
|---|---|---|
| Win Rate | Win % | direct (0–100) |
| Profit Factor | Profit Factor | `min(pf / 3 * 100, 100)` |
| Consistency | Std dev of daily P&L | inverse-normalized |
| Risk Management | Avg Loss / Avg Win ratio | inverse-normalized |
| Discipline | % of days traded within plan | placeholder (configurable) |

Overall Score = weighted average of the five dimension scores (equal weights by default).


---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Metric calculation correctness

*For any* non-empty list of trades, the computed metrics (Net P&L, Win %, Avg Win, Avg Loss, Profit Factor, Streak) must equal the values produced by the reference formula definitions. Specifically: Net P&L = sum of all `trade.pnl`; Win % = (winning trades / total trades) × 100; Profit Factor = sum of positive P&L / abs(sum of negative P&L); Streak = length of the current consecutive win or loss run.

**Validates: Requirements 1.2**

### Property 2: Sign-based color coding for MetricCard

*For any* numeric metric value, the `MetricCard` component must apply a green color indicator when the value is positive and a red color indicator when the value is negative or zero.

**Validates: Requirements 1.4**

### Property 3: Date range filter correctness

*For any* date range `[start, end]` and any list of trades, all derived data exposed by `DataContext` (filtered trade list, daily P&L series, weekly summaries, radar scores) must contain only trades whose `date` falls within `[start, end]` inclusive. No trade outside the range should appear in any derived output.

**Validates: Requirements 2.4, 6.4**

### Property 4: Calendar day color reflects P&L sign and magnitude

*For any* day in the calendar heatmap, if the day's total P&L is positive the cell background must be a green shade, if negative it must be a red shade, and if zero or absent it must be a neutral shade. The intensity of the color must be monotonically proportional to the absolute magnitude of the P&L relative to the maximum absolute daily P&L in the dataset.

**Validates: Requirements 3.2, 3.3, 3.4**

### Property 5: Weekly summary calculation correctness

*For any* list of trades grouped by ISO week, each `WeekSummary` must correctly reflect: `totalPnL` = sum of P&L for that week's trades; `tradeCount` = number of trades that week; `winRate` = winning trades / total trades for that week. The week indicator color must be green when `totalPnL > 0` and red when `totalPnL < 0`.

**Validates: Requi