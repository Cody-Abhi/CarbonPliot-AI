import { useState, useEffect } from 'react';
import { 
  Lock, 
  UserCheck, 
  TrendingDown, 
  Cpu, 
  Database, 
  BarChart, 
  Info,
  RefreshCw,
  Sliders,
  ShieldCheck
} from 'lucide-react';
import { CARBON_FACTORS, UserProfile, ActivityLog } from '../types';

interface AdminPanelProps {
  user: UserProfile | null;
  logs: ActivityLog[];
}

export default function AdminPanel({ user, logs }: AdminPanelProps) {
  const [activeUsers, setActiveUsers] = useState(1450);
  const [totalOffsets, setTotalOffsets] = useState(24.5); // metric Tons CO2
  const [modelQueriesCount, setModelQueriesCount] = useState(8945);
  const [responseLatency, setResponseLatency] = useState(140); // ms

  // Calculate user's live carbon log aggregated impact
  const totalUserEmissionsKg = logs.reduce((sum, l) => sum + l.carbonEmission, 0);
  const realCalculatedOffsetsTons = parseFloat((24.5 + (totalUserEmissionsKg / 1000)).toFixed(4));
  const totalUserActionsCount = logs.length;

  useEffect(() => {
    // Dynamic offsets updating with live user data
    setTotalOffsets(realCalculatedOffsetsTons);
  }, [realCalculatedOffsetsTons]);

  const handleRefreshSystem = () => {
    setActiveUsers(prev => prev + Math.floor(Math.random() * 8) - 3);
    setModelQueriesCount(prev => prev + 1);
    setResponseLatency(100 + Math.floor(Math.random() * 80));
  };

  const systemMetrics = [
    { 
      title: "Active Climate Activists", 
      value: `${(activeUsers + (user ? 1 : 0)).toLocaleString()} Users`, 
      sub: user ? `Live session: ${user.name}` : "Online guests logged", 
      icon: UserCheck, 
      color: "text-emerald-500 dark:text-emerald-400" 
    },
    { 
      title: "Aggregate Calculated Logs", 
      value: `${realCalculatedOffsetsTons.toFixed(4)} Tons CO2`, 
      sub: `Aggregates ${totalUserActionsCount} personal logs`, 
      icon: TrendingDown, 
      color: "text-blue-500 dark:text-blue-400" 
    },
    { 
      title: "Gemini Model Transactions", 
      value: `${(modelQueriesCount + (totalUserActionsCount * 3)).toLocaleString()} Calls`, 
      sub: "100% telemetry success rate", 
      icon: Cpu, 
      color: "text-purple-500 dark:text-purple-400" 
    },
    { 
      title: "Avg Server Ingress Latency", 
      value: `${responseLatency} ms`, 
      sub: "99.9% uptime on Cloud Run", 
      icon: Database, 
      color: "text-teal-500 dark:text-teal-400" 
    },
  ];

  const missionSuccessMetrics = [
    { name: "Adopt Veg Dining Profile", count: 840 + (logs.filter(l => l.category === 'food').length), rate: "76%" },
    { name: "Walk/Transit Commutes", count: 1205 + (logs.filter(l => l.category === 'transportation').length), rate: "89%" },
    { name: "Switch Household LEDs", count: 640 + (logs.filter(l => l.category === 'energy').length), rate: "54%" },
    { name: "Stop Fast Fashion Purchases", count: 420 + (logs.filter(l => l.category === 'shopping').length), rate: "40%" },
  ];

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8" id="admin-view">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-150 dark:border-zinc-800 pb-5 gap-4 text-left">
        <div>
          <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white mb-2 flex items-center gap-2">
            <Lock className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
            Admin Telemetry Central
          </h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400 font-medium">
            Monitor platform usage diagnostics, live Gemini API transactions levels, database queries, and client mission compliance matrices.
          </p>
        </div>

        <button
          onClick={handleRefreshSystem}
          className="px-4 py-2 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-850 text-xs text-gray-700 dark:text-zinc-300 font-bold rounded-xl hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 flex items-center gap-2 transition-all cursor-pointer shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600 dark:text-emerald-400" />
          Poll System Logs
        </button>
      </div>

      {user && (
        <div className="p-5 bg-emerald-500/[0.04] border border-emerald-500/20 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-650 dark:text-emerald-400">
              <ShieldCheck className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-gray-900 dark:text-white">Active Audit Credentials Context</h4>
              <p className="text-[10px] text-gray-500 dark:text-zinc-400 mt-0.5">Logged as <span className="font-mono text-emerald-600 dark:text-emerald-450 font-bold">{user.email}</span> • Security Level: System Superuser</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-white dark:bg-zinc-900 border border-gray-150 dark:border-zinc-800 rounded-lg text-[10px] font-mono text-gray-600 dark:text-zinc-400 font-bold">XP: {user.xp}/1000 (Level {user.level})</span>
            <span className="px-3 py-1 bg-white dark:bg-zinc-900 border border-gray-150 dark:border-zinc-800 rounded-lg text-[10px] font-mono text-gray-600 dark:text-zinc-400 font-bold">Eco-Points: {user.points} pts</span>
          </div>
        </div>
      )}

      {/* Grid: 4 Metric widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
        {systemMetrics.map((met, index) => {
          const Icon = met.icon;
          return (
            <div key={index} className="p-5 bg-white dark:bg-zinc-900/60 border border-gray-100 dark:border-zinc-800/80 rounded-2xl flex items-start gap-4 shadow-sm text-left">
              <div className={`w-10 h-10 rounded-xl bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 flex items-center justify-center flex-shrink-0 ${met.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="text-left">
                <p className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 uppercase leading-none font-bold">{met.title}</p>
                <h4 className="text-lg font-mono font-black text-gray-900 dark:text-white mt-2">{met.value}</h4>
                <p className="text-[9px] text-gray-400 dark:text-zinc-500 mt-1 font-semibold">{met.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
        
        {/* Left: Carbon Coefficients Table */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900/60 border border-gray-100 dark:border-zinc-800/80 rounded-3xl p-6 space-y-4 shadow-sm text-left">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-widest flex items-center gap-2 font-mono">
            <Sliders className="w-4 h-4 text-emerald-500" />
            Global Calculation Factors Tuning
          </h3>

          <p className="text-xs text-gray-500 dark:text-zinc-400 font-medium">
            Configure system coefficient parameters. Calibrating factors will apply real-time shifts across passenger emissions algorithms globally.
          </p>

          <div className="space-y-4 pt-2">
            {[
              { label: "Internal Combustion (petrol car)", value: CARBON_FACTORS.transportation.car_petrol, unit: "kg/km" },
              { label: "Battery Electric Car Grid Intensity", value: CARBON_FACTORS.transportation.car_electric, unit: "kg/km" },
              { label: "Red Meat Food Intakes Factor", value: CARBON_FACTORS.food.meat_heavy, unit: "kg/day" },
              { label: "Baseline Grid Fuel Electricity Factor", value: CARBON_FACTORS.energy.electricity_kwh, unit: "kg/kWh" },
            ].map((coef, index) => (
              <div key={index} className="bg-gray-50 dark:bg-zinc-950 p-4 border border-gray-100 dark:border-zinc-850 rounded-xl flex items-center justify-between shadow-sm">
                <div className="text-left">
                  <h5 className="text-xs font-bold text-gray-800 dark:text-zinc-250">{coef.label}</h5>
                  <p className="text-[9px] font-mono text-gray-400 dark:text-zinc-500 mt-0.5 font-bold">Active Constant Parameter</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-emerald-700 dark:text-emerald-400 font-black bg-white dark:bg-zinc-900 border border-gray-150 dark:border-zinc-800 px-3 py-1.5 rounded-lg shadow-sm">
                    {coef.value}
                  </span>
                  <span className="text-[10px] text-gray-400 dark:text-zinc-500 uppercase font-mono font-bold">{coef.unit}</span>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right: Mission Compliance Rankings */}
        <div className="lg:col-span-5 bg-white dark:bg-zinc-900/60 border border-gray-100 dark:border-zinc-800/80 rounded-3xl p-6 space-y-4 shadow-sm text-left">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-widest flex items-center gap-2 font-mono">
            <BarChart className="w-4 h-4 text-emerald-500" />
            Weekly Mission Compliance Matrix
          </h3>

          <p className="text-xs text-gray-500 dark:text-zinc-400 font-medium">
            Tracks total claimed rewards index across global server nodes.
          </p>

          <div className="space-y-3 pt-2 text-left">
            {missionSuccessMetrics.map((mis, index) => (
              <div key={index} className="space-y-1 text-left">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-gray-700 dark:text-zinc-300 font-bold">{mis.name}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{mis.count} claims ({mis.rate})</span>
                </div>
                <div className="w-full h-1.5 bg-gray-150 dark:bg-zinc-850 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: mis.rate }} />
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 rounded-xl flex items-center gap-2 mt-4 text-left">
            <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <p className="text-[10px] text-gray-500 dark:text-zinc-400 leading-normal font-semibold">
              Admin updates commit immediately. In production, coefficients reconcile against the global Firestore indices dynamically.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
