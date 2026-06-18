import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Sparkles, 
  TrendingDown, 
  TrendingUp, 
  Percent, 
  HelpCircle, 
  Check, 
  Award, 
  Calendar, 
  Car, 
  Zap, 
  Apple, 
  ShoppingBag,
  Leaf
} from 'lucide-react';
import { ActivityLog, UserProfile, EmissionCategory } from '../types';

interface Tip {
  id: string;
  title: string;
  category: string;
  action: string;
  impact: string;
}

interface WeeklySummaryData {
  weeklyEmissions: number;
  weeklyTarget: number;
  savedCo2: number;
  percentOfTargetUsed: number;
  status: 'excellent' | 'good' | 'over_budget';
  categoryBreakdown: {
    transportation: number;
    food: number;
    energy: number;
    shopping: number;
  };
  aiAnalysis: string;
  tips: Tip[];
}

interface WeeklySummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  logs: ActivityLog[];
  user: UserProfile;
  onGrantReward: (xp: number, points: number, msg: string) => void;
}

export default function WeeklySummaryModal({ isOpen, onClose, logs, user, onGrantReward }: WeeklySummaryModalProps) {
  const [data, setData] = useState<WeeklySummaryData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [committedTips, setCommittedTips] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isOpen) {
      fetchWeeklySummary();
    }
  }, [isOpen, logs, user.monthlyFootprintTarget]);

  const fetchWeeklySummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/weekly-summary', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          logs,
          monthlyTarget: user.monthlyFootprintTarget,
          username: user.name
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch environmental intelligence from backend.');
      }

      const result = await response.json();
      setData(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Unable to connect to carbon intelligence server.');
    } finally {
      setLoading(false);
    }
  };

  const handleCommitTip = (tipId: string, tipTitle: string) => {
    if (committedTips[tipId]) return;
    setCommittedTips(prev => ({ ...prev, [tipId]: true }));
    onGrantReward(
      200, 
      40, 
      `Committed to "${tipTitle}" for next week! Prepare to shrink your output.`
    );
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'transportation': return <Car className="w-4 h-4 text-blue-500" />;
      case 'energy': return <Zap className="w-4 h-4 text-amber-500" />;
      case 'food': return <Apple className="w-4 h-4 text-emerald-500" />;
      case 'shopping': return <ShoppingBag className="w-4 h-4 text-purple-500" />;
      default: return <Leaf className="w-4 h-4 text-emerald-500" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'transportation': return 'bg-blue-100 hover:bg-blue-200 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-400';
      case 'energy': return 'bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-400';
      case 'food': return 'bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-400';
      case 'shopping': return 'bg-purple-100 hover:bg-purple-200 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 text-purple-700 dark:text-purple-400';
      default: return 'bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300';
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" id="weekly-summary-modal-container">
        {/* Backdrop overlay */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-stone-900/40 dark:bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal Sheet panel */}
        <motion.div
          id="weekly-summary-modal-content"
          initial={{ opacity: 0, scale: 0.95, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 25 }}
          transition={{ type: 'spring', duration: 0.5 }}
          className="relative w-full max-w-3xl bg-white dark:bg-[#0c0e1a] border border-gray-150 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 font-sans text-stone-900 dark:text-zinc-100"
        >
          {/* Top Banner decoration */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500" />
          
          {/* Header */}
          <div className="p-6 sm:p-8 flex items-start justify-between border-b border-gray-100 dark:border-zinc-800">
            <div className="space-y-1.5 text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/50 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-450 text-xs font-mono font-bold uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5" />
                Sunday Performance Audit
              </div>
              <h2 className="text-xl sm:text-2xl font-sans font-black tracking-tight flex items-center gap-2 text-stone-900 dark:text-white">
                Weekly CarbonPilot Review <Sparkles className="w-5 h-5 text-emerald-500 fill-emerald-500 animate-pulse" />
              </h2>
              <p className="text-xs text-gray-500 dark:text-zinc-400">
                Detailed sustainability offsets, budget metrics, and custom AI tips.
              </p>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-zinc-700 cursor-pointer"
              id="btn-close-summary-modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Scroll context */}
          <div className="p-6 sm:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
            
            {loading && (
              <div className="py-20 flex flex-col items-center justify-center space-y-4" id="modal-loading-indicator">
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-emerald-500 animate-spin" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-sans font-bold text-stone-700 dark:text-zinc-300">Calculating greenhouse index...</p>
                  <p className="text-xs font-semibold text-gray-400 mt-1">Comparing with Paris targets via CarbonPilot Core</p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-6 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-950 rounded-2xl text-center space-y-4" id="modal-error-indicator">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-950 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-red-600 font-bold">!</span>
                </div>
                <div>
                  <h4 className="text-sm font-sans font-bold text-red-800 dark:text-red-400">Calculations Interrupted</h4>
                  <p className="text-xs text-red-600 dark:text-red-300/80 mt-1">{error}</p>
                </div>
                <button 
                  onClick={fetchWeeklySummary}
                  className="px-4 py-2 bg-white dark:bg-zinc-900 border border-red-200 dark:border-red-900 text-xs font-bold text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors cursor-pointer"
                >
                  Retry Calculations
                </button>
              </div>
            )}

            {!loading && !error && data && (
              <div className="space-y-6" id="summary-data-panel">
                
                {/* AI Performance Evaluation Box */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-5 sm:p-6 bg-gradient-to-br from-emerald-50 to-emerald-500/[0.04] dark:from-emerald-950/20 dark:to-teal-950/10 border border-emerald-100 dark:border-emerald-900/60 rounded-2xl relative text-left"
                >
                  <div className="absolute top-4 right-5 text-3xl font-serif text-emerald-200 dark:text-emerald-900/50 leading-none select-none">“</div>
                  <h4 className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-450 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-500" />
                    AI Sustainability Coach Message
                  </h4>
                  <p className="text-xs sm:text-sm text-stone-700 dark:text-zinc-300 font-semibold leading-relaxed">
                    {data.aiAnalysis}
                  </p>
                </motion.div>

                {/* Score indicators grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Emission versus budget Card */}
                  <div className="p-4 bg-gray-50/50 dark:bg-zinc-900/40 border border-gray-150 dark:border-zinc-800 rounded-2xl flex flex-col justify-between text-left">
                    <div>
                      <p className="text-[10px] font-mono leading-none text-gray-400 dark:text-zinc-500 uppercase font-black">Logged Output</p>
                      <p className="text-xl font-sans font-black mt-2 text-stone-800 dark:text-white">{data.weeklyEmissions} <span className="text-xs font-serif font-normal text-gray-400">kg CO2</span></p>
                    </div>
                    <div className="pt-3 border-t border-gray-100 dark:border-zinc-800/80 mt-3 text-[10px] text-gray-500 dark:text-zinc-400 font-semibold leading-tight">
                      Weekly budget target: <strong className="font-mono text-zinc-700 dark:text-zinc-300">{data.weeklyTarget} kg</strong>
                    </div>
                  </div>

                  {/* Carbon Reduction Savings Card */}
                  <div className="p-4 bg-gray-50/50 dark:bg-zinc-900/40 border border-gray-150 dark:border-zinc-800 rounded-2xl flex flex-col justify-between text-left">
                    <div>
                      <p className="text-[10px] font-mono leading-none text-gray-400 dark:text-zinc-500 uppercase font-black">Carbon Mitigated</p>
                      <p className="text-xl font-sans font-black mt-2 text-emerald-650 dark:text-emerald-400">-{data.savedCo2} <span className="text-xs font-serif font-normal text-emerald-400">kg CO2</span></p>
                    </div>
                    <div className="pt-3 border-t border-gray-100 dark:border-zinc-800/80 mt-3 text-[10px] text-gray-500 dark:text-zinc-400 font-semibold leading-tight flex items-center gap-1">
                      <TrendingDown className="w-3.5 h-3.5 text-emerald-500" />
                      Saved off average unmanaged lifestyle
                    </div>
                  </div>

                  {/* Budget Spent Meter Card */}
                  <div className="p-4 bg-gray-50/50 dark:bg-zinc-900/40 border border-gray-150 dark:border-zinc-800 rounded-2xl flex flex-col justify-between text-left">
                    <div>
                      <p className="text-[10px] font-mono leading-none text-gray-400 dark:text-zinc-500 uppercase font-black">Budget Utilization</p>
                      <p className={`text-xl font-sans font-black mt-2 ${data.status === 'over_budget' ? 'text-red-500' : 'text-indigo-650 dark:text-indigo-400'}`}>
                        {data.percentOfTargetUsed}%
                      </p>
                    </div>
                    <div className="pt-3 border-t border-gray-100 dark:border-zinc-800/80 mt-3 flex items-center gap-2">
                      <div className="w-full bg-gray-200 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${data.status === 'over_budget' ? 'bg-red-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${Math.min(100, data.percentOfTargetUsed)}%` }} 
                        />
                      </div>
                    </div>
                  </div>

                </div>

                {/* Categories progress bar details */}
                <div className="space-y-3.5 p-5 bg-gray-55 dark:bg-zinc-900/20 border border-gray-150 dark:border-zinc-800/60 rounded-2xl text-left">
                  <h4 className="text-xs font-sans font-black text-stone-800 dark:text-white uppercase tracking-wider">
                    Weekly Sector Footprint
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-4 pt-1.5">
                    {/* Transportation */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-gray-500 dark:text-zinc-450">
                        <span className="flex items-center gap-1"><Car className="w-3 h-3 text-blue-500" /> Transit</span>
                        <span className="font-mono">{data.categoryBreakdown.transportation} kg</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full" style={{ width: `${Math.min(100, (data.categoryBreakdown.transportation / (data.weeklyTarget || 1)) * 100)}%` }} />
                      </div>
                    </div>

                    {/* Food */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-gray-500 dark:text-zinc-450">
                        <span className="flex items-center gap-1"><Apple className="w-3 h-3 text-emerald-500" /> Diet & Food</span>
                        <span className="font-mono">{data.categoryBreakdown.food} kg</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full" style={{ width: `${Math.min(100, (data.categoryBreakdown.food / (data.weeklyTarget || 1)) * 100)}%` }} />
                      </div>
                    </div>

                    {/* Energy */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-gray-500 dark:text-zinc-450">
                        <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-amber-500" /> Household energy</span>
                        <span className="font-mono">{data.categoryBreakdown.energy} kg</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full" style={{ width: `${Math.min(100, (data.categoryBreakdown.energy / (data.weeklyTarget || 1)) * 100)}%` }} />
                      </div>
                    </div>

                    {/* Shopping */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold text-gray-500 dark:text-zinc-450">
                        <span className="flex items-center gap-1"><ShoppingBag className="w-3 h-3 text-purple-500" /> Spendings & Shop</span>
                        <span className="font-mono">{data.categoryBreakdown.shopping} kg</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div className="bg-purple-500 h-full" style={{ width: `${Math.min(100, (data.categoryBreakdown.shopping / (data.weeklyTarget || 1)) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Sustainability Tips Section */}
                <div className="space-y-4" id="ai-recommendation-tips-section">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-sans font-black text-stone-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-500 fill-emerald-500" />
                      AI Green Tips For The Week Ahead
                    </h3>
                    <span className="text-[10px] font-mono text-gray-400">Click to commit & gain rewards!</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {data.tips.map((tip, idx) => {
                      const isCommitted = !!committedTips[tip.id];
                      return (
                        <div 
                          key={tip.id || idx} 
                          className="flex flex-col justify-between p-4 bg-white dark:bg-[#0e111f] border border-gray-150 dark:border-zinc-800 hover:border-emerald-500/50 rounded-2xl shadow-sm text-left relative transition-all group overflow-hidden"
                        >
                          <div className="space-y-2">
                            {/* Header Category and Impact indicator */}
                            <div className="flex items-center justify-between">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold ${getCategoryColor(tip.category)}`}>
                                {getCategoryIcon(tip.category)}
                                <span className="capitalize">{tip.category}</span>
                              </span>
                              <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-450 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded-lg border border-emerald-100 dark:border-emerald-900/50">
                                {tip.impact}
                              </span>
                            </div>

                            {/* Title & Action description */}
                            <h5 className="font-sans font-bold text-xs text-stone-900 dark:text-white mt-2 group-hover:text-emerald-600 transition-colors">
                              {tip.title}
                            </h5>
                            <p className="text-[11px] text-gray-500 dark:text-zinc-450 leading-relaxed font-semibold">
                              {tip.action}
                            </p>
                          </div>

                          {/* Trigger Commit button */}
                          <div className="pt-4 mt-3 border-t border-gray-50 dark:border-zinc-850">
                            <button
                              disabled={isCommitted}
                              onClick={() => handleCommitTip(tip.id || `tip-${idx}`, tip.title)}
                              className={`w-full py-2 rounded-xl text-[10px] font-black text-center transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                isCommitted
                                  ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border border-emerald-150 dark:border-emerald-900 cursor-not-allowed'
                                  : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm hover:shadow'
                              }`}
                            >
                              {isCommitted ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  Active Commitment
                                </>
                              ) : (
                                <>
                                  <Award className="w-3 h-3" />
                                  Commit (+40 Eco-Pts)
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* Footer controls */}
          <div className="p-6 bg-gray-50 dark:bg-zinc-900/40 border-t border-gray-100 dark:border-zinc-800 flex items-center justify-between gap-4">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest hidden sm:inline font-bold">
              Powered by Aero Coach
            </span>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-stone-900 hover:bg-stone-800 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white font-sans font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
              id="btn-close-weekly-perf-modal"
            >
              Close Performance Report
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
