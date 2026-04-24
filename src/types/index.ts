export interface TradeEntry {
  id: string;
  amount: number;
  pair: string;
  result: "win" | "loss";
  timestamp: string;
  tradeDate: string;
  lotSize: number;
  rr: string;
}

export type JournalData = Record<string, TradeEntry[]>;

export interface AppState {
  startingBalance: number;
  journal: JournalData;
  darkMode: boolean;
}
