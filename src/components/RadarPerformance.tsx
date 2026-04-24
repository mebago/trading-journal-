import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useData } from '../context/DataContext';
import { getAllTrades, calcRadarScores } from '../utils/metrics';

export function RadarPerformance() {
  const { state } = useData();
  const trades = getAllTrades(state.journal);
  const scores = calcRadarScores(trades);
  const overall = scores.length ? Math.round(scores.reduce((s, d) => s + d.score, 0) / scores.length) : 0;
  const scoreColor = overall >= 70 ? 'text-emerald-500' : overall >= 50 ? 'text-amber-500' : 'text-red-500';
  const scoreBg = overall >= 70 ? 'bg-emerald-50 dark:bg-emerald-900/20' : overall >= 50 ? 'bg-amber-50 dark:bg-amber-900/20' : 'bg-red-50 dark:bg-red-900/20';

  return (
    <div className="bg-beige-card dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-[#DED4C6] dark:border-gray-700">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-base font-bold text-gray-700 dark:text-gray-200">Performance Score</h2>
        <div className={`${scoreBg} ${scoreColor} text-2xl font-bold rounded-xl px-4 py-1`}>{overall}</div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <RadarChart data={scores} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 11 }} />
          <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
          <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 12 }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

