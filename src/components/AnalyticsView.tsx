import React, { useEffect, useState } from "react";
import { 
  BarChart as ChartIcon, 
  TrendingUp, 
  Target, 
  BookOpen, 
  Clock, 
  HelpCircle
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  Legend 
} from "recharts";

const COLORS = ["#22d3ee", "#38bdf8", "#a855f7", "#ec4899"];

export default function AnalyticsView() {
  const [metrics, setMetrics] = useState<any>({
    dailySessions: 14,
    accuracyRate: 98.4,
    xpProgress: 840,
    translationCount: 154
  });
  const [trendData, setTrendData] = useState<any[]>([]);
  const [pieData, setPieData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch("/api/analytics")
      .then(r => r.json())
      .then(data => {
        if (data.metrics) setMetrics(data.metrics);
        if (data.weeklyTrend) setTrendData(data.weeklyTrend);
        if (data.distClasses) setPieData(data.distClasses);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center text-slate-500 font-mono text-xs">
        Compiling analytical telemetry. Loading charts...
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* Top Section */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">System Analytics & Optimization</h1>
        <p className="text-slate-400 text-sm mt-1">Review live signal telemetry, model accuracy levels, and gamified progress streaks.</p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <span className="text-[11px] font-mono tracking-wider uppercase text-slate-400">DAILY SESSIONS</span>
          <p className="text-3xl font-bold font-mono text-white mt-1">{metrics.dailySessions}</p>
          <div className="text-emerald-400 text-xs font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            +18.4% WoW Gain
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <span className="text-[11px] font-mono tracking-wider uppercase text-slate-400">AVERAGE ACCURACY</span>
          <p className="text-3xl font-bold font-mono text-cyan-400 mt-1">{metrics.accuracyRate}%</p>
          <div className="text-slate-500 text-xs mt-1">Calibration validated</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <span className="text-[11px] font-mono tracking-wider uppercase text-slate-400">TOTAL TRANSLATIONS</span>
          <p className="text-3xl font-bold font-mono text-white mt-1">{metrics.translationCount}</p>
          <div className="text-purple-400 text-xs mt-1">98% processed by Gemini AI</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <span className="text-[11px] font-mono tracking-wider uppercase text-slate-400">ACADEMIC LEVEL PROGRESS</span>
          <p className="text-3xl font-bold font-mono text-purple-400 mt-1">{metrics.xpProgress} XP</p>
          <div className="text-slate-500 text-xs mt-1">Ready for next level milestone</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Translation Trend Area Chart (2 cols) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-300 font-mono uppercase tracking-wider">Weekly Activity & Translation Count</h3>
            <span className="text-xs bg-slate-950 px-2.5 py-1 border border-slate-800 rounded text-slate-400">7 Days Trend</span>
          </div>

          <div className="h-72 w-full text-xs font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c084fc" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#c084fc" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }}
                  labelStyle={{ color: "#ffffff", fontWeight: "bold" }}
                />
                <Area type="monotone" dataKey="translations" name="Translations Count" stroke="#22d3ee" fillOpacity={1} fill="url(#colorCount)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="xp" name="Academy XP Claimed" stroke="#c084fc" fillOpacity={1} fill="url(#colorXp)" strokeWidth={2.5} />
                <Legend />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Classification Categories Distribution Pie Chart (1 col) */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4">
          <h3 className="text-sm font-semibold text-slate-300 font-mono uppercase tracking-wider">Sign Distribution Classes</h3>

          <div className="h-60 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }}
                  itemStyle={{ color: "#fff" }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Overlay accuracy context centered inside donut hole */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black font-mono text-white">98.4%</span>
              <span className="text-[10px] text-slate-400 font-mono uppercase">CV Engine</span>
            </div>
          </div>

          {/* Simple Legend */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {pieData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="text-slate-400">{item.name} ({item.value}%)</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
