# Trading Journal Dashboard - Requirements

## Overview

A modern trading journal web application dashboard UI built with React and Tailwind CSS. The dashboard provides traders with a clean, professional interface to track performance metrics, visualize P&L trends, and review trading history — all client-side with no backend required.

---

## Requirement 1

**User Story:** As a trader, I want to see key performance metrics at a glance, so that I can quickly assess my overall trading performance.

### Acceptance Criteria

1. WHEN the dashboard loads THEN the system SHALL display a top metrics bar showing Net P&L, Win %, Average Win/Loss ratio, Profit Factor, and current Streak
2. WHEN trade data is present THEN the system SHALL calculate and display each metric accurately from the stored trade data
3. WHEN no trade data exists THEN the system SHALL display zero or neutral values for all metrics with appropriate placeholder text
4. WHEN metrics are displayed THEN the system SHALL visually distinguish positive values (green) from negative values (red)

---

## Requirement 2

**User Story:** As a trader, I want to view a cumulative P&L chart, so that I can understand my performance trend over time.

### Acceptance Criteria

1. WHEN the dashboard loads THEN the system SHALL render a line/area chart showing cumulative P&L over time
2. WHEN the chart is rendered THEN the system SHALL apply a green gradient fill below the line for positive cumulative P&L
3. WHEN a user hovers over the chart THEN the system SHALL display a tooltip with the date and cumulative P&L value at that point
4. WHEN the date range filter is changed THEN the system SHALL update the chart to reflect only trades within the selected range
5. WHEN there is no trade data THEN the system SHALL display an empty state message within the chart area

---

## Requirement 3

**User Story:** As a trader, I want to see a monthly calendar heatmap, so that I can identify which days were profitable or unprofitable at a glance.

### Acceptance Criteria

1. WHEN the dashboard loads THEN the system SHALL render a monthly calendar heatmap for the current month
2. WHEN a day has a positive P&L THEN the system SHALL color that day's cell with a green shade proportional to the gain
3. WHEN a day has a negative P&L THEN the system SHALL color that day's cell with a red shade proportional to the loss
4. WHEN a day has no trades THEN the system SHALL display that cell in a neutral/empty color
5. WHEN a user hovers over a calendar day THEN the system SHALL display a tooltip showing the date and daily P&L

---

## Requirement 4

**User Story:** As a trader, I want a weekly summary sidebar, so that I can review my performance broken down by week.

### Acceptance Criteria

1. WHEN the dashboard loads THEN the system SHALL display a sidebar showing weekly performance summaries
2. WHEN weekly data is displayed THEN the system SHALL show each week's total P&L, number of trades, and win rate
3. WHEN a week has a positive total P&L THEN the system SHALL highlight it with a green indicator
4. WHEN a week has a negative total P&L THEN the system SHALL highlight it with a red indicator

---

## Requirement 5

**User Story:** As a trader, I want a performance radar chart with an overall score, so that I can evaluate multiple dimensions of my trading performance.

### Acceptance Criteria

1. WHEN the dashboard loads THEN the system SHALL render a radar chart showing performance across multiple dimensions (e.g., Consistency, Risk Management, Win Rate, Profit Factor, Discipline)
2. WHEN the radar chart is rendered THEN the system SHALL display an overall performance score (0–100) prominently near the chart
3. WHEN trade data changes THEN the system SHALL recalculate and update the radar chart values and overall score
4. WHEN the radar chart is rendered THEN the system SHALL use a filled polygon with a semi-transparent color to represent the performance area

---

## Requirement 6

**User Story:** As a trader, I want filters and controls, so that I can customize the data view and start my trading day.

### Acceptance Criteria

1. WHEN the dashboard loads THEN the system SHALL display a date range selector allowing the user to filter data by a custom date range
2. WHEN the dashboard loads THEN the system SHALL display a filter button that opens additional filtering options
3. WHEN the dashboard loads THEN the system SHALL display a "Start my day" button as a prominent call-to-action
4. WHEN a date range is selected THEN the system SHALL update all dashboard components (metrics, charts, calendar, sidebar) to reflect the filtered data
5. WHEN the "Start my day" button is clicked THEN the system SHALL provide visual feedback (e.g., a confirmation state or navigation)

---

## Requirement 7

**User Story:** As a developer, I want modular, reusable components with smooth animations, so that the codebase is maintainable and the UI feels polished.

### Acceptance Criteria

1. WHEN components are built THEN each major UI section (metrics bar, P&L chart, calendar heatmap, weekly sidebar, radar chart, controls) SHALL be implemented as a separate React component
2. WHEN components mount or data updates THEN the system SHALL apply smooth CSS or Framer Motion transitions/animations
3. WHEN the application is structured THEN trade data SHALL be stored and read from a client-side JSON structure (no backend calls)
4. WHEN components are styled THEN the system SHALL use Tailwind CSS utility classes exclusively for styling

---

## Requirement 8

**User Story:** As a trader, I want a clean, professional light-theme UI, so that the dashboard is comfortable to use during trading sessions.

### Acceptance Criteria

1. WHEN the dashboard is rendered THEN the system SHALL use a light color theme with white/light-gray backgrounds
2. WHEN the dashboard is rendered THEN the system SHALL use a minimal, professional typographic hierarchy with clear section labels
3. WHEN the dashboard is rendered THEN the system SHALL be responsive and usable on standard desktop screen widths (1280px and above)
4. WHEN interactive elements are hovered or focused THEN the system SHALL provide subtle visual feedback consistent with the overall aesthetic
