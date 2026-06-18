import React, { useState, useEffect } from 'react';
import { X, Check, Dice5, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AvatarSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatar: string;
  onSelectAvatar: (avatarUrl: string) => void;
}

const STYLES = [
  { id: 'adventurer', name: 'Adventurer' },
  { id: 'lorelei', name: 'Lorelei' },
  { id: 'avataaars', name: 'Avataaars' },
  { id: 'open-peeps', name: 'Open Peeps' },
  { id: 'fun-emoji', name: 'Fun Emoji' },
  { id: 'bottts', name: 'Smart Bots' }
];

// Presets seeds to display instantly for user convenience
const PRESETS = [
  { style: 'adventurer', seed: 'Leo' },
  { style: 'adventurer', seed: 'Sasha' },
  { style: 'lorelei', seed: 'Milo' },
  { style: 'lorelei', seed: 'Lily' },
  { style: 'avataaars', seed: 'Jack' },
  { style: 'avataaars', seed: 'Chloe' },
  { style: 'open-peeps', seed: 'Oliver' },
  { style: 'open-peeps', seed: 'Sophia' },
  { style: 'fun-emoji', seed: 'Grinning' },
  { style: 'bottts', seed: 'Robo' }
];

export default function AvatarSelectorModal({ isOpen, onClose, currentAvatar, onSelectAvatar }: AvatarSelectorModalProps) {
  const [selectedStyle, setSelectedStyle] = useState('adventurer');
  const [customSeed, setCustomSeed] = useState('');
  const [activePreviewUrl, setActivePreviewUrl] = useState(currentAvatar);

  useEffect(() => {
    if (isOpen) {
      // Find a matching preset or use current, defaults to an adventurer dynamic URL
      setActivePreviewUrl(currentAvatar);
    }
  }, [isOpen, currentAvatar]);

  const generateUrl = (style: string, seed: string) => {
    const encodedSeed = encodeURIComponent(seed.trim() || 'default');
    return `https://api.dicebear.com/7.x/${style}/svg?seed=${encodedSeed}`;
  };

  const handleStyleChange = (styleId: string) => {
    setSelectedStyle(styleId);
    const newSeed = customSeed || Math.random().toString(36).substring(7);
    if (!customSeed) {
      setCustomSeed(newSeed);
    }
    setActivePreviewUrl(generateUrl(styleId, newSeed));
  };

  const handleSeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCustomSeed(val);
    setActivePreviewUrl(generateUrl(selectedStyle, val));
  };

  const rollRandom = () => {
    const rand = Math.random().toString(36).substring(2, 9);
    setCustomSeed(rand);
    setActivePreviewUrl(generateUrl(selectedStyle, rand));
  };

  const selectPreset = (style: string, seed: string) => {
    setSelectedStyle(style);
    setCustomSeed(seed);
    setActivePreviewUrl(generateUrl(style, seed));
  };

  const handleSave = () => {
    onSelectAvatar(activePreviewUrl);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" id="avatar-modal-overlay">
          {/* Backdrop screen */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-850 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden z-10 p-6 sm:p-8 space-y-6"
            id="avatar-modal"
          >
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <h3 className="text-xl font-sans font-black tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
                  Customize Cartoonist Avatar
                </h3>
                <p className="text-xs text-gray-550 dark:text-zinc-450 font-sans font-medium">
                  Construct your customized vector digital-twin powered by highly curated DiceBear vector schemas.
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-1 px-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                id="btn-close-avatar-modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main custom grid panels */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              {/* Left Live Preview */}
              <div className="sm:col-span-4 flex flex-col items-center justify-center space-y-3 bg-gray-50 dark:bg-zinc-900/60 p-4 border border-gray-150 dark:border-zinc-800/80 rounded-2xl">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-indigo-500/30 overflow-hidden bg-white/70 dark:bg-zinc-950 p-1.5 shadow-inner">
                  <img
                    src={activePreviewUrl}
                    alt="Cartoonist Avatar Preview"
                    className="w-full h-full object-contain rounded-full"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      // Fallback if network or parameters have issues
                      (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/adventurer/svg?seed=fallback`;
                    }}
                  />
                </div>
                <button
                  onClick={rollRandom}
                  className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 bg-white dark:bg-zinc-950 hover:bg-gray-100 dark:hover:bg-zinc-900 text-gray-700 dark:text-zinc-300 border border-gray-200 dark:border-zinc-800 rounded-xl text-[11px] font-bold font-mono transition-all shadow-sm cursor-pointer"
                  id="btn-randomize-avatar"
                >
                  <Dice5 className="w-4 h-4 text-indigo-500" />
                  Roll Seed
                </button>
              </div>

              {/* Right Controller Fields */}
              <div className="sm:col-span-8 space-y-4">
                {/* Avatar Categories Style Selection */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono font-black tracking-wider text-gray-400 dark:text-zinc-500">Avatar Schema Tone</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {STYLES.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => handleStyleChange(st.id)}
                        className={`py-1.5 px-2 text-[11px] font-sans font-bold border rounded-xl text-center capitalize transition-all cursor-pointer ${
                          selectedStyle === st.id
                            ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                            : 'border-gray-200 dark:border-zinc-850 text-gray-600 dark:text-zinc-400 bg-white dark:bg-zinc-950 hover:bg-gray-50 dark:hover:bg-zinc-900/40'
                        }`}
                      >
                        {st.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Seed Customizer Input field */}
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono font-black tracking-wider text-gray-400 dark:text-zinc-500">Unique Identity Seed</label>
                  <input
                    type="text"
                    value={customSeed}
                    onChange={handleSeedChange}
                    placeholder="Enter names, phrases, words..."
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-zinc-900 border border-gray-205 dark:border-zinc-800 rounded-xl font-sans text-xs font-semibold text-gray-800 dark:text-white focus:outline-none focus:border-indigo-500 placeholder-gray-400 transition-all shadow-inner"
                    id="input-avatar-seed"
                  />
                </div>
              </div>
            </div>

            {/* Popular Curated Preset seeds for instant toggle */}
            <div className="space-y-2">
              <h4 className="text-[10px] uppercase font-mono font-black tracking-wider text-gray-400 dark:text-zinc-500">Or Select Curated Classic Cartoonists:</h4>
              <div className="grid grid-cols-5 gap-2" id="avatar-presets-grid">
                {PRESETS.map((p, index) => {
                  const url = generateUrl(p.style, p.seed);
                  const isCurActive = activePreviewUrl === url;
                  return (
                    <button
                      key={index}
                      onClick={() => selectPreset(p.style, p.seed)}
                      className={`relative w-full aspect-square border rounded-2xl p-1 bg-gray-50/50 dark:bg-zinc-900/30 hover:border-indigo-500 overflow-hidden flex items-center justify-center transition-all cursor-pointer ${
                        isCurActive ? 'border-2 border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/10 scale-105' : 'border-gray-150 dark:border-zinc-850'
                      }`}
                      title={`${p.style} preset`}
                    >
                      <img
                        src={url}
                        alt="preset"
                        className="w-full h-full object-contain rounded-xl"
                        referrerPolicy="no-referrer"
                      />
                      {isCurActive && (
                        <span className="absolute bottom-1 right-1 bg-indigo-500 text-white rounded-full p-0.5 shadow">
                          <Check className="w-2.5 h-2.5 stroke-[4px]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-zinc-900">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 px-4 bg-gray-50 dark:bg-zinc-900 hover:bg-gray-100 dark:hover:bg-zinc-850 text-gray-700 dark:text-zinc-300 border border-gray-200 dark:border-zinc-800 rounded-xl font-bold font-mono text-[11px] uppercase transition-all cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-2 py-2.5 px-4 bg-indigo-500 hover:bg-indigo-650 text-white font-bold font-mono text-[11px] uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-500/20 transition-all cursor-pointer text-center flex items-center justify-center gap-1.5"
                id="btn-apply-cartoonist-avatar"
              >
                Apply Cartoonist Avatar
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
