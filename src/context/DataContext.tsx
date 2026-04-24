import { createContext, useContext, useState, useCallback } from "react";
import type { AppState, TradeEntry } from "../types";
import { loadState, saveState, clearState } from "../utils/storage";

interface DataContextValue {
  state: AppState;
  addTrade: (date: string, trade: Omit<TradeEntry, "id" | "timestamp">) => void;
  removeTrade: (date: string, id: string) => void;
  setStartingBalance: (b: number) => void;
  toggleDarkMode: () => void;
  resetAll: () => void;
  pairFilter: string;
  setPairFilter: (p: string) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadState());
  const [pairFilter, setPairFilter] = useState("");

  const addTrade = useCallback((date: string, trade: Omit<TradeEntry, "id" | "timestamp">) => {
    setState(prev => {
      const existing = prev.journal[date] ?? [];
      const newTrade: TradeEntry = {
        ...trade,
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        timestamp: new Date().toISOString(),
      };
      const next: AppState = { ...prev, journal: { ...prev.journal, [date]: [...existing, newTrade] } };
      saveState(next);
      return next;
    });
  }, []);

  const removeTrade = useCallback((date: string, id: string) => {
    setState(prev => {
      const updated = (prev.journal[date] ?? []).filter(t => t.id !== id);
      const journal = { ...prev.journal };
      if (updated.length === 0) delete journal[date];
      else journal[date] = updated;
      const next = { ...prev, journal };
      saveState(next);
      return next;
    });
  }, []);

  const setStartingBalance = useCallback((b: number) => {
    setState(prev => { const next = { ...prev, startingBalance: b }; saveState(next); return next; });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState(prev => { const next = { ...prev, darkMode: !prev.darkMode }; saveState(next); return next; });
  }, []);

  const resetAll = useCallback(() => {
    clearState();
    setState({ startingBalance: 10000, journal: {}, darkMode: false });
  }, []);

  return (
    <DataContext.Provider value={{ state, addTrade, removeTrade, setStartingBalance, toggleDarkMode, resetAll, pairFilter, setPairFilter }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
