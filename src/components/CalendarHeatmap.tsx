import { useState, useMemo } from "react";
import { useData } from "../context/DataContext";
import { TradeModal } from "./TradeModal";
import { calcNetPnL } from "../utils/metrics";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getDayColor(net: number | undefined): string {
  if (net === undefined) return "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600";
  if (net > 500) return "bg-emerald-500 text-white hover:bg-emerald-400";
  if (net > 200) return "bg-emerald-400 text-white hover:bg-emerald-300";
  if (net > 0) return "bg-emerald-200 text-emerald-800 hover:bg-emerald-300";
  if (net < -500) return "bg-red-500 text-white hover:bg-red-400";
  if (net < -200) return "bg-red-400 text-white hover:bg-red-300";
  return "bg-red-200 text-red-800 hover:bg-red-300";
}

export function CalendarHeatmap() {
  const { state, pairFilter } = useData();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [viewDate, setViewDate] = useState(() => new Date());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = new Date().toISOString().slice(0, 10);

  const dayNetMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const [date, trades] of Object.entries(state.journal)) {
      const filtered = pairFilter ? trades.filter(t => t.pair === pairFilter) : trades;
      if (filtered.length) m.set(date, calcNetPnL(filtered));
    }
    return m;
  }, [state.journal, pairFilter]);

  const cells = useMemo(() => {
    const arr: Array<string | null> = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      arr.push(`${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    }
    return arr;
  }, [year, month, firstDay, daysInMonth]);

  const monthLabel = viewDate.toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <>
      <div className="bg-beige-card dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-[#DED4C6] dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[#1F2933] dark:text-gray-200">Calendar</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#DED4C6] dark:hover:bg-gray-700 text-[#1F2933] dark:text-gray-400 transition font-bold text-base"
              aria-label="Previous month"
            >
              &larr;
            </button>
            <span className="text-sm font-semibold text-[#1F2933] dark:text-gray-300 w-36 text-center">{monthLabel}</span>
            <button
              onClick={() => setViewDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#DED4C6] dark:hover:bg-gray-700 text-[#1F2933] dark:text-gray-400 transition font-bold text-base"
              aria-label="Next month"
            >
              &rarr;
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1">
          {DAY_LABELS.map(d => (
            <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((date, i) => {
            if (!date) return <div key={`e-${i}`} />;
            const net = dayNetMap.get(date);
            const isToday = date === todayStr;
            const trades = state.journal[date];
            const tradeCount = trades?.length ?? 0;
            const tooltip = net !== undefined
              ? `${tradeCount} trade${tradeCount !== 1 ? "s" : ""} - Net: ${net >= 0 ? "+" : ""}$${net.toFixed(2)}`
              : date;
            return (
              <button
                key={date}
                title={tooltip}
                onClick={() => setSelectedDate(date)}
                className={`${getDayColor(net)} ${isToday ? "ring-2 ring-indigo-400 ring-offset-1" : ""} rounded-xl h-11 text-xs font-bold transition-all duration-150 flex flex-col items-center justify-center gap-0.5`}
              >
                <span>{new Date(date + "T00:00:00").getDate()}</span>
                {tradeCount > 0 && <span className="text-[9px] opacity-70">{tradeCount}t</span>}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-[#DED4C6] dark:border-gray-700">
          {[["bg-emerald-400", "Profit"], ["bg-red-400", "Loss"], ["bg-gray-200 dark:bg-gray-600", "No data"]].map(([cls, label]) => (
            <div key={label} className="flex items-center gap-1.5 text-xs text-gray-400">
              <div className={`w-3 h-3 rounded ${cls}`} /> {label}
            </div>
          ))}
        </div>
      </div>

      {selectedDate && <TradeModal date={selectedDate} onClose={() => setSelectedDate(null)} />}
    </>
  );
}
