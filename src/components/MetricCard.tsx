interface MetricCardProps {
  label: string;
  value: string;
  positive?: boolean;
  icon: string;
  sub?: string;
}

export function MetricCard({ label, value, positive, icon, sub }: MetricCardProps) {
  const valueColor =
    positive === true ? "text-emerald-500" :
    positive === false ? "text-red-500" :
    "text-[#1F2933] dark:text-white";

  return (
    <div className="bg-beige-card dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-[#DED4C6] dark:border-gray-700 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-[#1F2933]/50 dark:text-gray-400 uppercase tracking-wider">{label}</span>
        <span className="text-xl">{icon}</span>
      </div>
      <p className={`text-2xl font-bold ${valueColor}`}>{value}</p>
      {sub && <p className="text-xs text-[#1F2933]/40 dark:text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}
