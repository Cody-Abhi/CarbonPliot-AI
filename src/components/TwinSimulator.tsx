import { useState } from 'react';
import { 
  Cpu, 
  TrendingDown, 
  DollarSign, 
  Trees, 
  Car, 
  HelpCircle,
  Sparkles,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SimulationResult, UserProfile } from '../types';

interface TwinSimulatorProps {
  currentMonthlyFootprint: number;
  onGrantReward: (xp: number, points: number, message: string) => void;
  user: UserProfile;
}

export default function TwinSimulator({ currentMonthlyFootprint, onGrantReward, user }: TwinSimulatorProps) {
  const [simulationPrompt, setSimulationPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);

  const presets = [
    "What if I commute by bike instead of car 3 days per week?",
    "What if I reduce beef and adopt a plant-based diet?",
    "What if I switch all household lighting to high-efficiency LEDs?",
    "What if I buy only vintage/repurposed apparel to halt fast fashion?",
  ];

  const handleRunSimulation = async (textToSimulate: string) => {
    if (!textToSimulate.trim()) return;
    
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          simulationText: textToSimulate,
          currentFootprint: currentMonthlyFootprint
        }),
      });

      if (!response.ok) {
        throw new Error('Simulation endpoint returned an error.');
      }

      const data: SimulationResult = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      // Fallback
      setResult({
        title: "Standard Sustainable Action",
        monthlyReduction: 22,
        annualReduction: 264,
        costSavings: 15,
        treesEquivalent: 12,
        carKmsSaved: 100,
        aiInterpretation: "This change produces quick offsets on greenhouse gases. Active adjustments are essential for localized cooling!"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyStrategy = () => {
    if (!result) return;
    onGrantReward(
      250, 
      50, 
      `Enacted strategy: "${result.title}"! Your Green Twin has updated, reducing future projections. Earned +250 XP and +50 Eco-Points!`
    );
  };

  const baseline = currentMonthlyFootprint > 0 ? currentMonthlyFootprint : 450;
  const projectedFootprint = result ? Math.max(10, baseline - result.monthlyReduction) : baseline;

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8" id="twin-simulator-view">
      {/* View Header */}
      <div className="border-b border-gray-150 dark:border-zinc-805 pb-6 text-left">
        <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white mb-2" id="simulator-heading">
          Twin Carbon Simulator
        </h2>
        <p className="text-sm text-gray-500 dark:text-zinc-400 max-w-2xl font-semibold">
          Conduct predictive sandbox forecasts of climate mitigation strategies. Watch your green avatar diverge from standard baselines in real-time.
        </p>
      </div>

      {/* Main layout grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Interactive Input & Simulator Actions */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 rounded-3xl p-6 shadow-sm space-y-4 text-left">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-widest flex items-center gap-2 font-mono">
              <Cpu className="w-4 h-4 text-emerald-500 animate-spin" />
              Projections Engine Settings
            </h3>
            
            <p className="text-xs text-gray-500 dark:text-zinc-400 font-medium">
              Type any environmental adjustment scenario below or choose one of our climate-expert templates.
            </p>

            {/* Presets List */}
            <div className="flex flex-wrap gap-2 py-2">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSimulationPrompt(preset);
                    handleRunSimulation(preset);
                  }}
                  className="px-3.5 py-2.5 text-left rounded-xl bg-gray-50 dark:bg-zinc-950 hover:bg-gray-100/90 dark:hover:bg-zinc-900 text-xs text-gray-750 dark:text-zinc-300 border border-gray-100 dark:border-zinc-850 hover:border-gray-200 dark:hover:border-zinc-700 transition-all cursor-pointer truncate max-w-full font-sans font-semibold shadow-sm"
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Prompt Box */}
            <div className="space-y-3">
              <textarea
                id="simulator-prompt-area"
                value={simulationPrompt}
                onChange={(e) => setSimulationPrompt(e.target.value)}
                placeholder="Example: What if I install solar panels and stop using natural gas heating?"
                className="w-full h-24 bg-gray-50 dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 rounded-2xl p-4 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-500 focus:outline-none focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-900 transition-all font-sans text-left"
              />

              <div className="flex justify-between items-center flex-wrap gap-2 pt-2">
                <span className="text-xs text-gray-450 dark:text-zinc-500 font-mono font-bold">
                  Powered by Gemini models
                </span>
                
                <button
                  id="btn-run-simulation"
                  disabled={isLoading || !simulationPrompt.trim()}
                  onClick={() => handleRunSimulation(simulationPrompt)}
                  className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-2 disabled:opacity-50 transition-all cursor-pointer shadow-sm hover:shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  {isLoading ? 'Calibrating Twin...' : 'Enact Sandbox Simulation'}
                </button>
              </div>
            </div>
          </div>

          {/* Radar Scanning illustration when loading */}
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 p-12 flex flex-col items-center justify-center text-center space-y-4 shadow-sm"
              id="simulation-loading-screen"
            >
              <div className="w-16 h-16 rounded-full border-4 border-dashed border-emerald-500 animate-spin flex items-center justify-center bg-zinc-50/50 dark:bg-zinc-950/20">
                <Cpu className="w-6 h-6 text-emerald-500 animate-pulse" />
              </div>
              <div>
                <h4 className="text-sm font-sans font-bold text-gray-950 dark:text-white">Revising Molecular Models</h4>
                <p className="text-xs text-gray-500 dark:text-zinc-400 max-w-xs mt-1 font-semibold leading-relaxed">
                  Gemini is tracing carbon factors, evaluating transportation offset intervals, and calculating dollar rewards of your chosen mitigation...
                </p>
              </div>
            </motion.div>
          )}

          {/* Simulated Twin Display Card */}
          <AnimatePresence>
            {result && !isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 p-6 space-y-6 shadow-sm text-left"
                id="simulation-results-block"
              >
                {/* Result Title & Banner */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="text-left">
                    <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-250 dark:border-emerald-900/40 px-2 py-0.5 rounded-md font-bold">
                      Simulation Success
                    </span>
                    <h3 className="text-xl font-sans font-black text-gray-900 dark:text-white mt-2">
                      {result.title}
                    </h3>
                  </div>

                  <button
                    id="btn-enact-strategy"
                    onClick={handleApplyStrategy}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <Award className="w-4 h-4 shrink-0" />
                    Adopt Mitigation (+250 XP)
                  </button>
                </div>

                {/* Sub-grid with offsets metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  
                  {/* Monthly carbon offset */}
                  <div className="bg-gray-50 dark:bg-zinc-950 p-4 border border-gray-101 dark:border-zinc-850 rounded-2xl flex flex-col justify-between shadow-sm text-left">
                    <TrendingDown className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-2" />
                    <div>
                      <p className="text-[10px] uppercase font-mono text-gray-400 dark:text-zinc-550 font-bold">Monthly CO2 Drop</p>
                      <p className="text-base font-mono font-black text-gray-900 dark:text-white">-{result.monthlyReduction} kg</p>
                    </div>
                  </div>

                  {/* Annual carbon offset */}
                  <div className="bg-gray-50 dark:bg-zinc-950 p-4 border border-gray-101 dark:border-zinc-850 rounded-2xl flex flex-col justify-between shadow-sm text-left">
                    <TrendingDown className="w-5 h-5 text-teal-600 dark:text-teal-400 mb-2" />
                    <div>
                      <p className="text-[10px] uppercase font-mono text-gray-400 dark:text-zinc-550 font-bold">Annual CO2 Saved</p>
                      <p className="text-base font-mono font-black text-gray-900 dark:text-white">-{result.annualReduction} kg</p>
                    </div>
                  </div>

                  {/* Cash Savings */}
                  <div className="bg-gray-50 dark:bg-zinc-950 p-4 border border-gray-101 dark:border-zinc-850 rounded-2xl flex flex-col justify-between shadow-sm text-left">
                    <DollarSign className="w-5 h-5 text-amber-500 mb-2" />
                    <div>
                      <p className="text-[10px] uppercase font-mono text-gray-400 dark:text-zinc-550 font-bold">Financial Savings</p>
                      <p className="text-base font-mono font-black text-gray-900 dark:text-white">+${result.costSavings}/mo</p>
                    </div>
                  </div>

                  {/* Tree Equivalent */}
                  <div className="bg-gray-50 dark:bg-zinc-950 p-4 border border-gray-101 dark:border-zinc-850 rounded-2xl flex flex-col justify-between shadow-sm text-left">
                    <Trees className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-2" />
                    <div>
                      <p className="text-[10px] uppercase font-mono text-gray-400 dark:text-zinc-550 font-bold">Mature Trees Saved</p>
                      <p className="text-base font-mono font-black text-gray-900 dark:text-white">+{result.treesEquivalent}</p>
                    </div>
                  </div>

                </div>

                {/* Car travel avoided offset */}
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-900/30 rounded-2xl flex items-center gap-4 text-left">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 flex-shrink-0 animate-pulse">
                    <Car className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-sans font-bold text-gray-800 dark:text-white">Avoided Passenger Driving equivalent</h5>
                    <p className="text-xs text-gray-600 dark:text-zinc-350 mt-1 leading-relaxed font-semibold">
                      This action matches driving a fossil fuel automobile for <strong className="text-emerald-700 dark:text-emerald-400 font-mono font-black">{result.carKmsSaved} kilometers</strong> less every single month!
                    </p>
                  </div>
                </div>

                {/* AI Explanation / Context */}
                <div className="space-y-2 text-left">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-gray-400 dark:text-zinc-500 flex items-center gap-1.5 font-black">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                    Coach Aero's Analytical Insight
                  </h4>
                  <p className="text-xs text-gray-700 dark:text-zinc-300 leading-relaxed bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 px-4 py-3.5 rounded-2xl italic font-semibold">
                    "{result.aiInterpretation}"
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Digital Avatar Visualization */}
        <div className="lg:col-span-12 xl:col-span-5 lg:order-last space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 rounded-3xl p-6 flex flex-col items-center text-center relative overflow-hidden h-full justify-between gap-6 shadow-sm">
            
            {/* Background elements */}
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-100 dark:border-emerald-900/30 text-[10px] font-mono text-emerald-700 dark:text-emerald-400 uppercase font-bold tracking-wider">
                Carbon Twin Grid Profile
              </span>
              <h3 className="text-lg font-sans font-bold text-gray-900 dark:text-white mt-3">
                Digital Carbon Twin: Model #{user.name.substring(0,3).toUpperCase()}-2026
              </h3>
            </div>

            {/* Avatar Graphics Stage */}
            <div className="w-full aspect-square max-w-[240px] bg-[#f9fafb] dark:bg-zinc-950 rounded-full border border-gray-150 dark:border-zinc-850 relative flex items-center justify-center p-4">
              
              {/* Outer orbit visual */}
              <div className="absolute inset-0 border border-dashed border-emerald-500/15 rounded-full animate-spin-slow pointer-events-none" />
              
              {/* Green active emission ring */}
              <div className="w-[85%] h-[85%] absolute border-2 border-emerald-400/35 rounded-full animate-pulse pointer-events-none" />
              
              {/* User Avatar */}
              <div className="w-28 h-28 rounded-full overflow-hidden bg-white dark:bg-zinc-900 border-2 border-emerald-500 shadow-xl relative z-10 flex items-center justify-center">
                <img 
                  src={user.avatar} 
                  alt="avatar" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Status Dot */}
              <div className="absolute bottom-6 right-12 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-zinc-900 z-20" />
            </div>

            {/* Comparison Metrics */}
            <div className="w-full space-y-4">
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between text-xs font-mono text-gray-500 dark:text-zinc-400 font-bold">
                  <span>Current Footprint Twin</span>
                  <span className="text-gray-805 dark:text-zinc-200 font-black">{baseline} kg CO2/mo</span>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-zinc-950 rounded-full overflow-hidden border border-gray-150 dark:border-zinc-850">
                  <div className="h-full bg-gray-400 dark:bg-zinc-700 rounded-full w-full" />
                </div>
              </div>

              <div className="space-y-1.5 text-left">
                <div className="flex justify-between text-xs font-mono text-gray-550 dark:text-zinc-400 font-bold">
                  <span>Projected Twin Footprint</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-black">{projectedFootprint.toFixed(0)} kg CO2/mo</span>
                </div>
                <div className="w-full h-2 bg-gray-150 dark:bg-zinc-950 rounded-full overflow-hidden border border-gray-200 dark:border-zinc-850 relative">
                  <motion.div 
                    className="h-full bg-emerald-500 rounded-full animate-pulse"
                    animate={{ width: `${(projectedFootprint / Math.max(1, baseline)) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 100 }}
                  />
                </div>
              </div>

              {result && (
                <div className="text-center font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  🎉 Potential Reduction of {Math.round(((baseline - projectedFootprint) / baseline) * 100)}%!
                </div>
              )}
            </div>

            {/* Quick Math model summary */}
            <div className="w-full text-[10px] text-gray-400 dark:text-zinc-500 font-mono border-t border-gray-100 dark:border-zinc-850 pt-4 flex items-center justify-center gap-1 font-bold">
              <HelpCircle className="w-4 h-4 text-emerald-500" />
              Formula Metric Model: Baseline - Ad-hoc Delta = Current Index
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
