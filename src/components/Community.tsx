import { Trophy, Users, Award, Flame, Search, Sparkles, MessageSquare, Heart } from 'lucide-react';
import { UserProfile, Badge } from '../types';
import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { useCommunityProfiles } from '../hooks/useFirebaseData';

interface CommunityProps {
  user: UserProfile;
  badges: Badge[];
}

interface CommunityMember {
  id: string;
  name: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
  points: number;
  streak: number;
  primaryBadge: string;
  isCurrentUser?: boolean;
}

const INITIAL_MEMBERS: CommunityMember[] = [
  {
    id: 'mem-1',
    name: 'Elena Vance',
    email: 'elena.v@eco.org',
    avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Elena',
    level: 7,
    xp: 850,
    points: 490,
    streak: 12,
    primaryBadge: 'Green Gastronomist 🥗'
  },
  {
    id: 'mem-2',
    name: 'Marcus Thorne',
    email: 'marcus.t@carbon.net',
    avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Marcus',
    level: 6,
    xp: 320,
    points: 380,
    streak: 8,
    primaryBadge: 'Grid Overlord ⚡'
  },
  {
    id: 'mem-3',
    name: 'Sofia Alvi',
    email: 'sofia.alvi@sustain.io',
    avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Sofia',
    level: 5,
    xp: 940,
    points: 310,
    streak: 15,
    primaryBadge: 'Carbon Deflector 🚲'
  },
  {
    id: 'mem-4',
    name: 'Hiroshi Sato',
    email: 'sato.h@green.jp',
    avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Hiroshi',
    level: 4,
    xp: 610,
    points: 220,
    streak: 5,
    primaryBadge: 'Flea Pioneer 👕'
  },
  {
    id: 'mem-5',
    name: 'Amara Okeke',
    email: 'amara.o@planet.co',
    avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Amara',
    level: 4,
    xp: 150,
    points: 180,
    streak: 3,
    primaryBadge: 'Carbon Deflector 🚲'
  },
  {
    id: 'mem-6',
    name: 'Julian Mercer',
    email: 'j.mercer@cleanpower.com',
    avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Julian',
    level: 3,
    xp: 450,
    points: 140,
    streak: 4,
    primaryBadge: 'Pioneer Class 🌲'
  }
];

const RECENT_ACTIVITIES = [
  {
    id: 'act-1',
    user: 'Sofia Alvi',
    avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Sofia',
    text: 'consecutively completed the weekly "Grid Sentinel" mission and unlocked 50 Eco-Points!',
    time: '4 mins ago',
    likes: 12,
    hasLiked: false
  },
  {
    id: 'act-2',
    user: 'Elena Vance',
    avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Elena',
    text: 'just logged a 45-day Vegetarian Diet profile, saving approximately 126 kg of greenhouse gases.',
    time: '1 hour ago',
    likes: 24,
    hasLiked: true
  },
  {
    id: 'act-3',
    user: 'Marcus Thorne',
    avatar: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Marcus',
    text: 'optimized daily household climate twins, improving the simulated green baseline index by 15.4%.',
    time: '3 hours ago',
    likes: 9,
    hasLiked: false
  }
];

export default function Community({ user, badges }: CommunityProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activities, setActivities] = useState(RECENT_ACTIVITIES);
  const { data: realProfilesData, loading, error } = useCommunityProfiles();
  const [realProfiles, setRealProfiles] = useState<CommunityMember[]>([]);

  // Dynamically determine the active user's primary badge title
  const activeUserUnlockedBadges = badges.filter(b => b.unlockedAt);
  const userPrimaryBadge = activeUserUnlockedBadges.length > 0 
    ? `${activeUserUnlockedBadges[activeUserUnlockedBadges.length - 1].title} ${activeUserUnlockedBadges[activeUserUnlockedBadges.length - 1].icon}`
    : 'Pioneer Class 🌲';

  useEffect(() => {
    if (realProfilesData && realProfilesData.length > 0) {
      const currentUid = auth.currentUser?.uid;
      const parsed: CommunityMember[] = realProfilesData
        .filter(d => d.id !== currentUid)
        .map(d => ({
          id: d.id,
          name: d.name || 'Anonymous Pilot',
          email: '',
          avatar: d.avatar || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(d.name || 'Anonymous Pilot')}`,
          level: d.level || 1,
          xp: d.xp || 100,
          points: d.points || 50,
          streak: d.streak || 1,
          primaryBadge: d.primaryBadge || 'Pioneer Class 🌲'
        }));
      setRealProfiles(parsed);
    }
  }, [realProfilesData]);

  // Construct dynamic list of community participants including the connected pilot
  const currentUserMember: CommunityMember = {
    id: auth.currentUser?.uid || 'mem-current',
    name: user.name || 'You',
    email: user.email,
    avatar: user.avatar,
    level: user.level,
    xp: user.xp,
    points: user.points,
    streak: user.streak,
    primaryBadge: userPrimaryBadge,
    isCurrentUser: true
  };

  // Merge loaded real profiles from firestore. If firestore yields empty/offline values, fall back to INITIAL_MEMBERS beautiful entries
  const allMembers = [
    currentUserMember,
    ...(realProfiles.length > 0 ? realProfiles : INITIAL_MEMBERS)
  ];

  // Sort members dynamically based on total accumulated rating (Level * 1000 + XP)
  const sortedMembers = [...allMembers].sort((a, b) => {
    const scoreA = a.level * 1000 + a.xp;
    const scoreB = b.level * 1000 + b.xp;
    return scoreB - scoreA;
  });

  const filteredMembers = sortedMembers.filter(member => 
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.primaryBadge.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLikeActivity = (activityId: string) => {
    setActivities(prev => prev.map(act => {
      if (act.id === activityId) {
        return {
          ...act,
          likes: act.hasLiked ? act.likes - 1 : act.likes + 1,
          hasLiked: !act.hasLiked
        };
      }
      return act;
    }));
  };

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8" id="community-view">
      
      {/* Page Header */}
      <div className="border-b border-gray-150 dark:border-zinc-800 pb-5 text-left">
        <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white mb-2 flex items-center gap-2">
          <Users className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
          Eco-Community Leaderboard
        </h2>
        <p className="text-sm text-gray-500 dark:text-zinc-400 font-medium">
          Engage with top-tier environmental pilots. Level up your profile, earn climate badges, and claim your place on the global carbon-saving honors list.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Hand: Leaderboard list (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Quick Stats Banner */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
            <div className="space-y-1 relative z-10">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-100 font-black flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Live Ranking status
              </span>
              <h3 className="text-xl font-sans font-black leading-none mt-1">
                Your Current Rank: #{sortedMembers.findIndex(m => m.isCurrentUser) + 1} of {sortedMembers.length}
              </h3>
              <p className="text-[11px] text-emerald-50/90 font-semibold leading-relaxed pt-2">
                Keep logging green actions & completing missions to ascend the global leaderboards!
              </p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md border border-white/10 px-4 py-3 rounded-2xl flex items-center gap-3 relative z-10">
              <Trophy className="w-8 h-8 text-amber-200" />
              <div>
                <p className="text-[9px] font-mono text-emerald-200 uppercase tracking-widest font-black leading-none">Your Persona Class</p>
                <p className="text-xs font-black truncate max-w-[150px] mt-1.5" title={userPrimaryBadge}>
                  {userPrimaryBadge}
                </p>
              </div>
            </div>
          </div>

          {/* Search Header control */}
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 p-4 rounded-2xl shadow-sm flex items-center gap-3 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-8" />
            <input
              type="text"
              placeholder="Search environmental pilots or key badges..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-250 dark:border-zinc-805 rounded-xl pl-11 pr-4 py-3.5 text-xs text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-500 focus:outline-none focus:border-emerald-500 focus:bg-white dark:focus:bg-zinc-950 transition-all font-sans"
            />
          </div>

          {/* Dynamic Sorted Leaderboard List */}
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 rounded-3xl p-6 shadow-sm space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-800/80 pb-3">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white font-mono uppercase tracking-wider">
                Ranked Members
              </h4>
              <span className="text-xs text-gray-400 dark:text-zinc-500 font-semibold">
                Updated in real-time
              </span>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-zinc-800/70">
              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-3">
                  <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
                  <p className="text-xs text-gray-500 font-mono">Syncing eco-leaderboard database...</p>
                </div>
              ) : error ? (
                <div className="py-8 text-center">
                  <p className="text-xs text-red-500 font-mono font-bold">Failed to load live ranking metrics.</p>
                  <p className="text-[10px] text-gray-400 mt-1">Error: {error}</p>
                </div>
              ) : filteredMembers.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-xs font-mono text-gray-550 dark:text-zinc-500">No active environmental pilots found.</p>
                </div>
              ) : (
                filteredMembers.map((member) => {
                  const rankIndex = sortedMembers.findIndex(m => m.id === member.id) + 1;
                  const isTopThree = rankIndex <= 3;
                  
                  return (
                  <div 
                    key={member.id} 
                    className={`py-4 flex items-center justify-between gap-4 transition-all ${
                      member.isCurrentUser 
                        ? 'bg-emerald-50/40 dark:bg-emerald-950/20 rounded-2xl px-4 my-1 border border-emerald-100/50 dark:border-emerald-900/30' 
                        : ''
                    }`}
                  >
                    {/* Rank Badge Indicator */}
                    <div className="w-8 flex items-center justify-center">
                      {rankIndex === 1 ? (
                        <span className="text-2xl" title="1st Place (Gold)">👑</span>
                      ) : rankIndex === 2 ? (
                        <span className="text-2xl" title="2nd Place (Silver)">🥈</span>
                      ) : rankIndex === 3 ? (
                        <span className="text-2xl" title="3rd Place (Bronze)">🥉</span>
                      ) : (
                        <span className="font-mono text-xs font-black text-gray-400 dark:text-zinc-500">
                          #{rankIndex}
                        </span>
                      )}
                    </div>

                    {/* Member Avatar */}
                    <div className="relative">
                      <img 
                        src={member.avatar} 
                        alt={member.name} 
                        className={`w-11 h-11 rounded-full object-cover border-2 ${
                          member.isCurrentUser 
                            ? 'border-emerald-500' 
                            : isTopThree 
                              ? 'border-amber-400' 
                              : 'border-transparent dark:border-zinc-800'
                        }`}
                        referrerPolicy="no-referrer"
                      />
                      {member.streak >= 7 && (
                        <div 
                          className="absolute -top-1 -right-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-full p-0.5 border border-white dark:border-zinc-900"
                          title={`${member.streak} days active streak!`}
                        >
                          <Flame className="w-3 h-3 fill-white" />
                        </div>
                      )}
                    </div>

                    {/* Member Info */}
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-sans font-black text-gray-900 dark:text-white truncate">
                          {member.name}
                        </h4>
                        {member.isCurrentUser && (
                          <span className="text-[9px] font-mono bg-emerald-500 text-white font-extrabold px-1.5 py-0.5 rounded uppercase">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-550 dark:text-zinc-400 truncate mt-0.5 flex items-center gap-1.5">
                        <span className="font-mono font-bold text-gray-400 dark:text-zinc-550">Primary:</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold truncate max-w-[150px]">
                          {member.primaryBadge}
                        </span>
                      </p>
                    </div>

                    {/* Right Level & XP Stats */}
                    <div className="text-right flex-shrink-0">
                      <div className="font-mono text-xs font-black text-gray-900 dark:text-white">
                        Level {member.level}
                      </div>
                      <div className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono font-bold mt-0.5">
                        {member.xp} XP
                      </div>
                    </div>

                  </div>
                );
              }))}
            </div>
          </div>

        </div>

        {/* Right Hand: Action Stream Feed (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 rounded-3xl p-6 shadow-sm space-y-4 text-left">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-widest flex items-center gap-2 font-mono border-b border-gray-100 dark:border-zinc-800/80 pb-3">
              <MessageSquare className="w-4 h-4 text-emerald-500" />
              Live Impact Stream
            </h3>

            <div className="space-y-4">
              {activities.map((act) => (
                <div key={act.id} className="text-left space-y-2 border-b border-gray-50 dark:border-zinc-850/60 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2.5">
                    <img 
                      src={act.avatar} 
                      alt={act.user} 
                      className="w-8 h-8 rounded-full object-cover border border-gray-200 dark:border-zinc-800"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h4 className="text-xs font-sans font-black text-gray-900 dark:text-white leading-tight">
                        {act.user}
                      </h4>
                      <span className="text-[9px] text-gray-400 dark:text-zinc-500 font-mono font-bold">
                        {act.time}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-650 dark:text-zinc-300 font-medium leading-relaxed pl-1">
                    {act.text}
                  </p>

                  {/* Micro Interaction Like button */}
                  <div className="flex items-center gap-4 pt-1 pl-1">
                    <button 
                      onClick={() => handleLikeActivity(act.id)}
                      className={`flex items-center gap-1.5 text-[10px] font-mono font-bold transition-all cursor-pointer ${
                        act.hasLiked ? 'text-red-500 font-extrabold' : 'text-gray-400 dark:text-zinc-500 hover:text-red-400'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${act.hasLiked ? 'fill-red-500 text-red-500' : ''}`} />
                      {act.likes} {act.hasLiked ? 'Liked' : 'Like'}
                    </button>
                    
                    <span className="text-[9px] text-gray-300 dark:text-zinc-700 font-mono">•</span>
                    
                    <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded uppercase font-bold">
                      Verified Action 🌲
                    </span>
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* Gamification Reminder Callout */}
          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800/80 p-5 rounded-3xl shadow-sm text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
            <h4 className="text-xs font-sans font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-500" />
              Dynamic Avatar Unlock
            </h4>
            <p className="text-[11px] text-gray-500 dark:text-zinc-400 leading-relaxed mt-2 font-semibold">
              Every level-up triggers our homegrown <strong>Confetti fireworks</strong>! Track eco-accomplishments and reach Level 10 to claim the premium <strong>Carbon Sovereign</strong> title tag.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
