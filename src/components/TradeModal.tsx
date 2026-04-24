import { useState, useEffect } from "react";
import { useData } from "../context/DataContext";
import { calcTotalProfit, calcTotalLoss } from "../utils/metrics";

const COMMON_PAIRS = ["BTC/USD", "ETH/USD", "EUR/USD", "GBP/USD", "XAU/USD", "NAS100", "SPX500", "Other"];
const RR_OPTIONS = ["1:1", "1:2", "1:3", "1:4", "1:5", "1:6", "1:8", "1:10"];

interface TradeModalProps {
  date: string;
  onClose: () => void;
}

export function TradeModal({ date, onClose }: TradeModalProps) {
  const { state, addTrade, removeTrade } = useData();
  const trades = state.journal[date] ?? [];

  const [amount, setAmount] = useState("");
  const [pair, setPair] = useState("BTC/USD");
  const [customPair, setCustomPair] = useState("");
  const [lotSize, setLotSize] = useState("0.01");
  const [rr, setRr] = useState("1:2");
  const [tradeDate, setTradeDate] = useState(date);
  const [error, setError] = useState("");

  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);

  function handleAdd() {
    const val = parseFloat(amount);
    if (isNaN(val) || val === 0) { setError("Enter a valid amount (e.g. +200 or -50)"); return; }
    const lot = parseFloat(lotSize);
    if (isNaN(lot) || lot <= 0) { setError("Enter a valid lot size (e.g. 0.01)"); return; }
    const finalPair = pair === "Other" ? (customPair.trim() || "Other") : pair;
    addTrade(date, { amount: val, pair: finalPair, result: val > 0 ? "win" : "loss", lotSize: lot, rr, tradeDate });
    setAmount(""); setError("");
  }

  const totalProfit = calcTotalProfit(trades);
  const totalLoss = calcTotalLoss(trades);
  const netDay = totalProfit + totalLoss;
  const displayDate = new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const amountVal = parseFloat(amount);
  const isPos = !isNaN(amountVal) && amountVal > 0;
  const isNeg = !isNaN(amountVal) && amountVal < 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative bg-white dark:bg-gray-900 rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white dark:bg-gray-900 rounded-t-3xl px-6 pt-6 pb-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-white">{displayDate}</h3>
              <div className="flex gap-3 mt-1 text-sm">
                <span className="text-emerald-500 font-semibold">+${totalProfit.toFixed(2)}</span>
                <span className="text-red-500 font-semibold">-${Math.abs(totalLoss).toFixed(2)}</span>
                <span className={`font-bold ${netDay >= 0 ? "text-emerald-600" : "text-red-500"}`}>Net: {netDay >= 0 ? "+" : ""}${netDay.toFixed(2)}</span>
              </div>
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none transition"></button>
          </div>
        </div>

        <div className="px-6 py-4 space-y-4">
          {trades.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No trades yet. Add one below.</p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{trades.length} Trade{trades.length !== 1 ? "s" : ""}</p>
              {trades.map(t => (
                <div key={t.id} className={`rounded-xl px-4 py-3 ${t.result === "win" ? "bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800" : "bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800"}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`text-xl font-bold ${t.result === "win" ? "text-emerald-500" : "text-red-500"}`}>{t.amount >= 0 ? "+" : ""}${t.amount.toFixed(2)}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{t.pair}</p>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${t.result === "win" ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40" : "bg-red-100 text-red-500 dark:bg-red-900/40"}`}>{t.result.toUpperCase()}</span>
                        </div>
                        <div className="flex gap-3 mt-0.5 text-xs text-gray-400">
                          <span> {t.tradeDate}</span>
                          <span> Lot: {t.lotSize}</span>
                          <span> R:R {t.rr}</span>
                          <span> {new Date(t.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>
                      </div>
                    </div>
                    <button onClick={() => removeTrade(date, t.id)} className="text-gray-300 hover:text-red-400 transition text-sm ml-2"></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Add Trade</p>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Amount (+/-)</label>
                  <input type="number" value={amount} onChange={e => { setAmount(e.target.value); setError(""); }}
                    onKeyDown={e => e.key === "Enter" && handleAdd()}
                    placeholder="+200 or -50"
                    className={`w-full rounded-xl border-2 px-3 py-2.5 text-base font-semibold outline-none transition dark:bg-gray-800 dark:text-white
                      ${isPos ? "border-emerald-400 bg-emerald-50 text-emerald-600" : isNeg ? "border-red-400 bg-red-50 text-red-500" : "border-gray-200 dark:border-gray-700 bg-gray-50 focus:border-indigo-400"}`} />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Trade Date</label>
                  <input type="date" value={tradeDate} onChange={e => setTradeDate(e.target.value)}
                    className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 px-3 py-2.5 text-sm outline-none bg-gray-50 dark:bg-gray-800 dark:text-white focus:border-indigo-400 transition" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Lot Size</label>
                  <input type="number" step="0.01" min="0.01" value={lotSize} onChange={e => setLotSize(e.target.value)}
                    placeholder="0.01"
                    className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 px-3 py-2.5 text-sm font-semibold outline-none bg-gray-50 dark:bg-gray-800 dark:text-white focus:border-indigo-400 transition" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Risk:Reward</label>
                  <select value={rr} onChange={e => setRr(e.target.value)}
                    className="w-full rounded-xl border-2 border-gray-200 dark:border-gray-700 px-3 py-2.5 text-sm font-semibold outline-none bg-gray-50 dark:bg-gray-800 dark:text-white focus:border-indigo-400 transition">
                    {RR_OPTIONS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <select value={pair} onChange={e => setPair(e.target.value)}
                  className="flex-1 rounded-xl border-2 border-gray-200 dark:border-gray-700 px-3 py-2.5 text-sm font-medium outline-none bg-gray-50 dark:bg-gray-800 dark:text-white focus:border-indigo-400 transition">
                  {COMMON_PAIRS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                {pair === "Other" && (
                  <input value={customPair} onChange={e => setCustomPair(e.target.value)} placeholder="Custom pair"
                    className="flex-1 rounded-xl border-2 border-gray-200 dark:border-gray-700 px-3 py-2.5 text-sm outline-none bg-gray-50 dark:bg-gray-800 dark:text-white focus:border-indigo-400 transition" />
                )}
              </div>
              {error && <p className="text-red-500 text-xs">{error}</p>}
              <button onClick={handleAdd} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl py-3 transition">
                Add Trade
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
