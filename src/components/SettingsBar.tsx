import { useState } from "react";
import { useData } from "../context/DataContext";
import { getUniquePairs } from "../utils/metrics";

export function SettingsBar() {
  const { state, setStartingBalance, toggleDarkMode, resetAll, pairFilter, setPairFilter } = useData();
  const [editing, setEditing] = useState(false);
  const [balInput, setBalInput] = useState(String(state.startingBalance));
  const [showConfirm, setShowConfirm] = useState(false);

  const pairs = getUniquePairs(state.journal);

  function saveBalance() {
    const val = parseFloat(balInput);
    if (!isNaN(val) && val > 0) setStartingBalance(val);
    setEditing(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 bg-beige-card dark:bg-gray-800 rounded-2xl px-5 py-3 shadow-sm border border-[#DED4C6] dark:border-gray-700">
      <div className="flex items-center gap-2">
        <span className="text-sm text-[#1F2933]/60 dark:text-gray-400">Starting Balance:</span>
        {editing ? (
          <div className="flex items-center gap-2">
            <input autoFocus type="number" value={balInput}
              onChange={e => setBalInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") saveBalance(); if (e.key === "Escape") setEditing(false); }}
              className="w-28 border-2 border-indigo-400 rounded-lg px-2 py-1 text-sm font-semibold outline-none dark:bg-gray-700 dark:text-white" />
            <button onClick={saveBalance} className="text-xs bg-indigo-600 text-white rounded-lg px-3 py-1.5 hover:bg-indigo-500 transition">Save</button>
            <button onClick={() => setEditing(false)} className="text-xs text-gray-400 hover:text-gray-600 transition">Cancel</button>
          </div>
        ) : (
          <button onClick={() => { setBalInput(String(state.startingBalance)); setEditing(true); }}
            className="text-sm font-bold text-[#1F2933] dark:text-gray-200 hover:text-indigo-600 transition underline decoration-dotted">
            ${state.startingBalance.toLocaleString()}
          </button>
        )}
      </div>

      {pairs.length > 0 && (
        <select value={pairFilter} onChange={e => setPairFilter(e.target.value)}
          className="text-sm border border-[#DED4C6] dark:border-gray-600 rounded-xl px-3 py-1.5 bg-white dark:bg-gray-700 dark:text-white outline-none focus:border-indigo-400 transition text-[#1F2933]">
          <option value="">All Pairs</option>
          {pairs.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      )}

      <button onClick={toggleDarkMode}
        className="flex items-center gap-2 text-sm text-[#1F2933]/70 dark:text-gray-300 border border-[#DED4C6] dark:border-gray-600 rounded-xl px-3 py-1.5 hover:bg-[#DED4C6]/50 dark:hover:bg-gray-700 transition">
        {state.darkMode ? "Light Mode" : "Dark Mode"}
      </button>

      <div className="ml-auto flex items-center gap-2">
        {showConfirm ? (
          <>
            <span className="text-sm text-[#1F2933]/60 dark:text-gray-400">Reset all data?</span>
            <button onClick={() => { resetAll(); setShowConfirm(false); }}
              className="text-xs bg-red-500 text-white rounded-lg px-3 py-1.5 hover:bg-red-400 transition">Yes, reset</button>
            <button onClick={() => setShowConfirm(false)} className="text-xs text-gray-400 hover:text-gray-600 transition">Cancel</button>
          </>
        ) : (
          <button onClick={() => setShowConfirm(true)}
            className="text-sm text-[#1F2933]/50 dark:text-gray-400 hover:text-red-500 border border-[#DED4C6] dark:border-gray-600 hover:border-red-300 rounded-xl px-4 py-1.5 transition">
            Reset
          </button>
        )}
      </div>
    </div>
  );
}
