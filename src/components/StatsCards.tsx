import { useData } from "../context/DataContext";
import { getAllTrades, calcNetPnL, calcTotalProfit, calcTotalLoss, calcWinRate, calcCurrentStreak } from "../utils/metrics";
import { MetricCard } from "./MetricCard";

export function StatsCards() {
  const { state, pairFilter } = useData();
  let trades = getAllTrades(state.journal);
  if (pairFilter) trades = trades.filter(t => t.pair === pairFilter);

  const netPnL = calcNetPnL(trades);
  const totalProfit = calcTotalProfit(trades);
  const totalLoss = calcTotalLoss(trades);
  const winRate = calcWinRate(trades);
  const streak = calcCurrentStreak(trades);
  const currentBalance = state.startingBalance + netPnL;
  const streakLabel = streak > 0 ? `+${streak} Win` : streak < 0 ? `${Math.abs(streak)} Loss` : "";

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <MetricCard label="Balance" value={`$${currentBalance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} icon="" />
      <MetricCard label="Total Profit" value={`+$${totalProfit.toFixed(2)}`} positive={true} icon="" sub={`${trades.filter(t => t.result === "win").length} wins`} />
      <MetricCard label="Total Loss" value={`-$${Math.abs(totalLoss).toFixed(2)}`} positive={false} icon="" sub={`${trades.filter(t => t.result === "loss").length} losses`} />
      <MetricCard label="Net P&L" value={`${netPnL >= 0 ? "+" : ""}$${netPnL.toFixed(2)}`} positive={netPnL > 0 ? true : netPnL < 0 ? false : undefined} icon="" />
      <MetricCard label="Win Rate" value={`${winRate.toFixed(1)}%`} positive={winRate >= 50} icon="" sub={`${trades.length} total trades`} />
      <MetricCard label="Streak" value={streakLabel} positive={streak > 0 ? true : streak < 0 ? false : undefined} icon="" />
    </div>
  );
}
