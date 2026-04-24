import type { TradeEntry, JournalData } from "../types";

export function getAllTrades(journal: JournalData): TradeEntry[] {
  return Object.values(journal).flat();
}

export function calcTotalProfit(trades: TradeEntry[]): number {
  return trades.filter(t => t.result === "win").reduce((s, t) => s + t.amount, 0);
}

export function calcTotalLoss(trades: TradeEntry[]): number {
  return trades.filter(t => t.result === "loss").reduce((s, t) => s + t.amount, 0);
}

export function calcNetPnL(trades: TradeEntry[]): number {
  return trades.reduce((s, t) => s + t.amount, 0);
}

export function calcWinRate(trades: TradeEntry[]): number {
  if (!trades.length) return 0;
  return (trades.filter(t => t.result === "win").length / trades.length) * 100;
}

export function calcCurrentStreak(trades: TradeEntry[]): number {
  if (!trades.length) return 0;
  const sorted = [...trades].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  let streak = 0;
  const last = sorted[sorted.length - 1].result;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (sorted[i].result === last) streak++;
    else break;
  }
  return last === "win" ? streak : -streak;
}

export interface BalancePoint {
  label: string;
  balance: number;
}

export function buildBalanceCurve(journal: JournalData, startingBalance: number): BalancePoint[] {
  const allDates = Object.keys(journal).sort();
  const points: BalancePoint[] = [{ label: "Start", balance: startingBalance }];
  let balance = startingBalance;
  for (const date of allDates) {
    for (const t of journal[date]) {
      balance += t.amount;
      points.push({ label: date, balance: parseFloat(balance.toFixed(2)) });
    }
  }
  return points;
}

export function getUniquePairs(journal: JournalData): string[] {
  const pairs = new Set<string>();
  for (const trades of Object.values(journal)) {
    for (const t of trades) pairs.add(t.pair);
  }
  return Array.from(pairs).sort();
}

export function getISOWeek(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  const jan4 = new Date(d.getFullYear(), 0, 4);
  const startOfWeek1 = new Date(jan4);
  startOfWeek1.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7));
  const diff = d.getTime() - startOfWeek1.getTime();
  const week = Math.floor(diff / (7 * 86400000)) + 1;
  const year = week < 1
    ? d.getFullYear() - 1
    : week > 52 && d.getMonth() === 11 && d.getDate() >= 29
    ? d.getFullYear() + 1
    : d.getFullYear();
  const w = week < 1 ? getISOWeekNumber(new Date(d.getFullYear() - 1, 11, 31)) : week > 52 ? 1 : week;
  return `${year}-W${String(w).padStart(2, "0")}`;
}

function getISOWeekNumber(d: Date): number {
  const jan4 = new Date(d.getFullYear(), 0, 4);
  const startOfWeek1 = new Date(jan4);
  startOfWeek1.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7));
  return Math.floor((d.getTime() - startOfWeek1.getTime()) / (7 * 86400000)) + 1;
}

export interface WeekStats {
  weekLabel: string;
  trades: TradeEntry[];
  totalProfit: number;
  totalLoss: number;
  winRate: number;
  expanded: boolean;
}

export function calcWeeklyStats(journal: JournalData): WeekStats[] {
  const map = new Map<string, TradeEntry[]>();
  for (const trades of Object.values(journal)) {
    for (const t of trades) {
      const week = getISOWeek(t.tradeDate || t.timestamp.slice(0, 10));
      if (!map.has(week)) map.set(week, []);
      map.get(week)!.push(t);
    }
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekLabel, trades]) => ({
      weekLabel,
      trades: [...trades].sort((a, b) => a.tradeDate.localeCompare(b.tradeDate)),
      totalProfit: calcTotalProfit(trades),
      totalLoss: calcTotalLoss(trades),
      winRate: calcWinRate(trades),
      expanded: false,
    }));
}

export function calcRadarScores(trades: TradeEntry[]) {
  const winRate = calcWinRate(trades);
  const profit = calcTotalProfit(trades);
  const loss = Math.abs(calcTotalLoss(trades));
  const pf = loss === 0 ? (profit > 0 ? 99 : 0) : profit / loss;
  const streak = calcCurrentStreak(trades);
  const discipline = Math.min(100, Math.max(0, 50 + streak * 8));
  const dayResults = Object.values(
    trades.reduce((acc, t) => {
      const day = t.tradeDate || t.timestamp.slice(0, 10);
      if (!acc[day]) acc[day] = 0;
      acc[day] += t.amount;
      return acc;
    }, {} as Record<string, number>)
  );
  const winDays = dayResults.filter(v => v > 0).length;
  const consistency = dayResults.length ? (winDays / dayResults.length) * 100 : 0;
  return [
    { subject: "Win Rate", score: Math.round(winRate) },
    { subject: "Profit Factor", score: Math.round(Math.min(100, pf / 3 * 100)) },
    { subject: "Consistency", score: Math.round(consistency) },
    { subject: "Risk Mgmt", score: Math.round(loss === 0 ? 100 : Math.min(100, (profit / loss) * 50)) },
    { subject: "Discipline", score: Math.round(discipline) },
  ];
}
