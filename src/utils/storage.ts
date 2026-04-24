import type { AppState } from "../types";

const KEY = "meba_journal_v3";

const SAMPLE_DATA: AppState = {
  startingBalance: 10000,
  darkMode: false,
  journal: {
    "2025-04-01": [
      { id: "1", amount: 320, pair: "BTC/USD", result: "win", timestamp: "2025-04-01T09:15:00Z", tradeDate: "2025-04-01", lotSize: 0.10, rr: "1:3" },
      { id: "2", amount: -80, pair: "EUR/USD", result: "loss", timestamp: "2025-04-01T11:30:00Z", tradeDate: "2025-04-01", lotSize: 0.05, rr: "1:2" },
    ],
    "2025-04-02": [
      { id: "3", amount: 150, pair: "ETH/USD", result: "win", timestamp: "2025-04-02T10:00:00Z", tradeDate: "2025-04-02", lotSize: 0.20, rr: "1:2" },
      { id: "4", amount: 200, pair: "BTC/USD", result: "win", timestamp: "2025-04-02T14:00:00Z", tradeDate: "2025-04-02", lotSize: 0.10, rr: "1:3" },
    ],
    "2025-04-03": [
      { id: "5", amount: -120, pair: "GBP/USD", result: "loss", timestamp: "2025-04-03T09:45:00Z", tradeDate: "2025-04-03", lotSize: 0.05, rr: "1:2" },
    ],
    "2025-04-07": [
      { id: "6", amount: 500, pair: "BTC/USD", result: "win", timestamp: "2025-04-07T08:30:00Z", tradeDate: "2025-04-07", lotSize: 0.50, rr: "1:5" },
      { id: "7", amount: -60, pair: "EUR/USD", result: "loss", timestamp: "2025-04-07T13:00:00Z", tradeDate: "2025-04-07", lotSize: 0.05, rr: "1:2" },
    ],
    "2025-04-08": [
      { id: "8", amount: 280, pair: "ETH/USD", result: "win", timestamp: "2025-04-08T10:15:00Z", tradeDate: "2025-04-08", lotSize: 0.20, rr: "1:3" },
    ],
    "2025-04-14": [
      { id: "11", amount: 410, pair: "BTC/USD", result: "win", timestamp: "2025-04-14T09:30:00Z", tradeDate: "2025-04-14", lotSize: 0.30, rr: "1:4" },
      { id: "12", amount: 130, pair: "EUR/USD", result: "win", timestamp: "2025-04-14T12:00:00Z", tradeDate: "2025-04-14", lotSize: 0.10, rr: "1:2" },
    ],
    "2025-04-15": [
      { id: "13", amount: -50, pair: "ETH/USD", result: "loss", timestamp: "2025-04-15T10:00:00Z", tradeDate: "2025-04-15", lotSize: 0.05, rr: "1:2" },
      { id: "14", amount: 180, pair: "BTC/USD", result: "win", timestamp: "2025-04-15T14:30:00Z", tradeDate: "2025-04-15", lotSize: 0.10, rr: "1:3" },
    ],
    "2025-04-17": [
      { id: "15", amount: 600, pair: "BTC/USD", result: "win", timestamp: "2025-04-17T08:00:00Z", tradeDate: "2025-04-17", lotSize: 1.00, rr: "1:5" },
    ],
  },
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return SAMPLE_DATA;
    return JSON.parse(raw) as AppState;
  } catch {
    return SAMPLE_DATA;
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function clearState(): void {
  localStorage.removeItem(KEY);
}
