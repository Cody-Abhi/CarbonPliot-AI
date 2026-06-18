import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart, 
  Pie,
  Cell
} from 'recharts';
import { 
  Leaf, 
  Trees, 
  Car, 
  Zap, 
  Trash2, 
  TrendingDown, 
  ListOrdered,
  PlusCircle,
  TrendingUp,
  AlertCircle,
  Download,
  ShoppingBag
} from 'lucide-react';
import { ActivityLog, UserProfile, EmissionCategory } from '../types';

interface DashboardProps {
  logs: ActivityLog[];
  user: UserProfile;
  onDeleteLog: (id: string) => void;
  setActiveTab: (tab: string) => void;
  onOpenWeeklySummary?: () => void;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 p-3 rounded-xl shadow-md text-left z-50">
        <p className="text-[10px] font-mono font-bold text-gray-400 dark:text-zinc-500 mb-1">{label}</p>
        {payload.map((pld: any, idx: number) => (
          <p key={idx} style={{ color: pld.color }} className="text-xs font-black">
            {pld.name}: {pld.value} kg
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ARCHETYPES_LIST = [
  {
    id: 'eco-explorer',
    emoji: '🚲',
    title: 'Eco Explorer',
    tag: 'Low-transit master',
    description: 'Prioritizes walking, cycling, and electric rail commutes. Limits direct highway footprints by planning around smart transit lanes.',
    gradient: 'from-blue-500/10 to-emerald-500/10'
  },
  {
    id: 'green-gastronomist',
    emoji: '🥗',
    title: 'Green Gastronomist',
    tag: 'Plant-based crusader',
    description: 'Focuses key commitments on modern organic, local, and vegan/vegetarian nutrition, driving down farming operations emissions.',
    gradient: 'from-emerald-500/10 to-teal-500/10'
  },
  {
    id: 'grid-overlord',
    emoji: '⚡',
    title: 'Grid Overlord',
    tag: 'Smart utility engineer',
    description: 'Coordinates smart light triggers, minimizes standby loads, and optimizes major home appliances with precision.',
    gradient: 'from-amber-500/10 to-orange-500/10'
  }
];

export default function Dashboard({ logs, user, onDeleteLog, setActiveTab, onOpenWeeklySummary }: DashboardProps) {
  const activeArchetype = ARCHETYPES_LIST.find(a => a.id === user.archetypeId) || ARCHETYPES_LIST[0];

  
  // High-fidelity environmental equivalents
  const totalEmitted = logs.reduce((acc, curr) => acc + curr.carbonEmission, 0);
  
  // Baseline average without mitigation would be roughly 560 kg
  const baselineComparisonMonthly = 560;
  const savedCarbonMonthly = Math.max(0, baselineComparisonMonthly - totalEmitted);

  const treesPlantedEquivalent = Math.round(savedCarbonMonthly / 1.83); // ~1.83 kg per month per mature tree
  const carDriveSavedKm = Math.round(savedCarbonMonthly / 0.22); // ~0.22 kg CO2 per car km petrol
  const cellChargesSaved = Math.round(savedCarbonMonthly / 0.0084); // 8.4 grams per single charge

  // Category values configuration
  const categoryEmissions = {
    transportation: logs.filter(l => l.category === 'transportation').reduce((acc, curr) => acc + curr.carbonEmission, 0),
    food: logs.filter(l => l.category === 'food').reduce((acc, curr) => acc + curr.carbonEmission, 0),
    energy: logs.filter(l => l.category === 'energy').reduce((acc, curr) => acc + curr.carbonEmission, 0),
    shopping: logs.filter(l => l.category === 'shopping').reduce((acc, curr) => acc + curr.carbonEmission, 0),
  };

  const hasEmissions = logs.length > 0;

  // Pie chart data structure
  const pieData = [
    { name: 'Transport', value: Math.max(1, categoryEmissions.transportation), color: '#3b82f6' },
    { name: 'Diet & Food', value: Math.max(1, categoryEmissions.food), color: '#10b981' },
    { name: 'Household Energy', value: Math.max(1, categoryEmissions.energy), color: '#f59e0b' },
    { name: 'Retail Shopping', value: Math.max(1, categoryEmissions.shopping), color: '#a855f7' },
  ];

  // Progressive Weekly Trend Graph Data Hydration
  const dailyAggregation: Record<string, number> = {};
  logs.forEach(log => {
    const day = log.date.substring(5, 10); // e.g. "06-08"
    dailyAggregation[day] = (dailyAggregation[day] || 0) + log.carbonEmission;
  });

  // Sort daily logs to output proper visual trends
  const trendData = Object.keys(dailyAggregation).sort().map(day => ({
    name: day,
    "Emitted CO2 (kg)": parseFloat(dailyAggregation[day].toFixed(1)),
    "Target Benchmark": Math.round(user.monthlyFootprintTarget / 30)
  }));

  // Simple static fallback if trendData is single or empty to keep layout gorgeous
  const visualTrendData = trendData.length > 1 ? trendData : [
    { name: '06-01', "Emitted CO2 (kg)": 15, "Target Benchmark": 12 },
    { name: '06-03', "Emitted CO2 (kg)": 18, "Target Benchmark": 12 },
    { name: '06-05', "Emitted CO2 (kg)": 12, "Target Benchmark": 12 },
    { name: '06-07', "Emitted CO2 (kg)": 8, "Target Benchmark": 12 },
    { name: 'Active', "Emitted CO2 (kg)": totalEmitted > 0 ? Math.round(totalEmitted / 7) : 10, "Target Benchmark": 12 }
  ];

  const getCategoryTheme = (category: EmissionCategory) => {
    switch (category) {
      case 'transportation': return { bg: 'bg-blue-50 border border-blue-100 dark:bg-blue-950/20 dark:border-blue-900/30 text-blue-600 dark:text-blue-400', iconColor: 'text-blue-500' };
      case 'food': return { bg: 'bg-emerald-50 border border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400', iconColor: 'text-emerald-500' };
      case 'energy': return { bg: 'bg-amber-50 border border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/30 text-amber-600 dark:text-amber-400', iconColor: 'text-amber-500' };
      case 'shopping': return { bg: 'bg-purple-50 border border-purple-100 dark:bg-purple-950/20 dark:border-purple-900/30 text-purple-600 dark:text-purple-400', iconColor: 'text-purple-500' };
    }
  };

  // Dynamic monthly emissions calculations and comparison
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
  const currentYearMonthStr = `${currentYear}-${currentMonth}`; // e.g. "2026-06"

  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevYear = prevDate.getFullYear();
  const prevMonth = String(prevDate.getMonth() + 1).padStart(2, '0');
  const prevYearMonthStr = `${prevYear}-${prevMonth}`; // e.g. "2026-05"

  const currentMonthLogs = logs.filter(l => l.date && l.date.substring(0, 7) === currentYearMonthStr);
  const currentMonthEmissions = currentMonthLogs.reduce((sum, l) => sum + l.carbonEmission, 0);

  const prevMonthLogs = logs.filter(l => l.date && l.date.substring(0, 7) === prevYearMonthStr);
  const prevMonthEmissions = prevMonthLogs.reduce((sum, l) => sum + l.carbonEmission, 0);

  let percentageChange = 0;
  let changeType: 'increase' | 'decrease' | 'neutral' = 'neutral';
  let comparisonText = '';

  if (prevMonthEmissions > 0) {
    percentageChange = ((currentMonthEmissions - prevMonthEmissions) / prevMonthEmissions) * 100;
    if (percentageChange > 0) {
      changeType = 'increase';
      comparisonText = `${percentageChange.toFixed(1)}% increase vs. last month`;
    } else if (percentageChange < 0) {
      changeType = 'decrease';
      comparisonText = `${Math.abs(percentageChange).toFixed(1)}% decrease vs. last month`;
    } else {
      changeType = 'neutral';
      comparisonText = 'No changes vs. previous month';
    }
  } else {
    // Graceful baseline comparison when there is no recorded historical data for last month
    const baselineReference = user.monthlyFootprintTarget || 350;
    percentageChange = ((currentMonthEmissions - baselineReference) / baselineReference) * 100;
    if (percentageChange > 0) {
      changeType = 'increase';
      comparisonText = `${percentageChange.toFixed(1)}% above active budget target (${baselineReference} kg)`;
    } else if (percentageChange < 0) {
      changeType = 'decrease';
      comparisonText = `${Math.abs(percentageChange).toFixed(1)}% below active budget target (${baselineReference} kg)`;
    } else {
      changeType = 'neutral';
      comparisonText = 'Aligned with active budget target';
    }
  }

  const handleExportCSV = () => {
    if (logs.length === 0) return;

    const headers = ['id', 'date', 'category', 'description', 'amount', 'carbonEmission_kg'];
    
    const rows = logs.map(log => {
      // Escape inner quotes inside descriptions for robust CSV file parsing
      const escapedDesc = log.description.includes('"') 
        ? `"${log.description.replace(/"/g, '""')}"` 
        : `"${log.description}"`;
        
      return [
        log.id,
        log.date,
        log.category,
        escapedDesc,
        log.amount,
        log.carbonEmission
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `carbonpilot_activity_logs_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8" id="dashboard-view-main">
      
      {/* Prime Header Dashboard row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-150 dark:border-zinc-805 pb-5 gap-4">
        <div className="text-left">
          <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
            Eco-Dashboard Terminal
          </h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1 font-semibold">
            Analyze planetary load indices. Review carbon offsets, daily footprint records, and live gamification streaks.
          </p>
        </div>

        {/* Quick launch trigger */}
        <button
          onClick={() => setActiveTab('calculator')}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md"
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          Log New Action Row
        </button>
      </div>

      {/* Dynamic Grid: Promotions & Carbon DNA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="dashboard-promo-grid">
        {/* Sunday Summary Banner Trigger Callout */}
        <div className="lg:col-span-8 p-6 bg-gradient-to-r from-emerald-500 via-teal-650 to-[#4f46e5] rounded-3xl border border-emerald-400/30 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg shadow-emerald-500/5 select-none relative overflow-hidden" id="weekly-sunday-review-dashboard-banner">
          {/* Decorative ambient blobs in card background */}
          <div className="absolute -right-16 -top-16 w-44 h-44 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-emerald-300/10 rounded-full blur-xl pointer-events-none" />
          
          <div className="flex items-start md:items-center gap-4 text-left relative z-10">
            <div className="p-3 bg-white/10 dark:bg-zinc-950/20 rounded-2xl flex-shrink-0 border border-white/20 self-start md:self-auto shadow-inner animate-pulse">
              <Leaf className="w-6 h-6 text-emerald-300 fill-emerald-300" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center flex-wrap gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/10 text-[10px] font-mono uppercase tracking-widest font-black text-emerald-100">
                  Weekly Performance Audit
                </span>
                {new Date().getDay() === 0 && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                  </span>
                )}
              </div>
              <h3 className="text-base md:text-lg font-sans font-black tracking-tight leading-snug">
                Sunday Weekly summary
              </h3>
              <p className="text-[11px] text-emerald-100/90 max-w-xl font-semibold leading-relaxed">
                Track your transport, diet, household utilities, and retail footprints this past week compared to your <strong>Paris Goal Target ({user.monthlyFootprintTarget} kg CO2)</strong>.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenWeeklySummary}
            className="px-5 py-3 bg-white text-emerald-950 hover:bg-emerald-50 text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-sm group cursor-pointer relative z-10 flex-shrink-0 self-stretch md:self-auto text-center border-none"
            id="btn-trigger-weekly-modal-banner"
          >
            Open Report
          </button>
        </div>

        {/* Dynamic Carbon DNA Card */}
        <div className={`lg:col-span-4 p-6 bg-gradient-to-br ${activeArchetype.gradient} border border-gray-150 dark:border-zinc-800 rounded-3xl shadow-sm relative overflow-hidden flex flex-col justify-between text-left`} id="carbon-dna-dashboard-card">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono uppercase tracking-widest font-black text-emerald-600 dark:text-emerald-450">
                Your Carbon DNA Profile
              </span>
              <span className="text-xl">{activeArchetype.emoji}</span>
            </div>
            
            <div>
              <h3 className="text-md font-sans font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                {activeArchetype.title}
              </h3>
              <p className="text-[10px] text-emerald-605 dark:text-emerald-400 font-bold font-mono tracking-wide">
                {activeArchetype.tag}
              </p>
            </div>
            
            <p className="text-[11px] text-gray-500 dark:text-zinc-400 leading-normal font-semibold">
              {activeArchetype.description}
            </p>
          </div>

          <button
            onClick={() => setActiveTab('gamification')}
            className="px-4 py-2 mt-4 bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-650 dark:text-emerald-450 text-[11px] font-bold tracking-wide rounded-xl transition-all text-center border border-emerald-500/20 cursor-pointer self-start"
            id="btn-goto-dna-missions"
          >
            Manage Pathways
          </button>
        </div>
      </div>

      {/* KPI Stats Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6" id="dashboard-kpi-grid">
        
        {/* KPI: Monthly Emission */}
        <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 p-6 rounded-3xl shadow-sm flex flex-col justify-between h-36 relative overflow-hidden text-left" id="kpi-emission">
          <div className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/20 flex items-center justify-center text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900/30">
            <TrendingUp className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 dark:text-zinc-500 font-black">Active Carbon Load</span>
          <div className="text-left">
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-mono font-black text-gray-900 dark:text-white">{totalEmitted.toFixed(1)}</span>
              <span className="text-xs text-gray-400 dark:text-zinc-550 font-mono font-black">kg CO2</span>
            </div>
            <p className="text-[10px] text-gray-500 dark:text-zinc-450 mt-1 font-sans font-semibold">Sum of all tracked emissions this cycle</p>
          </div>
        </div>

        {/* KPI: Monthly Summary Status */}
        <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 p-6 rounded-3xl shadow-sm flex flex-col justify-between h-36 relative overflow-hidden text-left" id="kpi-monthly-summary">
          <div className={`absolute right-4 top-4 w-9 h-9 rounded-xl border flex items-center justify-center ${
            changeType === 'decrease' 
              ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-650 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30' 
              : 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border-red-100 dark:border-red-900/30'
          }`}>
            {changeType === 'decrease' ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 dark:text-zinc-500 font-black">
            {now.toLocaleString('default', { month: 'long' })} Summary
          </span>
          <div className="text-left">
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-mono font-black text-gray-900 dark:text-white">{currentMonthEmissions.toFixed(1)}</span>
              <span className="text-xs text-gray-400 dark:text-zinc-550 font-mono font-black">kg CO2</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`text-[10px] font-black font-mono flex items-center ${
                changeType === 'decrease' 
                  ? 'text-emerald-650 dark:text-emerald-400' 
                  : 'text-red-500 dark:text-red-400'
              }`}>
                {changeType === 'decrease' ? '↓' : '↑'} {Math.abs(percentageChange).toFixed(1)}%
              </span>
              <span className="text-[9px] text-gray-450 dark:text-zinc-500 font-sans font-semibold truncate max-w-[120px]" title={comparisonText}>
                {prevMonthLogs.length > 0 ? 'vs last month' : 'vs target'}
              </span>
            </div>
          </div>
        </div>

        {/* KPI: Saved Offsets */}
        <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 p-6 rounded-3xl shadow-sm flex flex-col justify-between h-36 relative overflow-hidden text-left" id="kpi-savings">
          <div className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/35">
            <TrendingDown className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#10b981] dark:text-emerald-450 font-black">Estimated Savings Offset</span>
          <div className="text-left">
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-mono font-black text-emerald-650 dark:text-emerald-400">-{savedCarbonMonthly.toFixed(1)}</span>
              <span className="text-xs text-emerald-600 dark:text-emerald-450 font-mono font-black">kg CO2</span>
            </div>
            <p className="text-[10px] text-emerald-600 dark:text-emerald-450 mt-1 font-mono font-bold leading-none">Vs. average standard (560 kg)</p>
          </div>
        </div>

        {/* KPI: Target Benchmark */}
        <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 p-6 rounded-3xl shadow-sm flex flex-col justify-between h-36 relative overflow-hidden text-left" id="kpi-budget">
          <div className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/20 flex items-center justify-center text-emerald-650 dark:text-emerald-400 border border-teal-100 dark:border-teal-900/30">
            <Leaf className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 dark:text-zinc-500 font-black">Cycle Global Budget</span>
          <div className="text-left">
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-mono font-black text-gray-900 dark:text-white">{user.monthlyFootprintTarget}</span>
              <span className="text-xs text-gray-400 dark:text-zinc-550 font-mono font-black">kg Limit</span>
            </div>
            <p className="text-[10px] text-gray-500 dark:text-zinc-450 mt-1 font-sans font-semibold">Goal aligned with Paris Climate limits</p>
          </div>
        </div>

        {/* KPI: Streak Count */}
        <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 p-6 rounded-3xl shadow-sm flex flex-col justify-between h-36 relative overflow-hidden text-left" id="kpi-streak">
          <div className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-950/20 flex items-center justify-center text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900/30">
            <TrendingDown className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-gray-400 dark:text-zinc-500 font-black">Daily Climate Streak</span>
          <div className="text-left">
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-mono font-black text-gray-900 dark:text-white">{user.streak}</span>
              <span className="text-xs text-gray-400 dark:text-zinc-550 font-mono font-black">Days Live</span>
            </div>
            <p className="text-[10px] text-orange-600 dark:text-orange-400 mt-1 font-mono font-bold leading-none">Log daily to keep streak active!</p>
          </div>
        </div>

      </div>

      {/* Grid: Charts Display Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Row Carbon Trends Over Time - 8 Cols */}
        <div className="lg:col-span-8 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 rounded-3xl p-6 flex flex-col h-[380px] shadow-sm text-left animate-fade-in" id="dashboard-trend-chart">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-widest font-mono mb-4 flex items-center gap-1.5">
            <TrendingDown className="w-4 h-4 text-emerald-500" />
            Emissions Snapshot & Benchmarks
          </h3>

          <div className="flex-1 min-h-0 w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={visualTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="emittedColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.15} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} fontFamily='monospace' />
                <YAxis stroke="#94a3b8" fontSize={10} fontFamily='monospace' />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="Emitted CO2 (kg)" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#emittedColor)" />
                <Area type="monotone" dataKey="Target Benchmark" stroke="#3b82f6" strokeWidth={1.5} strokeDasharray="5 5" fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Breakdown - 4 Cols */}
        <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-3xl p-6 flex flex-col items-center justify-between h-[380px] shadow-sm text-left">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-widest font-mono self-start flex items-center gap-1.5">
            <ListOrdered className="w-4 h-4 text-slate-500" />
            Category Footprint Weight
          </h3>

          {hasEmissions ? (
            <div className="w-full flex-1 flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Centered label */}
              <div className="absolute flex flex-col items-center">
                <span className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 uppercase tracking-widest font-black leading-none">Total</span>
                <span className="text-xl font-mono font-black text-gray-950 dark:text-white mt-1.5">{totalEmitted.toFixed(0)} kg</span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
              <AlertCircle className="w-8 h-8 text-gray-350 dark:text-zinc-655 mb-2" />
              <p className="text-xs text-gray-500 dark:text-zinc-400 font-semibold leading-relaxed">No records submitted yet today. Sliders on the carbon calculator will hydrate this layout!</p>
            </div>
          )}

          {/* Simple Legend indicator row */}
          <div className="w-full grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-gray-100 dark:border-zinc-800 pt-4">
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded shrink-0 bg-blue-500" /> <span className="text-gray-500 dark:text-zinc-400 font-semibold truncate">Mobility</span></div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded shrink-0 bg-emerald-500" /> <span className="text-gray-550 dark:text-zinc-400 font-semibold truncate">Food</span></div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded shrink-0 bg-amber-500" /> <span className="text-gray-550 dark:text-zinc-400 font-semibold truncate">Energy</span></div>
            <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded shrink-0 bg-purple-500" /> <span className="text-gray-550 dark:text-zinc-400 font-semibold truncate">Shopping</span></div>
          </div>
        </div>

      </div>

      {/* Conversion Metric Equivalents row (Impact visualizer) */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 rounded-3xl p-6 shadow-sm space-y-4 text-left">
        
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-mono text-emerald-650 dark:text-emerald-450 uppercase tracking-widest font-black">Ecological Equivalency Conversions</span>
          <h4 className="text-xl font-sans font-black text-gray-900 dark:text-white leading-none">Your Saved Emission Equivalents</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Equivalency 1: Trees */}
          <div className="p-5 bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 rounded-3xl flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/20 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold shrink-0">
              <Trees className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[9px] uppercase font-mono text-gray-400 dark:text-zinc-550 font-bold leading-none">Reforestation Impact</p>
              <h4 className="text-lg font-mono font-black text-gray-900 dark:text-white mt-2">+{treesPlantedEquivalent} Trees</h4>
              <p className="text-[10px] text-gray-500 dark:text-zinc-400 leading-normal mt-1 font-semibold">Annual carbon absorption matching saved offset.</p>
            </div>
          </div>

          {/* Equivalency 2: Auto Kms */}
          <div className="p-5 bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 rounded-3xl flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/20 flex items-center justify-center text-blue-750 dark:text-blue-400 font-bold shrink-0">
              <Car className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[9px] uppercase font-mono text-gray-400 dark:text-zinc-550 font-bold leading-none">Vehicle Miles Deflected</p>
              <h4 className="text-lg font-mono font-black text-gray-900 dark:text-white mt-2">-{carDriveSavedKm} km</h4>
              <p className="text-[10px] text-gray-500 dark:text-zinc-400 leading-normal mt-1 font-semibold">Driving km on standard vehicles avoided.</p>
            </div>
          </div>

          {/* Equivalency 3: Phone Charges */}
          <div className="p-5 bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 rounded-3xl flex items-center gap-4 text-left">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/20 flex items-center justify-center text-amber-700 dark:text-amber-400 font-bold shrink-0">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[9px] uppercase font-mono text-gray-400 dark:text-zinc-555 font-bold leading-none">Battery Charge Equivalent</p>
              <h4 className="text-lg font-mono font-black text-gray-900 dark:text-white mt-2">+{cellChargesSaved.toLocaleString()} Charges</h4>
              <p className="text-[10px] text-gray-500 dark:text-zinc-400 leading-normal mt-1 font-semibold">Mobile phone charges offset through utilities.</p>
            </div>
          </div>

        </div>
      </div>

      {/* Activity Logs Timeline list */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 rounded-3xl p-6 shadow-sm space-y-4 text-left" id="dashboard-timeline">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-100 dark:border-zinc-800 pb-3 gap-2">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            Tracked Emission Activities Logs
          </h3>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-black text-gray-400 dark:text-zinc-500">
              Total Records: {logs.length}
            </span>
            {logs.length > 0 && (
              <button
                id="btn-export-csv"
                onClick={handleExportCSV}
                className="bg-gray-50 dark:bg-zinc-950 hover:bg-gray-100 dark:hover:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-emerald-650 dark:text-emerald-450 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-all"
                title="Export list as CSV"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            )}
          </div>
        </div>

        {logs.length > 0 ? (
          <div className="divide-y divide-gray-100 dark:divide-zinc-800/80 overflow-hidden rounded-2xl border border-gray-100 dark:border-zinc-800">
            {logs.map((log) => {
              const categoryTheme = getCategoryTheme(log.category);
              return (
                <div 
                  key={log.id}
                  className="p-4 flex items-center justify-between bg-white dark:bg-zinc-900 hover:bg-gray-50/50 dark:hover:bg-zinc-950/40 transition-all gap-4 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-[9px] font-mono px-2 py-1 rounded-md uppercase font-black shrink-0 ${categoryTheme?.bg}`}>
                      {log.category}
                    </span>
                    <div className="text-left">
                      <h4 className="text-xs font-bold text-gray-800 dark:text-zinc-200">{log.description}</h4>
                      <p className="text-[9px] text-gray-400 dark:text-zinc-500 font-mono mt-0.5 font-bold">{log.date}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-xs font-mono font-black text-gray-905 dark:text-white">+{log.carbonEmission} kg CO2</p>
                    </div>
                    <button
                      id={`btn-delete-log-${log.id}`}
                      onClick={() => onDeleteLog(log.id)}
                      className="text-gray-400 hover:text-red-505 dark:hover:text-red-400 p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer transition-all"
                      title="Erase log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-3xl flex flex-col items-center justify-center text-center">
            <AlertCircle className="w-8 h-8 text-gray-350 dark:text-zinc-700 mb-2" />
            <h4 className="text-sm font-sans font-semibold text-gray-400 dark:text-zinc-500">Operational Log is Empty</h4>
            <p className="text-xs text-gray-500 dark:text-zinc-500 max-w-xs mt-1 font-semibold">
              Add your commuting factors, nutrition style, or power utility settings inside the calculator panel to map emission statistics.
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
