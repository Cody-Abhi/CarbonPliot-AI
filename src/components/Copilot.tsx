import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Leaf, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  Flame, 
  TrendingDown, 
  Brain, 
  Compass, 
  HelpCircle, 
  Award, 
  Clock, 
  RefreshCw 
} from 'lucide-react';
import { UserProfile, ActivityLog } from '../types';

interface CopilotProps {
  user: UserProfile;
  logs: ActivityLog[];
  onAddLog: (category: 'transportation' | 'food' | 'energy' | 'shopping', description: string, amount: number, co2: number) => void;
  onGrantReward: (xp: number, points: number, msg: string) => void;
}

interface CopilotAction {
  id: string;
  title: string;
  category: 'transportation' | 'food' | 'energy' | 'shopping';
  saving: number;
  details: string;
  status: 'pending' | 'accepted' | 'ignored' | 'completed';
}

const CATEGORY_COLORS = {
  transportation: { text: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900/40' },
  food: { text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100 dark:border-emerald-900/40' },
  energy: { text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900/40' },
  shopping: { text: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950/30 border-purple-100 dark:border-purple-900/40' }
};

export default function Copilot({ user, logs, onAddLog, onGrantReward }: CopilotProps) {
  const [loading, setLoading] = useState(false);
  const [scoreGoal, setScoreGoal] = useState<number>(92);
  const [insight, setInsight] = useState<string>('');
  const [actions, setActions] = useState<CopilotAction[]>([]);
  
  // Sustainability Memory Layer™ State
  const [memory, setMemory] = useState<{
    completedIds: string[];
    ignoredIds: string[];
    preferredCategory: string;
    totalCo2Saved: number;
  }>({
    completedIds: [],
    ignoredIds: [],
    preferredCategory: 'food',
    totalCo2Saved: 0
  });

  // Load memories & make initial call to pull plan
  useEffect(() => {
    const savedMemory = localStorage.getItem('carbonpilot_copilot_memory');
    let activeMemory = { completedIds: [], ignoredIds: [], preferredCategory: 'food', totalCo2Saved: 0 };
    
    if (savedMemory) {
      try {
        activeMemory = JSON.parse(savedMemory);
        setMemory(activeMemory);
      } catch (e) {
        console.error("Failed to parse Copilot Memory:", e);
      }
    }

    fetchDailyPlan(activeMemory);
  }, []);

  const fetchDailyPlan = async (activeMemory = memory) => {
    setLoading(true);
    try {
      const response = await fetch('/api/copilot/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile: user,
          logs: logs,
          memory: activeMemory
        })
      });

      if (response.ok) {
        const data = await response.json();
        setScoreGoal(data.scoreGoal || 92);
        setInsight(data.copilotInsight || '');
        
        // Match response actions and inject local status parameters
        const hydrated: CopilotAction[] = (data.recommendations || []).map((rec: any) => ({
          ...rec,
          status: 'pending' as const
        }));
        setActions(hydrated);
      }
    } catch (err) {
      console.error("Error drawing climate plan from API:", err);
    } finally {
      setLoading(false);
    }
  };

  const saveMemoryToStorage = (updatedMemory: typeof memory) => {
    setMemory(updatedMemory);
    localStorage.setItem('carbonpilot_copilot_memory', JSON.stringify(updatedMemory));
  };

  const handleAcceptAction = (actionId: string) => {
    setActions(prev => prev.map(act => act.id === actionId ? { ...act, status: 'accepted' } : act));
    onGrantReward(10, 2, "Daily Climate action plan accepted!");
  };

  const handleIgnoreAction = (actionId: string) => {
    setActions(prev => prev.map(act => act.id === actionId ? { ...act, status: 'ignored' } : act));
    
    // Train memory layer on skipped themes so we adapt future plans
    const updatedIgnored = [...memory.ignoredIds, actionId];
    const updatedMemory = { ...memory, ignoredIds: updatedIgnored };
    saveMemoryToStorage(updatedMemory);

    // Give passive feedback on adapted recommendations
    onGrantReward(0, 0, "Memory Trained: Avoid recommending similar actions.");
  };

  const handleCompleteAction = (action: CopilotAction) => {
    setActions(prev => prev.map(act => act.id === action.id ? { ...act, status: 'completed' } : act));
    
    // Log actual carbon reduction to main application dataset!
    onAddLog(
      action.category,
      `Copilot Boost: ${action.title}`,
      1,
      parseFloat(action.saving.toFixed(1))
    );

    // Rewards & Streak progress
    const xpBonus = 120;
    const pointsBonus = 40;
    onGrantReward(xpBonus, pointsBonus, `Completed action: ${action.title}! Carbon saved!`);

    // Complete saving in Sustainability Memory
    const updatedCompleted = [...memory.completedIds, action.id];
    
    // Analyze preferred categories to tweak memory layout
    const currentCategoryCounts = actions
      .filter(a => a.status === 'completed' || a.id === action.id)
      .reduce((acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
    
    let topCat = memory.preferredCategory;
    let max = 0;
    Object.entries(currentCategoryCounts).forEach(([cat, count]) => {
      const numCount = count as number;
      if (numCount > max) {
        max = numCount;
        topCat = cat;
      }
    });

    const updatedMemory = {
      ...memory,
      completedIds: updatedCompleted,
      preferredCategory: topCat,
      totalCo2Saved: memory.totalCo2Saved + action.saving
    };
    saveMemoryToStorage(updatedMemory);
  };

  const handleResetMemory = () => {
    const blank = { completedIds: [], ignoredIds: [], preferredCategory: 'food', totalCo2Saved: 0 };
    saveMemoryToStorage(blank);
    fetchDailyPlan(blank);
    onGrantReward(0, 0, "Brain nodes cleared. Sustainable memory initialized!");
  };

  const completedCount = actions.filter(a => a.status === 'completed').length;
  const acceptedCount = actions.filter(a => a.status === 'accepted' || a.status === 'completed').length;
  const totalPotentialSaving = actions.reduce((sum, current) => sum + current.saving, 0);
  const activeCo2Saved = actions.filter(a => a.status === 'completed').reduce((sum, curr) => sum + curr.saving, 0);

  // Dynamic user performance message
  let feedbackQuote = "Morning assessment complete. Begin logging items to see feedback!";
  if (completedCount === actions.length && actions.length > 0) {
    feedbackQuote = "Astonishing! A clean sweep of today's sustainability guidelines! Review evening status logs on the dashboard Grid.";
  } else if (completedCount > 0) {
    feedbackQuote = `Stellar progress today, ${user.name}! You've saved ${activeCo2Saved.toFixed(1)}kg of CO2. Complete rest to hit optimal score goal!`;
  } else if (acceptedCount > 0) {
    feedbackQuote = "Your climate commitments are queued. Carry out your active decisions and clock complete indicators when finished.";
  }

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8" id="copilot-module-container">
      
      {/* Banner Header Title Row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-150 dark:border-zinc-805 pb-5 gap-4">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono uppercase tracking-widest font-black text-emerald-600 dark:text-emerald-400">
              Personal Climate OS
            </span>
          </div>
          <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white mt-1 flex items-center gap-2">
            EcoLife Copilot™
          </h2>
          <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1 font-semibold">
            Formulate morning behavioral pathways. Analyze habits in real time. Optimize planetary loading automatically.
          </p>
        </div>

        <button 
          onClick={() => fetchDailyPlan()}
          disabled={loading}
          className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 text-emerald-500 ${loading ? 'animate-spin' : ''}`} />
          Recalculate AI Plan
        </button>
      </div>

      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin" />
          <p className="text-xs font-mono font-bold text-gray-400 dark:text-zinc-500">
            Consulting Paris Accord databases & Carbon factors...
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT 7-cols: Today's Planning Hub */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Real-time Dynamic AI Insights Prompt Banner */}
            <div className="p-6 bg-gradient-to-tr from-emerald-50/40 via-white to-teal-50/20 dark:from-emerald-950/10 dark:via-zinc-900 dark:to-teal-950/15 border border-gray-100 dark:border-zinc-805 rounded-3xl text-left shadow-sm relative overflow-hidden">
              <div className="absolute right-4 top-4 w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 border border-emerald-100/60 dark:border-emerald-900/30">
                <Sparkles className="w-4.5 h-4.5 animate-pulse" />
              </div>

              <div className="flex gap-4 items-start max-w-2xl">
                <div className="p-3 bg-emerald-500 rounded-2xl text-white shrink-0 shadow-md">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-mono">
                    Aero Copilot Insights
                  </h4>
                  <p className="text-sm font-semibold text-gray-800 dark:text-zinc-200 mt-1 leading-relaxed">
                    "{insight || "Your logs are looking balanced. Start checking scheduled guidelines to enhance your Eco Score Goal!"}"
                  </p>
                </div>
              </div>
            </div>

            {/* List of recommended items */}
            <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 rounded-3xl p-6 shadow-sm text-left">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-800 pb-3 mb-6">
                <div className="flex items-center gap-2">
                  <Clock className="w-4.5 h-4.5 text-emerald-500" />
                  <h3 className="text-base font-bold text-gray-900 dark:text-white">Today's Guideline Actions</h3>
                </div>
                <span className="text-xs font-mono font-bold text-gray-400 dark:text-zinc-500">
                  Potential Offset: -{totalPotentialSaving.toFixed(1)} kg CO2
                </span>
              </div>

              {actions.length > 0 ? (
                <div className="space-y-4">
                  {actions.map((act) => {
                    const theme = CATEGORY_COLORS[act.category] || CATEGORY_COLORS.food;
                    
                    return (
                      <motion.div
                        layout
                        id={`copilot-action-${act.id}`}
                        key={act.id}
                        className={`p-5 rounded-2xl border transition-all ${
                          act.status === 'completed'
                            ? 'bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-200 dark:border-emerald-900/40 opacity-70'
                            : act.status === 'ignored'
                            ? 'bg-gray-50 border-gray-200 opacity-40 line-through dark:bg-zinc-950/20 dark:border-zinc-900'
                            : 'bg-gray-50/55 dark:bg-zinc-950/20 border-gray-100 dark:border-zinc-850 hover:border-gray-200 dark:hover:border-zinc-800'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          
                          <div className="flex gap-3 text-left">
                            <span className={`text-[10px] font-mono px-2 py-1 rounded-md uppercase font-black tracking-wider self-start shrink-0 ${theme.bg} ${theme.text}`}>
                              {act.category}
                            </span>
                            <div className="space-y-1">
                              <h4 className="text-sm font-bold text-gray-850 dark:text-zinc-200">{act.title}</h4>
                              <p className="text-xs text-gray-500 dark:text-zinc-400 leading-normal font-semibold">
                                {act.details}
                              </p>
                              <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-mono font-black mt-2">
                                <TrendingDown className="w-4 h-4 shrink-0" />
                                -{act.saving} kg CO2
                              </div>
                            </div>
                          </div>

                          {/* Control action buttons */}
                          <div className="flex items-center gap-2 self-end sm:self-center">
                            {act.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleAcceptAction(act.id)}
                                  className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-sm flex items-center gap-1 border-none"
                                >
                                  Accept Offer
                                </button>
                                <button
                                  onClick={() => handleIgnoreAction(act.id)}
                                  className="p-2 bg-gray-100 hover:bg-red-50 hover:text-red-500 rounded-xl transition-all cursor-pointer dark:bg-zinc-800 text-gray-400 border-none"
                                  title="Skip Guideline"
                                >
                                  <XCircle className="w-5 h-5" />
                                </button>
                              </>
                            )}

                            {act.status === 'accepted' && (
                              <button
                                onClick={() => handleCompleteAction(act)}
                                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer shadow-md flex items-center gap-1.5 border-none"
                              >
                                <CheckCircle2 className="w-4.5 h-4.5" />
                                Mark Complete (+XP)
                              </button>
                            )}

                            {act.status === 'completed' && (
                              <div className="flex items-center gap-1 bg-emerald-500/10 text-emerald-605 px-3 py-1.5 rounded-xl border border-emerald-250 dark:border-emerald-900/40 text-xs font-bold leading-none select-none">
                                <CheckCircle2 className="w-4 h-4" />
                                Fully Accomplished
                              </div>
                            )}

                            {act.status === 'ignored' && (
                              <span className="text-xs text-gray-400 dark:text-zinc-550 font-mono font-bold uppercase select-none">
                                Ignored
                              </span>
                            )}
                          </div>

                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center justify-center text-center">
                  <Compass className="w-10 h-10 text-gray-300 mb-2" />
                  <p className="text-sm font-semibold text-gray-500 dark:text-zinc-500">No active copilot action rows parsed. Recalculate AI Plan!</p>
                </div>
              )}
            </div>

          </div>

          {/* RIGHT 4-cols: Progress Status & Behavior Memory Vault */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Morning vs Evening Score Circle card */}
            <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 rounded-3xl p-6 shadow-sm flex flex-col items-center text-center">
              <span className="text-[10px] font-mono text-emerald-600 uppercase tracking-widest font-black self-start">Coaching Goal Index</span>
              
              <div className="w-40 h-40 rounded-full border-8 border-gray-50 dark:border-zinc-950 flex flex-col items-center justify-center relative mt-4">
                {/* Simulated dynamic score background */}
                <div className="absolute inset-0 rounded-full border-8 border-emerald-500 border-t-transparent animate-pulse pointer-events-none" />
                <span className="text-4xl font-mono font-black text-gray-905 dark:text-white">
                  {scoreGoal}
                </span>
                <span className="text-[9px] uppercase font-mono text-gray-400 font-bold mt-1">Sustainability score goal</span>
              </div>

              {/* Progress feedback detail text */}
              <div className="w-full border-t border-gray-100 dark:border-zinc-800 pt-4 mt-6 text-left">
                <span className="text-[9px] font-mono uppercase tracking-widest text-gray-400 dark:text-zinc-500 font-black">Performance Audit</span>
                <p className="text-xs font-bold text-gray-800 dark:text-zinc-200 mt-1 leading-normal">
                  {feedbackQuote}
                </p>

                {/* Progress bars */}
                <div className="space-y-2 mt-4">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-gray-400 font-bold uppercase">Tasks Resolved</span>
                    <span className="text-emerald-500 font-bold">{completedCount} / {actions.length} Done</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-zinc-950 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300" 
                      style={{ width: `${actions.length > 0 ? (completedCount / actions.length) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sustainability Memory Vault */}
            <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-805 rounded-3xl p-6 shadow-sm text-left">
              <div className="flex items-center gap-2 border-b border-gray-100 dark:border-zinc-800 pb-3 mb-4">
                <Brain className="w-4.5 h-4.5 text-purple-500" />
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">Sustainability Memory Vault™</h3>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-gray-500 dark:text-zinc-400 font-semibold leading-relaxed">
                  Decisions are retained locally. Subsequent plan routines automatically filter parameters matching historic entries.
                </p>

                <div className="space-y-3">
                  {/* Memory parameter 1: active affinity */}
                  <div className="p-3 bg-gray-50 dark:bg-zinc-950/20 border border-gray-100 dark:border-zinc-850 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-gray-400 dark:text-zinc-500 font-mono uppercase tracking-wider font-bold">Category Affinity</span>
                    <span className="text-emerald-600 dark:text-emerald-450 font-black uppercase font-mono tracking-wider">
                      {memory.preferredCategory} Focus
                    </span>
                  </div>

                  {/* Memory parameter 2: complete counter */}
                  <div className="p-3 bg-gray-50 dark:bg-zinc-950/20 border border-gray-100 dark:border-zinc-850 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-gray-400 dark:text-zinc-500 font-mono uppercase tracking-wider font-bold">Missions Catalogued</span>
                    <span className="text-gray-700 dark:text-zinc-200 font-mono font-black">
                      {memory.completedIds.length} Accepted
                    </span>
                  </div>

                  {/* Memory parameter 3: ignored patterns */}
                  <div className="p-3 bg-gray-50 dark:bg-zinc-950/20 border border-gray-100 dark:border-zinc-850 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-gray-400 dark:text-zinc-500 font-mono uppercase tracking-wider font-bold">Ignored Avoidance</span>
                    <span className="text-red-500 font-mono font-black">
                      {memory.ignoredIds.length} Patterns
                    </span>
                  </div>

                  {/* Cumulative saved via Copilot */}
                  <div className="p-3 bg-emerald-500/5 dark:bg-emerald-950/10 border border-emerald-500/10 rounded-xl flex items-center justify-between text-xs font-mono font-bold">
                    <span className="text-emerald-600 dark:text-emerald-450 uppercase tracking-wider">Cumulative Copilot Saver</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-black">
                      -{memory.totalCo2Saved.toFixed(1)} kg CO2
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 dark:border-zinc-800 flex items-center justify-between gap-4">
                  <button
                    onClick={handleResetMemory}
                    className="text-[10px] uppercase font-mono tracking-wider font-black text-gray-400 dark:text-zinc-550 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 px-2 py-1.5 rounded-lg transition-all cursor-pointer border-none"
                    title="Initialize fresh database memory state"
                  >
                    Wipe Copilot Memory
                  </button>
                  <Award className="w-5 h-5 text-amber-500 animate-bounce" />
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
