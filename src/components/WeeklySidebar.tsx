import { useState } from "react";
import { useData } from "../context/DataContext";
import { calcWeeklyStats } from "../utils/metrics";

export function WeeklySidebar() {
  const { state } = useData();
  const weeks = calcWeeklyStats(state.journal);
  const [expandedWeeks, setExpandedWeeks] = useState<Set<string>>(new Set());

  function toggleWeek(label: string) {
    setExpandedWeeks(prev => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }

  return (
    <div className="bg-beige-card dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-[#DED4C6] dark:border-gray-700">
      <h2 className="text-base font-bold text-gray-700 dark:text-gray-200 mb-4">Weekly Performance</h2>
      {weeks.length === 0 ? (
        <p className="text-gray-400 text-sm text-center py-6">No data yet</p>
      ) : (
        <div className="space-y-4">
          {weeks.map((w, idx) => {
            const isExpanded = expandedWeeks.has(w.weekLabel);
            const net = w.totalProfit + w.totalLoss;
            return (
              <div key={w.weekLabel}>
                {idx > 0 && (
                  <div className="flex items-center gap-2 my-3">
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-600" />
                    <span className="text-xs text-gray-400 dark:text-gray-500 font-medium whitespace-nowrap"> {w.weekLabel} </span>
                    <div className="flex-1 h-px bg-gray-200 dark:bg-gray-600" />
                  </div>
                )}
                <button
                  onClick={() => toggleWeek(w.weekLabel)}
                  className="w-full text-left rounded-xl border border-[#DED4C6] dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600 transition p-3"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-200">{w.weekLabel}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-bold ${net >= 0 ? "text-emerald-500" : "text-red-500"}`}>{net >= 0 ? "+" : ""}${net.toFixed(2)}</span>
                      <span className="text-gray-400 text-xs">{isExpanded ? "" : ""}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 text-xs gap-1">
                    <div className="text-center">
                      <p className="text-gray-400">Trades</p>
                      <p className="font-bold text-gray-600 dark:text-gray-300">{w.trades.length}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400">Profit</p>
                      <p className="font-bold text-emerald-500">+${w.totalProfit.toFixed(0)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400">Loss</p>
                      <p className="font-bold text-red-500">-${Math.abs(w.totalLoss).toFixed(0)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-400">Win%</p>
                      <p className={`font-bold ${w.winRate >= 50 ? "text-emerald-500" : "text-red-500"}`}>{(w.winRate).toFixed(0)}%</p>
                    </div>
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-2 space-y-1.5 pl-2">
                    {w.trades.map(t => (
                      <div key={t.id} className={`rounded-lg px-3 py-2 text-xs flex items-center justify-between ${t.result === "win" ? "bg-emerald-50 dark:bg-emerald-900/20" : "bg-red-50 dark:bg-red-900/20"}`}>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold text-sm ${t.result === "win" ? "text-emerald-500" : "text-red-500"}`}>{t.amount >= 0 ? "+" : ""}${t.amount.toFixed(2)}</span>
                          <div>
                            <p className="font-semibold text-gray-700 dark:text-gray-200">{t.pair}</p>
                            <p className="text-gray-400">{t.tradeDate}  Lot {t.lotSize}  R:R {t.rr}</p>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full font-bold ${t.result === "win" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40" : "bg-red-100 text-red-500 dark:bg-red-900/40"}`}>
                          {t.result.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

