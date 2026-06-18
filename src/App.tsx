import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTheme } from './hooks/useTheme';
import { 
  UserProfile, 
  ActivityLog, 
  Mission, 
  Badge, 
  CARBON_FACTORS 
} from './types';
import LandingPage from './components/LandingPage';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Calculator from './components/Calculator';
import TwinSimulator from './components/TwinSimulator';
import CoachChat from './components/CoachChat';
import Gamification from './components/Gamification';
import AdminPanel from './components/AdminPanel';
import Community from './components/Community';
import Confetti from './components/Confetti';
import WeeklySummaryModal from './components/WeeklySummaryModal';
import Copilot from './components/Copilot';
import PurchaseAdvisor from './components/PurchaseAdvisor';
import { Award, Leaf, X, Menu, Lock, ShieldAlert } from 'lucide-react';

// Firebase core & firestore additions
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs, deleteDoc, writeBatch, onSnapshot } from 'firebase/firestore';

// Prefilled high-fidelity mock data to make CarbonPilot operational and gorgeous instantly
const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    date: '2026-06-03',
    category: 'transportation',
    description: 'Weekly Commutes (120km Petrol Car Drive)',
    amount: 120,
    carbonEmission: 26.4,
  },
  {
    id: 'log-2',
    date: '2026-06-05',
    category: 'food',
    description: 'Diet Profile: VEGETARIAN for 15 days',
    amount: 15,
    carbonEmission: 42.0,
  },
  {
    id: 'log-3',
    date: '2026-06-06',
    category: 'energy',
    description: 'Home Utility load snapshot (180kWh Grid, 5kg LPG)',
    amount: 185,
    carbonEmission: 100.9,
  },
  {
    id: 'log-4',
    date: '2026-06-07',
    category: 'shopping',
    description: 'Retail & Spend (1 fashion item, general shopping expenditure)',
    amount: 120,
    carbonEmission: 32.4,
  }
];

const INITIAL_MISSIONS: Mission[] = [
  {
    id: 'mis-1',
    title: 'Eat green: 10 plant-based Veg days',
    description: 'Reduce industrial livestock demands by passing red meats for organic plants.',
    category: 'food',
    xpReward: 350,
    pointsReward: 70,
    completed: false,
    targetAmount: 10,
    currentAmount: 8,
    unit: 'days',
  },
  {
    id: 'mis-2',
    title: 'Commute with Active Transit',
    description: 'Ditch your fuel automobile. Bike or metro commute a aggregate distance of 50 kilometers.',
    category: 'transportation',
    xpReward: 400,
    pointsReward: 80,
    completed: false,
    targetAmount: 50,
    currentAmount: 30,
    unit: 'km',
  },
  {
    id: 'mis-3',
    title: 'Grid Sentinel: optimize utilities',
    description: 'Keep electricity usage under Paris Accord targets by implementing smart lights and LEDs.',
    category: 'energy',
    xpReward: 250,
    pointsReward: 50,
    completed: false,
    targetAmount: 200,
    currentAmount: 180,
    unit: 'kWh',
  }
];

const INITIAL_BADGES: Badge[] = [
  { id: 'commuter', title: 'Carbon Deflector', description: 'Logged active transit commutes or electric vehicle trips.', icon: '🚲', category: 'transportation' },
  { id: 'diet', title: 'Green Gastronomist', description: 'Adopted raw plant diets or vegetarian profiles on calculation cards.', icon: '🥗', category: 'food' },
  { id: 'energy', title: 'Grid Overlord', description: 'Logged home power efficiency offsets below Parisian standards.', icon: '⚡', category: 'energy' },
  { id: 'retail', title: 'Flea Pioneer', description: 'Eschewed high fashion carbon pathways by buying vintage or thrifting.', icon: '👕', category: 'shopping' },
  { id: 'master', title: 'Paris Pact Pilot', description: 'Lowered overall monthly emissions target under standard guidelines.', icon: '🌍', category: 'master', unlockedAt: '2026-06-08' },
];

export default function App() {
  const { theme, setTheme } = useTheme();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [logs, setLogs] = useState<ActivityLog[]>(INITIAL_LOGS);
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);
  const [badges, setBadges] = useState<Badge[]>(INITIAL_BADGES);

  // Sunday summary modal trigger
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState<boolean>(false);

  // Responsive mobile navigation drawer state
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Rewards slide notification state
  const [toast, setToast] = useState<{ xp: number; points: number; message: string } | null>(null);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);

  // Check and trigger Sunday summary dynamically
  useEffect(() => {
    if (user) {
      const isSunday = new Date().getDay() === 0;
      const getSundayDateString = () => {
        const d = new Date();
        const day = d.getDay();
        const diff = d.getDate() - day;
        const sunday = new Date(d.setDate(diff));
        return sunday.toISOString().split('T')[0];
      };
      
      const lastSeen = localStorage.getItem('carbonpilot_last_sunday_summary_seen');
      const sundayStr = getSundayDateString();
      if (isSunday && lastSeen !== sundayStr) {
        setIsSummaryModalOpen(true);
        localStorage.setItem('carbonpilot_last_sunday_summary_seen', sundayStr);
      }
    }
  }, [user]);

  const triggerConfetti = () => {
    setShowConfetti(true);
  };

  // Sync profile sessions & bind Firebase Auth state
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    // 1. Setup Firebase Auth state listener with real-time observers
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // Clean up past subscriptions
      unsubs.forEach(unsub => unsub());
      unsubs = [];

      if (firebaseUser) {
        const userId = firebaseUser.uid;
        const userDocRef = doc(db, 'users', userId);

        try {
          // If profile doc doesn't exist yet, seed it once first
          const userSnap = await getDoc(userDocRef);
          
          if (!userSnap.exists()) {
            // Setup dynamic high-fidelity default profile from authenticated account
            const savedArchId = localStorage.getItem('carbonpilot_selected_archetype') || 'eco-explorer';
            const defaultProfile: UserProfile = {
              name: firebaseUser.displayName || 'Eco Pilot',
              email: firebaseUser.email || '',
              avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(firebaseUser.displayName || 'Eco Pilot')}`,
              level: 1,
              xp: 100,
              streak: 1,
              points: 50,
              joinedDate: new Date().toLocaleDateString(),
              monthlyFootprintTarget: 350,
              archetypeId: savedArchId,
              role: 'admin',
            };

            // Save parent profile to Firestore
            await setDoc(userDocRef, defaultProfile);
            setUser(defaultProfile);

            // Save public profile details securely
            const publicProfile = {
              name: defaultProfile.name,
              avatar: defaultProfile.avatar,
              level: defaultProfile.level,
              xp: defaultProfile.xp,
              streak: defaultProfile.streak,
              points: defaultProfile.points
            };
            await setDoc(doc(db, 'profiles', userId), publicProfile);

            // Seed initial subcollections atomically
            const batch = writeBatch(db);
            
            INITIAL_LOGS.forEach(log => {
              const logRef = doc(db, 'users', userId, 'logs', log.id);
              batch.set(logRef, log);
            });

            INITIAL_MISSIONS.forEach(mission => {
              const missionRef = doc(db, 'users', userId, 'missions', mission.id);
              batch.set(missionRef, mission);
            });

            INITIAL_BADGES.forEach(badge => {
              const badgeRef = doc(db, 'users', userId, 'badges', badge.id);
              batch.set(badgeRef, badge);
            });

            await batch.commit();
          }

          // A. Setup real-time USER PROFILE listener
          const unsubUser = onSnapshot(userDocRef, (snap) => {
            if (snap.exists()) {
              const uData = snap.data() as UserProfile;
              setUser(uData);
              localStorage.setItem('carbonpilot_user_v1', JSON.stringify(uData));
            }
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, `users/${userId}`);
          });
          unsubs.push(unsubUser);

          // B. Setup real-time LOGS listener
          const logsColRef = collection(db, 'users', userId, 'logs');
          const unsubLogs = onSnapshot(logsColRef, (snap) => {
            const loaded: ActivityLog[] = [];
            snap.forEach(dSnap => {
              loaded.push(dSnap.data() as ActivityLog);
            });
            loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setLogs(loaded);
            localStorage.setItem('carbonpilot_logs_v1', JSON.stringify(loaded));
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, `users/${userId}/logs`);
          });
          unsubs.push(unsubLogs);

          // C. Setup real-time MISSIONS listener
          const missionsColRef = collection(db, 'users', userId, 'missions');
          const unsubMissions = onSnapshot(missionsColRef, (snap) => {
            const loaded: Mission[] = [];
            snap.forEach(dSnap => {
              loaded.push(dSnap.data() as Mission);
            });
            if (loaded.length > 0) {
              setMissions(loaded);
              localStorage.setItem('carbonpilot_missions_v1', JSON.stringify(loaded));
            } else {
              setMissions(INITIAL_MISSIONS);
            }
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, `users/${userId}/missions`);
          });
          unsubs.push(unsubMissions);

          // D. Setup real-time BADGES listener
          const badgesColRef = collection(db, 'users', userId, 'badges');
          const unsubBadges = onSnapshot(badgesColRef, (snap) => {
            const loaded: Badge[] = [];
            snap.forEach(dSnap => {
              loaded.push(dSnap.data() as Badge);
            });
            if (loaded.length > 0) {
              setBadges(loaded);
              localStorage.setItem('carbonpilot_badges_v1', JSON.stringify(loaded));
            } else {
              setBadges(INITIAL_BADGES);
            }
          }, (err) => {
            handleFirestoreError(err, OperationType.GET, `users/${userId}/badges`);
          });
          unsubs.push(unsubBadges);

        } catch (error) {
          console.warn("Firestore initialization error, falling back to cached local storage data:", error);
          const savedUser = localStorage.getItem('carbonpilot_user_v1');
          const savedLogs = localStorage.getItem('carbonpilot_logs_v1');
          const savedMissions = localStorage.getItem('carbonpilot_missions_v1');
          const savedBadges = localStorage.getItem('carbonpilot_badges_v1');

          if (savedUser) {
            try {
              setUser(JSON.parse(savedUser));
              if (savedLogs) setLogs(JSON.parse(savedLogs));
              if (savedMissions) setMissions(JSON.parse(savedMissions));
              if (savedBadges) setBadges(JSON.parse(savedBadges));
            } catch (err) {
              console.error("Failed to parse fallback local session:", err);
            }
          } else {
            // Setup default profile locally
            const savedArchId = localStorage.getItem('carbonpilot_selected_archetype') || 'eco-explorer';
            const defaultProfile: UserProfile = {
              name: firebaseUser.displayName || 'Eco Pilot',
              email: firebaseUser.email || '',
              avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(firebaseUser.displayName || 'Eco Pilot')}`,
              level: 1,
              xp: 100,
              streak: 1,
              points: 50,
              joinedDate: new Date().toLocaleDateString(),
              monthlyFootprintTarget: 350,
              archetypeId: savedArchId,
              role: 'admin',
            };
            setUser(defaultProfile);
            setLogs(INITIAL_LOGS);
            setMissions(INITIAL_MISSIONS);
            setBadges(INITIAL_BADGES);
          }
        }
      } else {
        // 2. Fall back to standard Offline/Guest mock LocalStorage configuration
        const savedUser = localStorage.getItem('carbonpilot_user_v1');
        const savedLogs = localStorage.getItem('carbonpilot_logs_v1');
        const savedMissions = localStorage.getItem('carbonpilot_missions_v1');
        const savedBadges = localStorage.getItem('carbonpilot_badges_v1');

        if (savedUser) {
          try {
            setUser(JSON.parse(savedUser));
            if (savedLogs) setLogs(JSON.parse(savedLogs));
            if (savedMissions) setMissions(JSON.parse(savedMissions));
            if (savedBadges) setBadges(JSON.parse(savedBadges));
          } catch (err) {
            console.error("Session parsing failed:", err);
          }
        } else {
          setUser(null);
        }
      }
    });

    return () => {
      unsubscribeAuth();
      unsubs.forEach(unsub => unsub());
    };
  }, []);

  const handleLogin = (profile: UserProfile) => {
    setUser(profile);
    localStorage.setItem('carbonpilot_user_v1', JSON.stringify(profile));
    localStorage.setItem('carbonpilot_logs_v1', JSON.stringify(logs));
    localStorage.setItem('carbonpilot_missions_v1', JSON.stringify(missions));
    localStorage.setItem('carbonpilot_badges_v1', JSON.stringify(badges));
  };

  const handleLogout = async () => {
    if (auth.currentUser) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error("Sign-out trigger error:", err);
      }
    }
    setUser(null);
    localStorage.removeItem('carbonpilot_user_v1');
  };

  const handleGrantReward = (xpToAdd: number, pointsToAdd: number, message: string) => {
    if (!user) return;

    setUser(prev => {
      if (!prev) return null;
      let newXp = prev.xp + xpToAdd;
      let newLevel = prev.level;
      
      // Level up thresholds: 1000 XP per level
      if (newXp >= 1000) {
        newLevel += 1;
        newXp = newXp - 1000;
        message += ` 🎉 LEVEL UP TO LEVEL ${newLevel}!`;
        // Trigger festive confetti upon level up
        setTimeout(() => triggerConfetti(), 50);
      }

      const updatedUser = {
        ...prev,
        xp: newXp,
        level: newLevel,
        points: prev.points + pointsToAdd,
        streak: prev.streak + 1 // increment streak on healthy daily commitments
      };

      localStorage.setItem('carbonpilot_user_v1', JSON.stringify(updatedUser));
      if (auth.currentUser) {
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        setDoc(userDocRef, updatedUser).catch(error => {
          handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser?.uid}`);
        });

        // Sync to public profiles
        const profileDocRef = doc(db, 'profiles', auth.currentUser.uid);
        const activeUserUnlockedBadges = badges.filter(b => b.unlockedAt);
        const userPrimaryBadge = activeUserUnlockedBadges.length > 0 
          ? `${activeUserUnlockedBadges[activeUserUnlockedBadges.length - 1].title} ${activeUserUnlockedBadges[activeUserUnlockedBadges.length - 1].icon}`
          : 'Pioneer Class 🌲';

        setDoc(profileDocRef, {
          name: updatedUser.name,
          avatar: updatedUser.avatar,
          level: updatedUser.level,
          xp: updatedUser.xp,
          streak: updatedUser.streak,
          points: updatedUser.points,
          primaryBadge: userPrimaryBadge,
        }, { merge: true }).catch(error => {
          handleFirestoreError(error, OperationType.WRITE, `profiles/${auth.currentUser?.uid}`);
        });
      }
      return updatedUser;
    });

    // Display gorgeous reward action toast
    setToast({ xp: xpToAdd, points: pointsToAdd, message });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  const handleToggleRole = () => {
    if (!user) return;
    const targetRole = (user.role || 'user') === 'admin' ? 'user' : 'admin';
    setUser(prev => {
      if (!prev) return null;
      const updatedUser = {
        ...prev,
        role: targetRole
      };
      localStorage.setItem('carbonpilot_user_v1', JSON.stringify(updatedUser));
      if (auth.currentUser) {
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        setDoc(userDocRef, { role: targetRole }, { merge: true }).catch(err => {
          handleFirestoreError(err, OperationType.WRITE, `users/${auth.currentUser?.uid}`);
        });
      }
      return updatedUser;
    });

    setToast({ xp: 0, points: 0, message: `System access level updated to ${targetRole.toUpperCase()} mode!` });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleUpdateAvatar = (newAvatarUrl: string) => {
    if (!user) return;
    setUser(prev => {
      if (!prev) return null;
      const updatedUser = {
        ...prev,
        avatar: newAvatarUrl
      };
      localStorage.setItem('carbonpilot_user_v1', JSON.stringify(updatedUser));
      if (auth.currentUser) {
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        setDoc(userDocRef, { avatar: newAvatarUrl }, { merge: true }).catch(err => {
          handleFirestoreError(err, OperationType.WRITE, `users/${auth.currentUser?.uid}`);
        });

        const profileDocRef = doc(db, 'profiles', auth.currentUser.uid);
        setDoc(profileDocRef, { avatar: newAvatarUrl }, { merge: true }).catch(err => {
          handleFirestoreError(err, OperationType.WRITE, `profiles/${auth.currentUser?.uid}`);
        });
      }
      return updatedUser;
    });

    setToast({ xp: 0, points: 0, message: "Custom cartoonist vector avatar updated!" });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const handleAddLog = (newLog: Omit<ActivityLog, 'id'>) => {
    const freshLog: ActivityLog = {
      ...newLog,
      id: `log-${Date.now()}`
    };

    setLogs(prev => {
      const updated = [freshLog, ...prev];
      localStorage.setItem('carbonpilot_logs_v1', JSON.stringify(updated));
      if (auth.currentUser) {
        const logDocRef = doc(db, 'users', auth.currentUser.uid, 'logs', freshLog.id);
        setDoc(logDocRef, freshLog).catch(error => {
          handleFirestoreError(error, OperationType.CREATE, `users/${auth.currentUser?.uid}/logs/${freshLog.id}`);
        });
      }
      return updated;
    });

    // Evaluate dynamic badge unlock triggers
    setBadges(prev => {
      const updatedBadges = prev.map(badge => {
        if (!badge.unlockedAt && badge.category === newLog.category) {
          // Grant custom category badge!
          handleGrantReward(300, 60, `Climate Badge Unlocked: ${badge.title}! ${badge.description}`);
          const unlockedBadge = {
            ...badge,
            unlockedAt: new Date().toISOString().split('T')[0]
          };

          if (auth.currentUser) {
            const badgeDocRef = doc(db, 'users', auth.currentUser.uid, 'badges', badge.id);
            setDoc(badgeDocRef, unlockedBadge).catch(error => {
              handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser?.uid}/badges/${badge.id}`);
            });
          }
          return unlockedBadge;
        }
        return badge;
      });
      localStorage.setItem('carbonpilot_badges_v1', JSON.stringify(updatedBadges));
      return updatedBadges;
    });
  };

  const handleDeleteLog = (logId: string) => {
    setLogs(prev => {
      const updated = prev.filter(l => l.id !== logId);
      localStorage.setItem('carbonpilot_logs_v1', JSON.stringify(updated));
      if (auth.currentUser) {
        const logDocRef = doc(db, 'users', auth.currentUser.uid, 'logs', logId);
        deleteDoc(logDocRef).catch(error => {
          handleFirestoreError(error, OperationType.DELETE, `users/${auth.currentUser?.uid}/logs/${logId}`);
        });
      }
      return updated;
    });
  };

  const handleCompleteMission = (missionId: string) => {
    setMissions(prev => {
      const updated = prev.map(m => {
        if (m.id === missionId) {
          const completedMission = { ...m, completed: true, currentAmount: m.targetAmount };
          if (auth.currentUser) {
            const missionDocRef = doc(db, 'users', auth.currentUser.uid, 'missions', missionId);
            setDoc(missionDocRef, completedMission).catch(error => {
              handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser?.uid}/missions/${missionId}`);
            });
          }
          return completedMission;
        }
        return m;
      });
      localStorage.setItem('carbonpilot_missions_v1', JSON.stringify(updated));
      return updated;
    });
    // Trigger festive reward confetti block on mission completion
    triggerConfetti();
  };

  // Compute stats for current active context
  const currentFootprintSum = logs.reduce((acc, curr) => acc + curr.carbonEmission, 0);

  if (!user) {
    return <LandingPage onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen w-screen bg-[#f9fafb] dark:bg-[#070913] text-[#111827] dark:text-zinc-100 overflow-hidden font-sans" id="app-root-shell">
      
      {/* Mobile Sidebar Backdrop overlay */}
      {isSidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm transition-all"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        logout={handleLogout} 
        theme={theme}
        setTheme={setTheme}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onToggleRole={handleToggleRole}
        onUpdateAvatar={handleUpdateAvatar}
      />

      {/* Main panel content portal */}
      <div className="flex-1 h-full overflow-y-auto bg-gray-50/50 dark:bg-[#070913]/90 relative" id="app-content-portal">
        
        {/* Mobile Navbar Header */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-zinc-950 border-b border-gray-150 dark:border-zinc-800 sticky top-0 z-30 shadow-sm" id="mobile-top-bar">
          <button 
            onClick={() => setIsSidebarOpen(true)} 
            className="p-2 -ml-2 text-gray-500 hover:text-gray-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
            id="mobile-sidebar-toggle"
          >
            <Menu className="w-5 h-5 text-emerald-600 dark:text-emerald-450" />
          </button>
          
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 bg-emerald-500 rounded flex items-center justify-center">
              <Leaf className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-sans font-extrabold text-sm tracking-tight text-gray-900 dark:text-white">CarbonPilot</span>
          </div>

          <div 
            onClick={() => setIsSidebarOpen(true)}
            className="w-7 h-7 flex items-center justify-center rounded-full border border-gray-200 dark:border-zinc-800 overflow-hidden bg-gray-50 dark:bg-zinc-900 cursor-pointer hover:border-emerald-500 transition-all active:scale-95"
            title="Open side controls"
          >
            <img src={user.avatar} className="w-full h-full object-contain" alt="Profile" referrerPolicy="no-referrer" />
          </div>
        </div>
        
        {/* Subtle background nodes */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
            className="w-full h-full min-h-screen"
          >
            {activeTab === 'dashboard' && (
              <Dashboard 
                logs={logs} 
                user={user} 
                onDeleteLog={handleDeleteLog} 
                setActiveTab={setActiveTab}
                onOpenWeeklySummary={() => setIsSummaryModalOpen(true)}
              />
            )}

            {activeTab === 'calculator' && (
              <Calculator 
                onAddLog={handleAddLog} 
                onGrantReward={handleGrantReward} 
              />
            )}

            {activeTab === 'copilot' && (
              <Copilot 
                user={user} 
                logs={logs} 
                onAddLog={(category, description, amount, co2) => {
                  handleAddLog({
                    date: new Date().toISOString().split('T')[0],
                    category,
                    description,
                    amount,
                    carbonEmission: co2
                  });
                }}
                onGrantReward={handleGrantReward}
              />
            )}

            {activeTab === 'purchase' && (
              <PurchaseAdvisor />
            )}

            {activeTab === 'twin' && (
              <TwinSimulator 
                currentMonthlyFootprint={currentFootprintSum}
                onGrantReward={handleGrantReward}
                user={user}
              />
            )}

            {activeTab === 'coach' && (
              <CoachChat 
                currentMonthlyFootprint={currentFootprintSum}
                user={user}
              />
            )}

            {activeTab === 'gamification' && (
              <Gamification 
                user={user} 
                missions={missions} 
                badges={badges} 
                onCompleteMission={handleCompleteMission}
                onGrantReward={handleGrantReward}
              />
            )}

            {activeTab === 'community' && (
              <Community 
                user={user} 
                badges={badges}
              />
            )}

            {activeTab === 'admin' && (
              (user.role || 'user') === 'admin' ? (
                <AdminPanel user={user} logs={logs} />
              ) : (
                <div className="p-4 sm:p-8 max-w-2xl mx-auto text-center py-16 sm:py-24 space-y-6" id="rbac-restricted-view">
                  <div className="w-16 h-16 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-650 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <ShieldAlert className="w-8 h-8" />
                  </div>
                  
                  <div className="space-y-2">
                    <h2 className="text-2xl font-sans font-black tracking-tight text-gray-900 dark:text-white">
                      Access Restriction Active
                    </h2>
                    <p className="text-sm font-semibold text-gray-500 dark:text-zinc-450 uppercase font-mono tracking-widest flex items-center justify-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-indigo-500" /> Security clearance required
                    </p>
                  </div>

                  <p className="text-xs text-gray-550 dark:text-zinc-400 font-medium max-w-md mx-auto leading-relaxed">
                    This administrative board has strict access controls enabled. Your current security clearance tier acts as a regular <strong>Standard User</strong>. 
                  </p>

                  <div className="bg-white dark:bg-zinc-900 border border-gray-150 dark:border-zinc-800 p-5 rounded-2xl max-w-sm mx-auto shadow-sm text-left font-sans space-y-3">
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white">How to test full RBAC behavior:</h4>
                    <p className="text-[11px] text-gray-500 dark:text-zinc-450 leading-relaxed font-semibold">
                      Click the <strong className="text-indigo-500">"Simulate Admin"</strong> toggle at the bottom of your sidebar navigation options to elevate your live role permissions instantly!
                    </p>
                    <button
                      id="btn-elevate-role-prompt"
                      onClick={handleToggleRole}
                      className="w-full flex items-center justify-center py-2 px-3 border border-indigo-500 text-indigo-500 dark:text-indigo-400 dark:border-indigo-500/30 font-bold font-mono text-[11px] rounded-xl hover:bg-indigo-500 hover:text-white transition-all cursor-pointer shadow-sm uppercase shrink-0"
                    >
                      Unlock Elevated Access (+Admin Mode)
                    </button>
                  </div>
                </div>
              )
            )}
          </motion.div>
        </AnimatePresence>

        {/* Global Slide-in Toast Awards */}
        <AnimatePresence>
          {toast && (
            <motion.div
              id="global-toast-notification"
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="fixed bottom-6 right-6 z-50 p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-emerald-500 dark:border-emerald-600 shadow-2xl text-gray-900 dark:text-zinc-100 flex items-start gap-4 max-w-sm"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 border border-emerald-200 dark:border-emerald-900/60">
                <Award className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-mono font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-1.5 leading-none">
                  <Leaf className="w-3.5 h-3.5 animate-bounce" />
                  Rewards Allocated!
                </h4>
                <p className="text-xs text-gray-700 dark:text-zinc-300 mt-2 font-sans font-medium leading-relaxed">
                  {toast.message}
                </p>
                <div className="flex items-center gap-2 mt-3 text-[10px] font-mono text-emerald-600 font-bold">
                  <span>+{toast.xp} XP</span>
                  <span>•</span>
                  <span>+{toast.points} Eco-Points</span>
                </div>
              </div>
              <button 
                onClick={() => setToast(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Homegrown Active Confetti Arena */}
        {showConfetti && (
          <Confetti onComplete={() => setShowConfetti(false)} />
        )}

        {/* Sunday Weekly summary modal portal */}
        {user && (
          <WeeklySummaryModal 
            isOpen={isSummaryModalOpen}
            onClose={() => setIsSummaryModalOpen(false)}
            logs={logs}
            user={user}
            onGrantReward={handleGrantReward}
          />
        )}
      </div>

    </div>
  );
}
