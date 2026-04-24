import { StatsCards } from "./StatsCards";
import { SettingsBar } from "./SettingsBar";
import { Chart } from "./Chart";
import { CalendarHeatmap } from "./CalendarHeatmap";
import { WeeklySidebar } from "./WeeklySidebar";
import { RadarPerformance } from "./RadarPerformance";

export function Dashboard() {
  return (
    <div className="min-h-screen bg-beige-bg dark:bg-gray-900 p-4 md:p-6 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-5">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1F2933] dark:text-white tracking-tight">
              Meba <span className="text-indigo-600">Trading Journal</span>
            </h1>
            <p className="text-sm text-[#1F2933]/60 dark:text-gray-400 mt-0.5">Click any day on the calendar to log trades</p>
          </div>
          <div className="text-3xl"></div>
        </div>

        <SettingsBar />
        <StatsCards />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <Chart />
            <CalendarHeatmap />
          </div>
          <div className="space-y-5">
            <WeeklySidebar />
            <RadarPerformance />
          </div>
        </div>

        <p className="text-center text-xs text-[#1F2933]/30 dark:text-gray-600 pb-2">
          Meba Trading Journal  Data stored locally in your browser
        </p>
      </div>
    </div>
  );
}
