import { useState } from 'react';
import { 
  Award, 
  Trees, 
  CheckCircle2, 
  Lock, 
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Mission, UserProfile, Badge } from '../types';

interface GamificationProps {
  user: UserProfile;
  missions: Mission[];
  badges: Badge[];
  onCompleteMission: (missionId: string) => void;
  onGrantReward: (xp: number, points: number, message: string) => void;
}

export default function Gamification({ user, missions, badges, onCompleteMission, onGrantReward }: GamificationProps) {
  const [activeTab, setActiveTab] = useState<'missions' | 'badges'>('missions');

  const handleClaimMissionReward = (mission: Mission) => {
    if (mission.completed) return;
    onCompleteMission(mission.id);
    onGrantReward(
      mission.xpReward, 
      mission.pointsReward, 
      `Mission Accomplished: "${mission.title}"! Earned +${mission.xpReward} XP and +${mission.pointsReward} Eco-Points!`
    );
  };

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8" id="gamification-view">
      
      {/* Page Header */}
      <div className="border-b border-gray-150 dark:border-zinc-800 pb-5 text-left">
        <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white mb-2" id="rewards-header">
          Gamification & Climate Missions
        </h2>
        <p className="text-sm text-gray-500 dark:text-zinc-400 font-medium font-semibold">
          Undertake weekly reduction challenges to accumulate Eco-Points. Unlock climate badges and level up your climate intelligence identity.
        </p>
      </div>

      {/* Profile Achievement Status */}
      <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 p-6 rounded-3xl grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden shadow-sm text-left">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Level Banner */}
        <div className="flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-emerald-650 dark:text-emerald-450 uppercase tracking-widest font-black">Climate Identity Level</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-4xl font-sans font-black text-gray-900 dark:text-white">Level {user.level}</span>
              <span className="text-xs text-gray-500 dark:text-zinc-400 font-semibold">CarbonPilot Champion</span>
            </div>
          </div>
          <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-semibold mt-2">Accumulating XP expands your climate status rating.</p>
        </div>

        {/* Current Points Counter */}
        <div className="flex items-center gap-4 bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 p-4 rounded-2xl relative shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
            <Trees className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 uppercase font-black tracking-widest leading-none">Redeemable Eco-Points</p>
            <h4 className="text-2xl font-mono font-black text-gray-900 dark:text-white mt-1.5">{user.points} PTS</h4>
            <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-semibold mt-1">Use items or credit offsets on global projects</p>
          </div>
        </div>

        {/* Badge unlock score */}
        <div className="flex items-center gap-4 bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 p-4 rounded-2xl relative shadow-sm">
          <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-gray-400 dark:text-zinc-500 uppercase font-black tracking-widest leading-none">Climate Badges Earned</p>
            <h4 className="text-2xl font-mono font-black text-gray-950 dark:text-white mt-1.5">
              {badges.filter(b => b.unlockedAt).length} / {badges.length} Unlocked
            </h4>
            <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-semibold mt-1">Unlocked via ecological metrics</p>
          </div>
        </div>

      </div>

      {/* Tabs Switch */}
      <div className="flex border-b border-gray-150 dark:border-zinc-805">
        <button
          onClick={() => setActiveTab('missions')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'missions' 
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/20 dark:bg-emerald-950/10' 
              : 'border-transparent text-gray-400 dark:text-zinc-500 hover:text-gray-650 dark:hover:text-zinc-300'
          }`}
        >
          Weekly Reduction Challenges
        </button>
        <button
          onClick={() => setActiveTab('badges')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'badges' 
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50/20 dark:bg-emerald-950/10' 
              : 'border-transparent text-gray-400 dark:text-zinc-500 hover:text-gray-650 dark:hover:text-zinc-300'
          }`}
        >
          Unlocked Medal Gallery
        </button>
      </div>

      {/* View Panels */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
        >
          {activeTab === 'missions' ? (
            <div className="space-y-4" id="weekly-missions-list">
              {missions.map((mission) => {
                const percent = Math.min(100, (mission.currentAmount / mission.targetAmount) * 100);
                return (
                  <div 
                    key={mission.id}
                    className={`p-5 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all shadow-sm text-left ${
                      mission.completed
                        ? 'bg-gray-50/50 dark:bg-zinc-950/40 border-gray-100 dark:border-zinc-850 text-gray-450 dark:text-zinc-500'
                        : 'bg-white dark:bg-zinc-900 border-gray-150 dark:border-zinc-800 hover:border-gray-250 dark:hover:border-zinc-700 text-gray-900'
                    }`}
                  >
                    {/* Mission Core Details */}
                    <div className="flex-1 space-y-2 min-w-0 text-left">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9.5px] font-mono font-black px-2 py-0.5 rounded uppercase ${
                          mission.category === 'transportation' ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30' :
                          mission.category === 'food' ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30' :
                          mission.category === 'energy' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30' :
                          'bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-purple-900/30'
                        }`}>
                          {mission.category}
                        </span>
                        
                        {mission.completed && (
                          <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-450 flex items-center gap-1 font-black">
                            <CheckCircle2 className="w-3.5 h-3.5" /> COMPLETED
                          </span>
                        )}
                      </div>

                      <h4 className={`text-sm font-sans font-black leading-tight ${mission.completed ? 'text-gray-400 dark:text-zinc-500 line-through' : 'text-gray-800 dark:text-zinc-100'}`}>
                        {mission.title}
                      </h4>
                      <p className={`text-xs ${mission.completed ? 'text-gray-400 dark:text-zinc-550' : 'text-gray-500 dark:text-zinc-400 font-semibold'}`}>
                        {mission.description}
                      </p>

                      {/* Progress bar */}
                      <div className="space-y-1 max-w-sm pt-2 text-left">
                        <div className="flex justify-between text-[10px] font-mono text-gray-400 dark:text-zinc-500 font-bold">
                          <span>Progress: {mission.currentAmount} / {mission.targetAmount} {mission.unit}</span>
                          <span>{Math.round(percent)}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-150 dark:bg-zinc-950 rounded-full overflow-hidden border border-transparent dark:border-zinc-850">
                          <div 
                            className={`h-full rounded-full ${mission.completed ? 'bg-gray-400 dark:bg-zinc-600' : 'bg-emerald-500'}`} 
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Rewards & Claim Button */}
                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 w-full md:w-auto border-t md:border-t-0 border-gray-100 dark:border-zinc-800/80 pt-4 md:pt-0 text-left">
                      <div className="text-left md:text-right">
                        <p className="text-[9px] font-mono uppercase text-gray-400 dark:text-zinc-500 font-bold tracking-widest leading-none">Rewards</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-450">+{mission.xpReward} XP</span>
                          <span className="text-gray-300 dark:text-zinc-700">•</span>
                          <span className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-450">+{mission.pointsReward} PTS</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleClaimMissionReward(mission)}
                        disabled={mission.completed}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                          mission.completed
                            ? 'bg-gray-100 dark:bg-zinc-950 text-gray-400 dark:text-zinc-650 border border-gray-200 dark:border-zinc-850 cursor-not-allowed shadow-none'
                            : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/5'
                        }`}
                      >
                        {mission.completed ? 'Checked Off' : 'Check Off Mission'}
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6" id="climate-badges-arena">
              {badges.map((badge) => {
                const isUnlocked = !!badge.unlockedAt;
                return (
                  <div 
                    key={badge.id}
                    className={`p-5 rounded-3xl border flex flex-col items-center text-center transition-all relative overflow-hidden group shadow-sm ${
                      isUnlocked 
                        ? 'bg-white dark:bg-zinc-900 border-gray-150 dark:border-zinc-800 hover:border-gray-250 dark:hover:border-zinc-700 hover:shadow' 
                        : 'bg-gray-50/50 dark:bg-zinc-950/30 border-gray-100 dark:border-zinc-850 text-gray-400'
                    }`}
                  >
                    
                    {/* Locked Lock layout icon */}
                    {!isUnlocked && (
                      <div className="absolute top-3 right-3 text-gray-350 dark:text-zinc-600">
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                    )}

                    {/* Medal Graphic */}
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl mb-4 shadow-sm ${
                      isUnlocked 
                        ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-2 border-emerald-500/40' 
                        : 'bg-gray-100 dark:bg-zinc-950 text-gray-350 dark:text-zinc-700 border border-gray-200 dark:border-zinc-850'
                    }`}>
                      {badge.icon}
                    </div>

                    <h4 className={`text-xs font-sans font-black leading-tight ${isUnlocked ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-zinc-600'}`}>
                      {badge.title}
                    </h4>
                    
                    <p className="text-[10px] text-gray-450 dark:text-zinc-400 mt-2 leading-relaxed font-semibold">
                      {badge.description}
                    </p>

                    {isUnlocked && (
                      <span className="text-[9px] font-mono text-emerald-700 dark:text-emerald-400 mt-3 font-semibold uppercase bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 px-2 py-0.5 rounded">
                        Unlocked 🌲
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

    </div>
  );
}
