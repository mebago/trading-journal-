import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine } from "recharts";
import { useData } from "../context/DataContext";
import { buildBalanceCurve } from "../utils/metrics";

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const balance = payload[0]?.value as number;
  return (
    <div className="bg-beige-card dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 shadow-lg text-sm">
      <p className="text-gray-400 text-xs mb-1">{label}</p>
      <p className="font-bold text-gray-800 dark:text-white">${balance?.toFixed(2)}</p>
    </div>
  );
}

export function Chart() {
  const { state } = useData();
  const data = buildBalanceCurve(state.journal, state.startingBalance);
  const isPositive = data.length > 1 && data[data.length - 1].balance >= state.startingBalance;
  const color = isPositive ? "#10b981" : "#ef4444";

  if (data.length <= 1) {
    return (
      <div className="bg-beige-card dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-[#DED4C6] dark:border-gray-700 flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-4xl mb-2"></p>
          <p className="text-gray-400 text-sm">Add trades to see your balance curve</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-beige-card dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-[#DED4C6] dark:border-gray-700">
      <h2 className="text-base font-bold text-gray-700 dark:text-gray-200 mb-4">Balance Curve</h2>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
          <defs>
            <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.2} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
          <XAxis dataKey="label" tick={{ fill: "#9ca3af", fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
          <YAxis tick={{ fill: "#9ca3af", fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
          <ReferenceLine y={state.startingBalance} stroke="#d1d5db" strokeDasharray="4 4" />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="balance" stroke={color} strokeWidth={2.5} fill="url(#balGrad)" dot={false} activeDot={{ r: 5, fill: color, stroke: "#fff", strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

