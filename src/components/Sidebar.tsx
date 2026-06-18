import { useState } from 'react';
import { 
  Gauge, 
  Calculator, 
  Cpu, 
  MessageSquare, 
  Award, 
  Settings, 
  Leaf, 
  Trees, 
  LogOut,
  Flame,
  Globe2,
  Lock,
  Users,
  Sun,
  Moon,
  Monitor,
  Brain,
  ShoppingBag,
  Cloud,
  CloudOff,
  X,
  ShieldCheck,
  Palette
} from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';
import { auth } from '../lib/firebase';
import AvatarSelectorModal from './AvatarSelectorModal';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile;
  logout: () => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  isOpen?: boolean;
  onClose?: () => void;
  onToggleRole?: () => void;
  onUpdateAvatar?: (avatarUrl: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab, user, logout, theme, setTheme, isOpen, onClose, onToggleRole, onUpdateAvatar }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'E-Dashboard', icon: Gauge },
    { id: 'calculator', label: 'CO2-Calculator', icon: Calculator },
    { id: 'copilot', label: 'EcoLife Copilot', icon: Brain },
    { id: 'purchase', label: 'Purchase Advisor', icon: ShoppingBag },
    { id: 'twin', label: 'Carbon Twin', icon: Cpu },
    { id: 'coach', label: 'AI Coach', icon: MessageSquare },
    { id: 'gamification', label: 'Missions & Rewards', icon: Award },
    { id: 'community', label: 'Eco-Community', icon: Users },
    { id: 'admin', label: 'Admin Metrics', icon: Lock },
  ];

  const [isAvatarSelectorOpen, setIsAvatarSelectorOpen] = useState(false);
  const currentLevelXpMax = 1000;
  const progressPercent = Math.min(100, (user.xp / currentLevelXpMax) * 100);

  return (
    <div 
      className={`w-80 h-screen bg-white dark:bg-zinc-950 border-r border-gray-100 dark:border-zinc-800 flex flex-col text-gray-900 dark:text-zinc-100 flex-shrink-0 fixed lg:static inset-y-0 left-0 z-50 transform lg:transform-none transition-transform duration-300 ease-out overflow-hidden ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`} 
      id="app-sidebar"
    >
      {/* Mobile Drawer Close Button */}
      <button 
        onClick={onClose}
        className="lg:hidden absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 dark:text-zinc-500 dark:hover:text-zinc-300 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-900 transition-all cursor-pointer z-20"
        title="Close Menu"
        id="btn-sidebar-close"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Abstract Background Element */}
      <div className="absolute -top-32 -left-32 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Logotype */}
      <div className="p-6 border-b border-gray-100 dark:border-zinc-800 flex items-center gap-3">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
          <Leaf className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="font-sans font-bold tracking-tight text-lg text-gray-900 dark:text-white">
            CarbonPilot <span className="text-emerald-500">AI</span>
          </h1>
          <p className="font-mono text-[9px] text-emerald-600 dark:text-emerald-400 tracking-widest font-bold uppercase leading-none mt-0.5">
            Small Actions. Big Impact.
          </p>
        </div>
      </div>

      {/* User Progress Stats Header */}
      <div className="p-5 border-b border-gray-100 dark:border-zinc-800 bg-[#f9fafb] dark:bg-zinc-900/40">
        <div className="flex items-center gap-3 mb-4">
          <div 
            onClick={() => setIsAvatarSelectorOpen(true)}
            className="group relative w-12 h-12 rounded-full border border-gray-200 dark:border-zinc-850 overflow-hidden bg-gray-100 dark:bg-zinc-900 flex items-center justify-center p-0.5 cursor-pointer hover:border-indigo-500 hover:shadow-md transition-all shrink-0 animate-fade-in"
            title="Scribble a custom vector cartoon avatar"
            id="sidebar-clickable-avatar"
          >
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-full h-full rounded-full object-contain transition-opacity group-hover:opacity-40"
              referrerPolicy="no-referrer"
            />
            {/* Hover overlay with customization paint-brush / palette action */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10">
              <Palette className="w-4 h-4 text-indigo-600 dark:text-indigo-455 stroke-[2.5px]" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-sans font-bold text-sm truncate text-gray-900 dark:text-white">
              {user.name}
            </h3>
            <p className="text-xs text-gray-500 dark:text-zinc-400 truncate mt-0.5 font-sans">
              {user.email}
            </p>
            {auth.currentUser ? (
              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 text-[9px] font-mono leading-none bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full font-black uppercase">
                <Cloud className="w-2.5 h-2.5" />
                Cloud Synced
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 text-[9px] font-mono leading-none bg-amber-500/10 text-amber-600 dark:text-amber-450 rounded-full font-black uppercase">
                <CloudOff className="w-2.5 h-2.5" />
                Offline Guest
              </span>
            )}
          </div>
        </div>

        {/* Level and XP Meter */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-emerald-600 dark:text-emerald-450 font-bold uppercase tracking-wider">LVL {user.level} PILOT</span>
            <span className="text-gray-400 dark:text-zinc-500 font-semibold">{user.xp} / {currentLevelXpMax} XP</span>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-emerald-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Streaks & Points */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="bg-white dark:bg-zinc-900/60 p-2.5 rounded-xl border border-gray-100 dark:border-zinc-800 flex items-center gap-2 justify-center shadow-sm">
            <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
            <div className="text-left">
              <p className="text-[9px] font-mono leading-none text-gray-400 dark:text-zinc-500 uppercase font-bold">Streak</p>
              <p className="text-xs font-mono font-bold text-gray-800 dark:text-zinc-200">{user.streak} Days</p>
            </div>
          </div>
          <div className="bg-white dark:bg-zinc-900/60 p-2.5 rounded-xl border border-gray-100 dark:border-zinc-800 flex items-center gap-2 justify-center shadow-sm">
            <Trees className="w-4 h-4 text-emerald-500" />
            <div className="text-left">
              <p className="text-[9px] font-mono leading-none text-gray-400 dark:text-zinc-500 uppercase font-bold">ECO-PTs</p>
              <p className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">{user.points}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Menu Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5" id="sidebar-nav">
        {menuItems.map((item) => {
          let IconComponent = item.icon;
          if (item.id === 'admin') {
            IconComponent = (user.role || 'user') === 'admin' ? ShieldCheck : Lock;
          }
          const isActive = activeTab === item.id;
          return (
            <button
              id={`tab-btn-${item.id}`}
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                onClose?.();
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left border text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-100/60 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                  : 'border-transparent text-gray-500 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900/60 hover:text-gray-900 dark:hover:text-zinc-200'
              }`}
            >
              <IconComponent className={`w-5 h-5 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'}`} />
              <span className="flex-1 truncate">{item.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="active-indicator"
                  className="w-1.5 h-1.5 bg-emerald-500 rounded-full"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Theme Override Switcher Segment & Footer / Logout */}
      <div className="p-4 border-t border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/20 flex flex-col gap-3">
        {/* Dynamic Theme Control UI */}
        <div className="flex items-center justify-between gap-1 p-1 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-sm" id="theme-selector-panel">
          <button
            id="theme-btn-light"
            onClick={() => setTheme('light')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-500'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
            }`}
            title="Light Mode"
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Light</span>
          </button>
          <button
            id="theme-btn-dark"
            onClick={() => setTheme('dark')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-indigo-500/10 text-indigo-500 dark:text-indigo-400'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
            }`}
            title="Dark Mode"
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Dark</span>
          </button>
          <button
            id="theme-btn-system"
            onClick={() => setTheme('system')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              theme === 'system'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
            }`}
            title="Use System Preference"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Sys</span>
          </button>
        </div>

        {/* Role Access Control Switcher for RBAC simulation */}
        {onToggleRole && (
          <div className="flex items-center justify-between p-2.5 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl shadow-sm" id="role-selector-panel">
            <div className="text-left">
              <p className="text-[9px] font-mono leading-none text-gray-400 dark:text-zinc-550 uppercase font-black">System Role (RBAC)</p>
              <p className="text-[11px] font-sans font-black text-gray-800 dark:text-zinc-250 mt-1 flex items-center gap-1">
                <span className={`inline-block w-2 h-2 rounded-full ${(user.role || 'user') === 'admin' ? 'bg-indigo-500 animate-pulse' : 'bg-amber-500'}`} />
                {(user.role || 'user') === 'admin' ? 'Administrator' : 'Standard User'}
              </p>
            </div>
            <button
              id="btn-switch-role"
              onClick={onToggleRole}
              className="px-2.5 py-1.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg text-[10px] font-mono text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-350 cursor-pointer font-bold transition-all shadow-sm"
            >
              Simulate {(user.role || 'user') === 'admin' ? 'User' : 'Admin'}
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 text-[11px] text-gray-400 dark:text-zinc-500 font-mono px-2 py-1 justify-between">
          <span className="flex items-center gap-1 font-bold">
            <Globe2 className="w-3.5 h-3.5" />
            V1.0.0 Stable
          </span>
          <span className="font-bold">HACKATHON MVP</span>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/20 bg-white dark:bg-zinc-900 border border-red-100 dark:border-red-950/40 hover:border-red-200 dark:hover:border-red-900 rounded-xl transition-all shadow-sm cursor-pointer"
          id="btn-logout"
        >
          <LogOut className="w-4 h-4" />
          Disconnect Identity
        </button>
      </div>

      {onUpdateAvatar && (
        <AvatarSelectorModal
          isOpen={isAvatarSelectorOpen}
          onClose={() => setIsAvatarSelectorOpen(false)}
          currentAvatar={user.avatar}
          onSelectAvatar={onUpdateAvatar}
        />
      )}
    </div>
  );
}
