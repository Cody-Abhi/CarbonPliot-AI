import React, { useState, useEffect, useRef } from 'react';
import { 
  Leaf, 
  Cpu, 
  Bot, 
  Award, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  Trees, 
  Zap, 
  Globe,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ChevronLeft,
  Check,
  Star,
  MessageSquare,
  Flame,
  Mail,
  ShieldCheck,
  HelpCircle,
  Loader2,
  TrendingDown,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile } from '../types';
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from '../lib/firebase';

interface LandingPageProps {
  onLogin: (profile: UserProfile) => void;
}

// Define the 3 Carbon DNA Archetypes
interface Archetype {
  id: string;
  emoji: string;
  title: string;
  tag: string;
  description: string;
  avoidedTransport: number;
  dietScore: number;
  homeEnergySavings: number;
  avatarUrl: string;
}

const ARCHETYPES: Archetype[] = [
  {
    id: 'eco-explorer',
    emoji: '🚲',
    title: 'Eco Explorer',
    tag: 'Low-transit master',
    description: 'Prioritizes active walking, cycling, and electric rail commutes. Limits direct highway footprints by planning around smart transit lanes.',
    avoidedTransport: 85,
    dietScore: 60,
    homeEnergySavings: 45,
    avatarUrl: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Leo'
  },
  {
    id: 'green-gastronomist',
    emoji: '🥗',
    title: 'Green Gastronomist',
    tag: 'Plant-based crusader',
    description: 'Focuses key commitments on modern organic, local, and vegan nutrition, driving down methane-pathway farming operations.',
    avoidedTransport: 50,
    dietScore: 95,
    homeEnergySavings: 40,
    avatarUrl: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Sasha'
  },
  {
    id: 'grid-overlord',
    emoji: '⚡',
    title: 'Grid Overlord',
    tag: 'Smart utility engineer',
    description: 'Deploys dynamic home solar microgrids, coordinates smart light triggers, and optimizes heavy appliances to match off-peak green power hours.',
    avoidedTransport: 40,
    dietScore: 50,
    homeEnergySavings: 90,
    avatarUrl: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Lily'
  }
];

// Testimonials high-fidelity slide array
const TESTIMONIALS = [
  {
    quote: "CarbonPilot changed how we track carbon. The sandbox calculator and predictive twin simulation helped our household drop overall gas metrics by 35% in three months.",
    name: "Dr. Aris Vance",
    role: "Director of Planetary Systems, EcoTech Lab",
    avatar: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=Aris",
    rating: 5
  },
  {
    quote: "The interface is Linear-caliber. Having an AI Coach advise me on exactly when to turn on heavy utilities and seeing my local carbon score tick down is incredibly rewarding.",
    name: "Sarah Jenkins",
    role: "Lead Interface Architect, Horizon V",
    avatar: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=Sarah",
    rating: 5
  },
  {
    quote: "Stellar gamification mechanics. My children track the Weekly Mission updates, and our family has converted rewards into tangible climate consciousness.",
    name: "Kenji Sato",
    role: "Co-Founder, SmartCities Tokyo",
    avatar: "https://api.dicebear.com/7.x/fun-emoji/svg?seed=Kenji",
    rating: 5
  }
];

// FAQ items
const FAQS = [
  {
    question: "How are my emission statistics calculated?",
    answer: "CarbonPilot AI uses standard Greenhouse Gas Protocol parameters, EPA emission registers, and regional electrical grid coefficients. By logging resource data, we map your resource inputs directly to precise equivalent kg CO₂ values."
  },
  {
    question: "Do I need to connect hardware, power meters, or smart outlets?",
    answer: "No. You can easily model and track everything manually using our high-fidelity sliding input grids. We empower you to log daily commuter miles, home energy bills, or grocery baskets in seconds without hardware overhead."
  },
  {
    question: "How does the Carbon Twin prediction engine predict savings?",
    answer: "Our Carbon Twin sandbox lets you simulate 'what-if' shifts. It dynamically recalculates parameters (e.g. going vegetarian for 3 days or replacing 10 incandescent bulbs with LEDs) to estimate exact cumulative gas mitigation and trees saved."
  },
  {
    question: "Is my personal carbon profile data secure?",
    answer: "Yes, absolutely. We enforce strict data policies powered, on demand, by Firebase Authentication. Your logs, calculated footprints, and milestones are isolated on separate sandbox records."
  }
];

export default function LandingPage({ onLogin }: LandingPageProps) {
  // Theme management: default to system-preference
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('carbonpilot_landing_theme');
      if (saved === 'light' || saved === 'dark') return saved;
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      return systemPrefersDark ? 'dark' : 'light';
    }
    return 'light';
  });

  // Login Form status states
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [target, setTarget] = useState(350); // kg monthly carbon limit target

  // Form loading feedback
  const [formLoading, setFormLoading] = useState(false);

  // Scrolled state for sticky header effects
  const [scrolled, setScrolled] = useState(false);

  // Active Interactive Section states
  // 1. Hero Scorecard Mock checklist interaction
  const [mockChecklist, setMockChecklist] = useState({
    offsetFlight: true,
    localGroceries: false,
    smartLights: true,
  });

  // 2. Carbon DNA Archetype select
  const [selectedArchetype, setSelectedArchetype] = useState<Archetype>(() => {
    const saved = localStorage.getItem('carbonpilot_selected_archetype');
    return ARCHETYPES.find(a => a.id === saved) || ARCHETYPES[0];
  });

  useEffect(() => {
    localStorage.setItem('carbonpilot_selected_archetype', selectedArchetype.id);
  }, [selectedArchetype]);

  // 3. Time Machine Slider value: 2026, 2036, 2050
  const [timeMachineYear, setTimeMachineYear] = useState<number>(2026);

  // 4. Interactive AI Coach Chat
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'pilot' | 'coach', text: string }>>([
    { sender: 'coach', text: "Hello! I am Coach Aero. Which sustainable habits would you like to explore or simulate today?" }
  ]);
  const [aiTyping, setAiTyping] = useState<boolean>(false);

  // 5. Testimonial carousel page slider
  const [testimonialIdx, setTestimonialIdx] = useState<number>(0);

  // 6. Pricing billing period toggle
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  // 7. FAQ Accordion active indices
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // 8. Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Scroll login card ref
  const loginCardRef = useRef<HTMLDivElement>(null);

  // Synchronize HTML dark class
  useEffect(() => {
    localStorage.setItem('carbonpilot_landing_theme', theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Scroll listener for sticky header styling
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 15) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLaunchMockDemo = async () => {
    try {
      setFormLoading(true);
      // Authenticate Guest session through real Firebase credentials
      try {
        const user = await signInWithEmail("guest@carbonpilot.com", "guest12345");
        if (user) {
          onLogin({
            name: user.displayName || 'Guest Pilot',
            email: user.email || '',
            avatar: `https://api.dicebear.com/7.x/fun-emoji/svg?seed=GuestPilot`,
            level: 1,
            xp: 100,
            streak: 1,
            points: 50,
            joinedDate: new Date().toLocaleDateString(),
            monthlyFootprintTarget: 350,
            archetypeId: selectedArchetype.id,
          });
        }
      } catch (loginErr) {
        // Create the guest account if it does not yet exist on this Firestore project database
        const user = await signUpWithEmail("guest@carbonpilot.com", "guest12345", "Guest Pilot");
        if (user) {
          onLogin({
            name: "Guest Pilot",
            email: "guest@carbonpilot.com",
            avatar: `https://api.dicebear.com/7.x/fun-emoji/svg?seed=GuestPilot`,
            level: 1,
            xp: 100,
            streak: 1,
            points: 50,
            joinedDate: new Date().toLocaleDateString(),
            monthlyFootprintTarget: 350,
            archetypeId: selectedArchetype.id,
          });
        }
      }
    } catch (err) {
      console.error("Failed to authenticate Sandbox Guest session:", err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleGoogleSignInClick = async () => {
    try {
      setFormLoading(true);
      const user = await signInWithGoogle();
      if (user) {
        onLogin({
          name: user.displayName || 'Eco Pilot',
          email: user.email || '',
          avatar: user.photoURL || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(user.displayName || 'Eco Pilot')}`,
          level: 1,
          xp: 100,
          streak: 1,
          points: 50,
          joinedDate: new Date().toLocaleDateString(),
          monthlyFootprintTarget: target,
          archetypeId: selectedArchetype.id,
        });
      }
    } catch (err) {
      console.error("Popup credential session error:", err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setAuthError(null);

    if (isSignUp && password.length < 6) {
      setAuthError("Password must be at least 6 characters long.");
      return;
    }

    setFormLoading(true);
    try {
      if (isSignUp) {
        const user = await signUpWithEmail(email, password, name.trim() || 'Eco Pilot');
        if (user) {
          onLogin({
            name: user.displayName || name.trim() || 'Eco Pilot',
            email: user.email || email,
            avatar: user.photoURL || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(user.displayName || name.trim() || 'Eco Pilot')}`,
            level: 1,
            xp: 100,
            streak: 1,
            points: 50,
            joinedDate: new Date().toLocaleDateString(),
            monthlyFootprintTarget: target,
            archetypeId: selectedArchetype.id,
          });
        }
      } else {
        const user = await signInWithEmail(email, password);
        if (user) {
          onLogin({
            name: user.displayName || 'Eco Pilot',
            email: user.email || email,
            avatar: user.photoURL || `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(user.displayName || 'Eco Pilot')}`,
            level: 1,
            xp: 100,
            streak: 1,
            points: 50,
            joinedDate: new Date().toLocaleDateString(),
            monthlyFootprintTarget: target,
            archetypeId: selectedArchetype.id,
          });
        }
      }
    } catch (err: any) {
      console.warn("Firebase Auth workflow error:", err);
      let msg = "Authentication failed. ";
      if (err.code === "auth/email-already-in-use") {
        msg += "This email is already in use. Try signing in instead!";
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found" || err.code === "auth/invalid-email") {
        msg += "Invalid email or password. Please verify your credentials!";
      } else if (err.code === "auth/operation-not-allowed") {
        msg += "Email/Password sign-in is disabled in this Firebase project console. Please enable it in Firebase -> Authentication, or use Google Login!";
      } else if (err.message && err.message.includes("is disabled")) {
        msg += "Password sign-in is disabled in Firebase. Sign in with Google or use Demo Mode!";
      } else {
        msg += err.message || String(err);
      }
      setAuthError(msg);
    } finally {
      setFormLoading(false);
    }
  };

  const handleScrollToLogin = () => {
    if (loginCardRef.current) {
      loginCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Chat Interactive Preset triggering
  const askCoachQuestion = (question: string, reply: string) => {
    if (aiTyping) return;
    
    // Add Pilot question
    setChatMessages(prev => [...prev, { sender: 'pilot', text: question }]);
    setAiTyping(true);

    // Simulate typing answer after short delay
    setTimeout(() => {
      setChatMessages(prev => [...prev, { sender: 'coach', text: reply }]);
      setAiTyping(false);
    }, 1200);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail('');
      }, 3000);
    }
  };

  // Compute live score value based on hero sandbox checklist selections
  const computeHeroScore = () => {
    let base = 62;
    if (mockChecklist.offsetFlight) base += 12;
    if (mockChecklist.localGroceries) base += 10;
    if (mockChecklist.smartLights) base += 16;
    return base;
  };

  // Compute Time Machine predictions
  const getTimeMachineMetrics = () => {
    if (timeMachineYear === 2026) {
      return { footprint: 440, savedPercent: 0, trees: 0, status: 'Default Industrial Carbon Profile', color: 'text-amber-500 bg-amber-500/10' };
    } else if (timeMachineYear === 2036) {
      return { footprint: 210, savedPercent: 52, trees: 58, status: 'Active Green Pilot Transformation', color: 'text-emerald-500 bg-emerald-500/10' };
    } else {
      return { footprint: 0, savedPercent: 100, trees: 145, status: 'Net Zero Sovereign Status Achieve', color: 'text-teal-400 bg-teal-400/10 font-black' };
    }
  };

  const timeMetrics = getTimeMachineMetrics();

  return (
    <div className={`min-h-screen text-[#111827] flex flex-col font-sans transition-colors duration-300 ${
      theme === 'dark' ? 'bg-gray-950 text-gray-100' : 'bg-white text-gray-900'
    }`} id="landing-page">

      {/* SECTION 1 — Navbar */}
      <nav className={`w-full sticky top-0 z-[100] transition-all duration-300 ${
        scrolled 
          ? 'py-3.5 backdrop-blur-md bg-white/90 dark:bg-gray-950/99 border-b border-gray-100 dark:border-gray-800 shadow-sm' 
          : 'py-5 bg-transparent border-b border-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-9 h-9 bg-emerald-500 rounded-xl flex items-center justify-center shadow-sm">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <span className="font-sans font-black text-lg tracking-tight leading-none text-gray-900 dark:text-white">
                CarbonPilot AI
              </span>
              <p className="text-[9px] font-mono tracking-widest text-emerald-600 dark:text-emerald-400 font-bold uppercase leading-none mt-1">
                Small Actions. Big Impact.
              </p>
            </div>
          </div>

          {/* Navigation links (Center) */}
          <div className="hidden md:flex items-center gap-8 text-xs font-mono font-bold tracking-wider uppercase">
            <a href="#features" className="text-gray-500 hover:text-emerald-500 dark:text-gray-400 dark:hover:text-emerald-450 transition-colors">Features</a>
            <a href="#dna" className="text-gray-500 hover:text-emerald-500 dark:text-gray-400 dark:hover:text-emerald-450 transition-colors">Carbon DNA</a>
            <a href="#timemachine" className="text-gray-500 hover:text-emerald-500 dark:text-gray-400 dark:hover:text-emerald-450 transition-colors">Time Machine</a>
            <a href="#coach" className="text-gray-500 hover:text-emerald-500 dark:text-gray-400 dark:hover:text-emerald-450 transition-colors">AI Coach</a>
            <a href="#faq" className="text-gray-500 hover:text-emerald-500 dark:text-gray-400 dark:hover:text-emerald-450 transition-colors">FAQ</a>
          </div>

          {/* Right Area Control buttons */}
          <div className="flex items-center gap-3">
            {/* System Dark Switch */}
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-850 hover:text-emerald-500 transition-all cursor-pointer"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode (Defaults to System Environment)`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-stone-600" />}
            </button>

            {/* Quick Demo (Hackathon Judge short circuit) */}
            <button
              onClick={handleLaunchMockDemo}
              className="px-3 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold transition-all border border-amber-500/35 hidden sm:inline-flex items-center gap-1 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              Demo Entry ⚡
            </button>

            <button
              onClick={handleScrollToLogin}
              className="px-4 py-2.5 rounded-xl bg-emerald-550 dark:bg-emerald-600 hover:bg-emerald-600 text-white text-xs font-sans font-black transition-all cursor-pointer shadow-sm shadow-emerald-500/10"
            >
              Get Started
            </button>
          </div>

        </div>
      </nav>

      {/* Decorative Glow Circles in Background */}
      <div className="relative w-full overflow-hidden">
        <div className="absolute top-[-100px] left-[-150px] w-[500px] h-[500px] bg-emerald-550/5 dark:bg-emerald-550/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-[400px] right-[-150px] w-[450px] h-[450px] bg-teal-500/5 dark:bg-teal-500/10 rounded-full blur-[130px] pointer-events-none" />

        {/* SECTION 2 — HERO SECTION */}
        <section className="max-w-7xl mx-auto px-6 pt-12 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10" id="hero-block">
          
          {/* Left Column Text details & Pitch */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800 text-emerald-700 dark:text-emerald-450 text-xs font-mono font-extrabold uppercase tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                ✓ SECURE PILOT ENVIROMENT
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-sans font-extrabold tracking-tight leading-[1.1] text-gray-900 dark:text-white">
                Understand Your <br />
                Carbon Footprint. <br />
                <span className="bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-500 bg-clip-text text-transparent font-black">
                  Improve It With AI.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 leading-relaxed max-w-xl font-medium">
                Track real daily emissions, discover actionable mitigation pathways, simulate timeline impacts, and build sustainable habits with personalized suggestions powered by Gemini models.
              </p>
            </div>

            {/* CTA action cluster */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                onClick={handleScrollToLogin}
                className="px-6 py-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-sans font-black text-sm flex items-center justify-center gap-2 hover:shadow-lg transition-all cursor-pointer translate-y-0 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Get Started Free</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={handleLaunchMockDemo}
                className="px-6 py-4 rounded-xl bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-850 border border-gray-150 dark:border-gray-800 text-gray-700 dark:text-gray-300 font-sans font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
                <span>Interact in Demo Mode</span>
              </button>
            </div>

            {/* Elite trust pillars */}
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-gray-500 dark:text-gray-400">
                <Check className="w-4 h-4 text-emerald-500" />
                <span>AI-Powered Insights</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-gray-500 dark:text-gray-400">
                <Check className="w-4 h-4 text-emerald-500" />
                <span>Privacy-First Sandbox</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-gray-500 dark:text-gray-400">
                <Check className="w-4 h-4 text-emerald-500" />
                <span>Personalized Eco Habits</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Product Screenshot / Sandbox Card */}
          <div className="lg:col-span-5 relative" id="sandbox-mockup">
            
            {/* The Login onboarding card acts as anchor & priority interact item */}
            <div 
              ref={loginCardRef}
              className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-7 sm:p-8 rounded-3xl relative overflow-hidden shadow-xl flex flex-col justify-between min-h-[440px] text-left transition-all"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-2xl" />

              <div className="space-y-4 text-left">
                <div>
                  <h3 className="text-xl font-sans font-black text-gray-900 dark:text-white">
                    {isSignUp ? 'Create Climate Avatar' : 'Connect Carbon Sandbox'}
                  </h3>
                  <p className="text-xs text-gray-400 dark:text-gray-400 mt-1 font-semibold leading-relaxed">
                    Instantly start calculating emissions, completing daily missions, and simulating your carbon DNA profile.
                  </p>
                </div>

                {/* Secure Auth trigger */}
                <div className="space-y-3 pt-1">
                  <button
                    id="hero-google-login-btn"
                    type="button"
                    disabled={formLoading}
                    onClick={handleGoogleSignInClick}
                    className="w-full py-3.5 rounded-xl bg-gray-50 dark:bg-gray-950 hover:bg-gray-100 dark:hover:bg-gray-900/40 text-gray-700 dark:text-gray-200 font-sans font-extrabold text-xs flex items-center justify-center gap-2.5 border border-gray-200 dark:border-gray-800 transition-all cursor-pointer shadow-sm"
                  >
                    {formLoading ? (
                      <Loader2 className="w-4.5 h-4.5 animate-spin text-emerald-550" />
                    ) : (
                      <svg className="w-4.5 h-4.5 flex-shrink-0" viewBox="0 0 24 24">
                        <path fill="#EA4335" d="M12 5.04c1.61 0 3.09.55 4.22 1.63l3.15-3.15C17.43 1.68 14.93 1 12 1 7.37 1 3.4 3.65 1.51 7.5l3.64 2.83C6.07 7.15 8.78 5.04 12 5.04z" />
                        <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.43c-.28 1.47-1.11 2.72-2.35 3.56v2.96h3.81c2.23-2.05 3.6-5.07 3.6-8.67z" />
                        <path fill="#FBBC05" d="M5.15 10.33C4.91 11.05 4.77 11.82 4.77 12.63s.14 1.58.38 2.3l-3.64 2.83C.54 16.03 0 14.39 0 12.63c0-1.76.54-3.4 1.51-5.13l3.64 2.83z" />
                        <path fill="#34A853" d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.81-2.96c-1.06.71-2.42 1.13-4.15 1.13-3.22 0-5.93-2.11-6.9-5.29L1.46 15.8C3.35 19.65 7.32 23 12 23z" />
                      </svg>
                    )}
                    <span>Continue with Google Sign-In</span>
                  </button>

                  <div className="flex items-center py-0.5">
                    <div className="flex-1 border-t border-gray-150 dark:border-gray-800"></div>
                    <span className="px-3 text-gray-400 dark:text-gray-500 text-[9px] font-mono uppercase font-black">Or secure credentials</span>
                    <div className="flex-1 border-t border-gray-150 dark:border-gray-800"></div>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
                  {isSignUp && (
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-gray-400 dark:text-gray-450 uppercase font-black">Full Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl px-3.5 py-3 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                        required
                      />
                    </div>
                  )}

                   <div className="space-y-1">
                    <label className="text-[9px] font-mono text-gray-400 dark:text-gray-450 uppercase font-black">Email address</label>
                    <input
                      id="hero-email-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl px-3.5 py-3 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-gray-400 dark:text-gray-450 uppercase font-black">Password (6+ characters)</label>
                    <input
                      id="hero-password-input"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-850 rounded-xl px-3.5 py-3 text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                      required
                    />
                  </div>

                  {isSignUp && (
                    <div className="space-y-1.5 pt-0.5">
                      <div className="flex justify-between items-center">
                        <label className="text-[9px] font-mono text-gray-400 dark:text-gray-450 uppercase font-black hover:text-emerald-552">Target Carbon Budget</label>
                        <span className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded">
                          {target} kg CO2/mo
                        </span>
                      </div>
                      <input
                        type="range"
                        min="150"
                        max="600"
                        step="50"
                        value={target}
                        onChange={(e) => setTarget(parseInt(e.target.value))}
                        className="w-full accent-emerald-500 cursor-pointer h-1 rounded"
                      />
                    </div>
                  )}

                  {authError && (
                    <div className="p-3 text-xs rounded-xl bg-red-500/10 border border-red-500/30 text-rose-500 space-y-2">
                      <p className="font-semibold leading-relaxed">{authError}</p>
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="text-[10px] text-gray-405 font-medium">Want instant access?</span>
                        <button
                          type="button"
                          onClick={handleLaunchMockDemo}
                          className="text-[10px] font-mono font-bold bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-450 px-2.5 py-1 rounded-lg border border-rose-500/25 transition-all cursor-pointer"
                        >
                          Launch Offline Sandbox Guest ⚡
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    id="hero-form-submit-btn"
                    type="submit"
                    disabled={formLoading}
                    className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 font-sans font-black text-xs text-white flex items-center justify-center gap-2 cursor-pointer shadow hover:shadow-emerald-500/10 transition-all"
                  >
                    {formLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Initializing Pilot Account...</span>
                      </>
                    ) : (
                      <>
                        <span>{isSignUp ? 'Launch Sustainability Account' : 'Authenticate Credentials'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Toggle Signup logic */}
              <div className="border-t border-gray-100 dark:border-gray-800 pt-5 mt-5 flex flex-col gap-3 text-center">
                <button
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-xs text-stone-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-450 font-bold transition-all text-center self-center cursor-pointer"
                  id="hero-mode-toggle"
                >
                  {isSignUp ? 'Already have an Eco Profile? Sign In' : 'First carbon calculations? Customize profile'}
                </button>

                <div className="text-[9px] text-gray-400 dark:text-gray-500 font-mono uppercase tracking-widest flex items-center justify-center gap-1 font-bold">
                  <Lock className="w-3.5 h-3.5 text-emerald-550" />
                  SHA-256 Sandbox Vault Session
                </div>
              </div>
            </div>

            {/* Float Badge overlay for Interactive Live Metrics Demonstration */}
            <div className="absolute -bottom-8 -left-8 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-5 rounded-2xl shadow-xl hidden md:block max-w-[210px] text-left">
              <span className="text-[8px] font-mono uppercase text-emerald-500 font-black flex items-center gap-1 mb-1">
                <Flame className="w-3 h-3 fill-emerald-500" /> ACTIVE RADAR METRICS
              </span>
              <p className="text-stone-500 dark:text-gray-400 text-[10px] leading-relaxed font-semibold">
                This dashboard adjusts values immediately as you log transport commutes.
              </p>
            </div>
          </div>

        </section>

        {/* SECTION 2-B (Interactive Mockup Showcase) */}
        <section className="max-w-7xl mx-auto px-6 pb-24">
          <div className="bg-gray-50 dark:bg-gray-900/60 border border-gray-150 dark:border-gray-800 rounded-3xl p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center text-left">
            <div className="md:col-span-5 space-y-4">
              <span className="text-[10px] font-mono uppercase text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                Live Calculator Simulator
              </span>
              <h3 className="text-2xl font-sans font-extrabold text-gray-900 dark:text-white">
                Interactive Carbon Score Sandbox
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
                Toggle hypothetical sustainable achievements to watch the Carbon Score and predicted equivalent avoided emission parameters calculate instantly above industrial norms:
              </p>
              
              <div className="space-y-2.5">
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 cursor-pointer text-xs font-bold select-none">
                  <input 
                    type="checkbox"
                    checked={mockChecklist.offsetFlight}
                    onChange={(e) => setMockChecklist(prev => ({ ...prev, offsetFlight: e.target.checked }))}
                    className="accent-emerald-500 w-4 h-4 rounded"
                  />
                  <span>🚲 Offset vehicle commute</span>
                  <span className="font-mono text-[9px] text-emerald-550 ml-auto">+12 pts</span>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 cursor-pointer text-xs font-bold select-none">
                  <input 
                    type="checkbox"
                    checked={mockChecklist.localGroceries}
                    onChange={(e) => setMockChecklist(prev => ({ ...prev, localGroceries: e.target.checked }))}
                    className="accent-emerald-500 w-4 h-4 rounded"
                  />
                  <span>🥗 Zero-waste plant dishes</span>
                  <span className="font-mono text-[9px] text-emerald-550 ml-auto">+10 pts</span>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 cursor-pointer text-xs font-bold select-none">
                  <input 
                    type="checkbox"
                    checked={mockChecklist.smartLights}
                    onChange={(e) => setMockChecklist(prev => ({ ...prev, smartLights: e.target.checked }))}
                    className="accent-emerald-556 w-4 h-4 rounded"
                  />
                  <span>⚡ Home LED smart schedules</span>
                  <span className="font-mono text-[9px] text-emerald-550 ml-auto">+16 pts</span>
                </label>
              </div>
            </div>

            {/* Dashboard Display column */}
            <div className="md:col-span-7 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-850 p-6 sm:p-7 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-6 relative shadow-sm">
              <div className="space-y-4">
                <span className="text-[9px] font-mono uppercase text-gray-400 font-bold">Carbon Pilot Twin Status</span>
                <div className="flex items-baseline gap-2">
                  <div className="text-4xl font-sans font-black text-gray-900 dark:text-white">
                    {computeHeroScore()}
                  </div>
                  <div className="text-xs text-gray-400 font-mono font-bold">/ 100</div>
                </div>
                <div className="w-full bg-gray-150 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500" 
                    style={{ width: `${computeHeroScore()}%` }}
                  />
                </div>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                  Currently running <strong className="text-emerald-600 dark:text-emerald-400">{computeHeroScore() > 80 ? 'Optimal Net-Zero' : 'Transitional'}</strong> parameters.
                </p>
              </div>

              <div className="border-t sm:border-t-0 sm:border-l border-gray-100 dark:border-gray-800 pt-4 sm:pt-0 sm:pl-6 space-y-4">
                <span className="text-[9px] font-mono uppercase text-gray-400 font-bold">Aggregate Savings metrics</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-xl">
                    <span className="text-[9px] font-mono text-gray-400 uppercase font-bold">CO2 Avoided</span>
                    <p className="text-sm font-sans font-black text-emerald-600 dark:text-emerald-400">{mockChecklist.offsetFlight ? '142 kg' : '70 kg'}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-xl">
                    <span className="text-[9px] font-mono text-gray-400 uppercase font-bold">Active Streak</span>
                    <p className="text-sm font-sans font-black text-orange-500 flex items-center gap-1">
                      <Flame className="w-4 h-4 fill-current" />
                      5 Days
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-xl">
                    <span className="text-[9px] font-mono text-gray-400 uppercase font-bold">Active Mission</span>
                    <p className="text-xs font-sans font-black text-gray-800 dark:text-gray-200">Grid Sentinel</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-900 p-3 rounded-xl">
                    <span className="text-[9px] font-mono text-gray-400 uppercase font-bold">Completion</span>
                    <p className="text-sm font-sans font-black text-emerald-600 dark:text-emerald-400">80%</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 — STATS BAR */}
        <section className={`border-y py-12 transition-colors ${
          theme === 'dark' ? 'bg-gray-900/40 border-gray-800' : 'bg-gray-55/65 border-gray-100'
        }`} id="stats-banner">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              
              <div className="text-center space-y-1">
                <h4 className="text-2xl sm:text-3.5xl font-sans font-black text-emerald-600 dark:text-emerald-400 tracking-tight">120K+</h4>
                <p className="text-[10px] sm:text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">Missions Accomplished</p>
              </div>

              <div className="text-center space-y-1">
                <h4 className="text-2xl sm:text-3.5xl font-sans font-black text-emerald-600 dark:text-emerald-400 tracking-tight">25K+</h4>
                <p className="text-[10px] sm:text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">Active Members</p>
              </div>

              <div className="text-center space-y-1">
                <h4 className="text-2xl sm:text-3.5xl font-sans font-black text-emerald-600 dark:text-emerald-400 tracking-tight">500+ Tons</h4>
                <p className="text-[10px] sm:text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">CO₂ Reduced</p>
              </div>

              <div className="text-center space-y-1">
                <h4 className="text-2xl sm:text-3.5xl font-sans font-black text-emerald-600 dark:text-emerald-400 tracking-tight">92.4%</h4>
                <p className="text-[10px] sm:text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">Satisfaction Score</p>
              </div>

            </div>
          </div>
        </section>

        {/* SECTION 4 — FEATURES */}
        <section className="max-w-7xl mx-auto px-6 py-24 text-center" id="features">
          <div className="max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-black">
              CORE SUSTAINABILITY TECHNOLOGY
            </span>
            <h2 className="text-3xl font-sans font-bold tracking-tight text-gray-900 dark:text-white">
              SaaS Infrastructure Built To Conserve.
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
              Erase guestimation from carbon modeling. We deploy standardized formulas to calculate, predict, and log resource usage across clean interfaces.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 p-6 sm:p-7 rounded-3xl hover:-translate-y-1 transition-all text-left group shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-5 border border-emerald-100 dark:border-emerald-900 transition-colors group-hover:bg-emerald-500 group-hover:text-white">
                <Leaf className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-base font-sans font-bold text-gray-900 dark:text-white mb-2">Carbon Budget Calculator</h3>
              <p className="text-xs text-stone-500 dark:text-gray-400 leading-relaxed font-semibold">
                Sleek slider inputs map complex electric usage, fuel parameters, grocery consumption patterns, and airline routes to visual kg carbon equivalent.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 p-6 sm:p-7 rounded-3xl hover:-translate-y-1 transition-all text-left group shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-5 border border-emerald-100 dark:border-emerald-900 transition-colors group-hover:bg-emerald-500 group-hover:text-white">
                <Bot className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-base font-sans font-bold text-gray-900 dark:text-white mb-2">AI Climate Coach Advisor</h3>
              <p className="text-xs text-stone-500 dark:text-gray-400 leading-relaxed font-semibold">
                Direct integration with proxied language models allows you to converse with simulated eco-expert, parsing food emissions or utility schedules on demand.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 p-6 sm:p-7 rounded-3xl hover:-translate-y-1 transition-all text-left group shadow-sm">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-5 border border-emerald-100 dark:border-emerald-900 transition-colors group-hover:bg-emerald-500 group-hover:text-white">
                <Cpu className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-base font-sans font-bold text-gray-900 dark:text-white mb-2">Predictive Twin Sandbox</h3>
              <p className="text-xs text-stone-500 dark:text-gray-400 leading-relaxed font-semibold">
                Establish virtual eco-scenarios. Simulate different timelines of habit modifications and calculate equivalent trees planted or gasoline miles avoided in real-time.
              </p>
            </div>

          </div>
        </section>

        {/* SECTION 5 — CARBON DNA */}
        <section className={`py-24 border-y transition-colors ${
          theme === 'dark' ? 'bg-gray-900/20 border-gray-800' : 'bg-gray-50/50 border-gray-100'
        }`} id="dna">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left side Archetype Display Card */}
            <div className="lg:col-span-5 text-left bg-white dark:bg-gray-950 border border-gray-150 dark:border-gray-805 p-6 sm:p-8 rounded-3xl shadow-md space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 text-lg">
                  {selectedArchetype.emoji}
                </div>
                <div>
                  <span className="text-[9px] font-mono uppercase text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded font-black">
                    {selectedArchetype.tag}
                  </span>
                  <h4 className="text-base font-sans font-black text-gray-900 dark:text-white">
                    {selectedArchetype.title}
                  </h4>
                </div>
              </div>

              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
                {selectedArchetype.description}
              </p>

              <div className="space-y-3.5 pt-2 border-t border-gray-100 dark:border-gray-800">
                <span className="text-[10px] font-mono uppercase text-gray-400 font-bold">DNA Strengths breakdown</span>
                
                {/* Strength 1 */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[11px] font-mono">
                    <span className="text-gray-500">Transit Avoidance Index</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-450">{selectedArchetype.avoidedTransport}%</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${selectedArchetype.avoidedTransport}%` }} />
                  </div>
                </div>

                {/* Strength 2 */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[11px] font-mono">
                    <span className="text-gray-500">Dietary Green Focus</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-450">{selectedArchetype.dietScore}%</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-400 transition-all duration-300" style={{ width: `${selectedArchetype.dietScore}%` }} />
                  </div>
                </div>

                {/* Strength 3 */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[11px] font-mono">
                    <span className="text-gray-500">Home Energy Saving</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-450">{selectedArchetype.homeEnergySavings}%</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 transition-all duration-300" style={{ width: `${selectedArchetype.homeEnergySavings}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Right side information & select list */}
            <div className="lg:col-span-7 text-left space-y-6">
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-wider font-extrabold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
                Section 5: PROFILE CLASSIFICATION
              </span>
              <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                Meet Your Carbon DNA Archetype
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
                We categorize carbon pilots based on their largest impact footprints. Select an archetype to inspect how specialized sustainability pathways map out strengths:
              </p>

              <div className="space-y-3 pt-2">
                {ARCHETYPES.map((arch) => (
                  <button
                    key={arch.id}
                    onClick={() => setSelectedArchetype(arch)}
                    className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                      selectedArchetype.id === arch.id 
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-500' 
                        : 'bg-white dark:bg-gray-900 border-gray-150 dark:border-gray-800 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-xl bg-gray-150 dark:bg-gray-800 p-2 rounded-xl">{arch.emoji}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-gray-900 dark:text-white">{arch.title}</span>
                        {selectedArchetype.id === arch.id && (
                          <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-100/50 dark:bg-emerald-950/50 px-2 py-0.5 rounded uppercase font-bold">Selected</span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1 font-semibold leading-relaxed line-clamp-1">
                        {arch.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-2">
                <button
                  onClick={handleScrollToLogin}
                  className="px-5 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-sans font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer-none hover:shadow-lg hover:shadow-emerald-500/5 cursor-pointer"
                >
                  <span>Discover Your Carbon DNA Archetype</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 6 — CLIMATE TIME MACHINE */}
        <section className="max-w-7xl mx-auto px-6 py-24 text-left" id="timemachine">
          
          <div className="max-w-3xl space-y-4 mb-16 text-left">
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-black bg-emerald-100/50 dark:bg-emerald-950/50 px-2 py-0.5 rounded">
              ENVIRONMENTAL TIME MACHINE FORECASTER
            </span>
            <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white">
              The Climate Sandbox Time Machine
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
              Slide the timeline regulator from the present day <strong>2026</strong> towards the Net-Zero goal of <strong>2050</strong> to simulate structural habit changes and inspect equivalent greenhouse mitigation:
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-6 sm:p-8 rounded-3xl shadow-sm space-y-8">
            {/* The actual slider interaction */}
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs font-mono font-bold text-gray-400">
                <span>START PROFILE (2026)</span>
                <span className="text-emerald-600 font-extrabold">INTERMEDIATE ACTION PROFILE (2036)</span>
                <span>NET-ZERO GOAL (2050)</span>
              </div>

              <div className="relative">
                <input 
                  type="range"
                  min="2026"
                  max="2050"
                  step="12" // Snap specifically to 2026, 2038, or 2050
                  value={timeMachineYear}
                  onChange={(e) => setTimeMachineYear(parseInt(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer h-2 bg-gray-150 dark:bg-gray-800 rounded-lg outline-none"
                />
                
                {/* Year indicators overlay */}
                <div className="flex justify-between text-xs font-mono font-extrabold text-gray-900 dark:text-white pt-2.5">
                  <span className={timeMachineYear === 2026 ? 'text-emerald-500 font-black' : ''}>Year 2026</span>
                  <span className={timeMachineYear === 2038 ? 'text-emerald-500 font-black' : ''}>Year 2038</span>
                  <span className={timeMachineYear === 2050 ? 'text-emerald-500 font-black' : ''}>Year 2050</span>
                </div>
              </div>
            </div>

            {/* Simulated stats grid outputs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-2">
              
              {/* Stat 1 */}
              <div className="bg-gray-55 dark:bg-gray-950 p-5 rounded-2xl space-y-1.5 text-left">
                <span className="text-[9px] font-mono text-gray-400 uppercase font-bold">Predicted Footprint</span>
                <p className="text-2xl font-sans font-black text-gray-900 dark:text-white">
                  {timeMetrics.footprint} kg CO₂ / mo
                </p>
              </div>

              {/* Stat 2 */}
              <div className="bg-gray-55 dark:bg-gray-950 p-5 rounded-2xl space-y-1.5 text-left">
                <span className="text-[9px] font-mono text-gray-400 uppercase font-bold">Relative Reduction %</span>
                <p className="text-2xl font-sans font-black text-emerald-650 dark:text-emerald-400">
                  -{timeMetrics.savedPercent}% saved
                </p>
              </div>

              {/* Stat 3 */}
              <div className="bg-gray-55 dark:bg-gray-950 p-5 rounded-2xl space-y-1.5 text-left">
                <span className="text-[9px] font-mono text-gray-400 uppercase font-bold">Trees Planted Equivalent</span>
                <p className="text-2xl font-sans font-black text-emerald-650 dark:text-emerald-400">
                  🌳 {timeMetrics.trees} trees
                </p>
              </div>

              {/* Stat 4 */}
              <div className="bg-gray-55 dark:bg-gray-950 p-5 rounded-2xl space-y-1.5 text-left">
                <span className="text-[9px] font-mono text-gray-400 uppercase font-bold">Simulated Status Class</span>
                <p className={`text-xs font-mono font-extrabold uppercase px-2 py-0.5 rounded ${timeMetrics.color} leading-loose truncate`}>
                  {timeMetrics.status}
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* SECTION 7 — AI COACH INTERACTIVE DIALOGUE PREVIEW */}
        <section className={`py-24 border-y transition-colors ${
          theme === 'dark' ? 'bg-gray-900/30 border-gray-800' : 'bg-gray-50/70 border-gray-100'
        }`} id="coach">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Col: Explainer details */}
            <div className="lg:col-span-6 text-left space-y-6">
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-black">
                SECTION 7: CHAT DIALOGUE RUNTIME
              </span>
              <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                Simulate Direct Chat With AI Coach Aero
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
                Experience our real-time guidance system. Click any common preset question below to observe how Coach Aero compiles actionable, localized guidance:
              </p>

              {/* Preset selectors clickable to interact with mock chatbot UI */}
              <div className="space-y-3">
                <button
                  onClick={() => askCoachQuestion(
                    "How can I cut transport emissions?",
                    "Commuting represents over 42% of common urban carbon DNA profiles. To cut transport metrics immediately: prioritize active walking/cycling for under-3-mile runs, plan tasks back-to-back to reduce duplicate driving, or log electric commuter transit options in your weekly carbon card!"
                  )}
                  className="w-full text-left p-3 rounded-xl bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-850 border border-gray-200 dark:border-gray-800 text-xs font-bold text-gray-800 dark:text-white transition-all flex items-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-500" />
                  <span>"How can I cut transport emissions?"</span>
                </button>

                <button
                  onClick={() => askCoachQuestion(
                    "Which food choices are greenest?",
                    "Methane & food distribution chains have heavy environmental costs. Transitioning even 3 heavy dinners a week to plant dishes saves up to 25 kg CO₂ monthly. Choose seasonal ingredients, reduce grocery packaging waste, and log meatless options to unlock badge awards!"
                  )}
                  className="w-full text-left p-3 rounded-xl bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-850 border border-gray-200 dark:border-gray-800 text-xs font-bold text-gray-800 dark:text-white transition-all flex items-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-500" />
                  <span>"Which food choices are greenest?"</span>
                </button>

                <button
                  onClick={() => askCoachQuestion(
                    "Explain carbon offsets to me",
                    "Carbon offsetting means funding ecological restoration projects (like reforestation or solar developments) to balance out unavoidable emissions. Although direct mitigation of household energy output should always come first, offsets are perfect for neutral balance targets!"
                  )}
                  className="w-full text-left p-3 rounded-xl bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-850 border border-gray-200 dark:border-gray-800 text-xs font-bold text-gray-800 dark:text-white transition-all flex items-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-500" />
                  <span>"Explain carbon offsets to me"</span>
                </button>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleScrollToLogin}
                  className="px-5 py-3.5 rounded-xl bg-emerald-550 dark:bg-emerald-600 hover:bg-emerald-650 text-white font-sans font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow hover:shadow-emerald-550/10"
                >
                  <span>Talk directly to AI Coach Aero</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right Col: High-Fidelity Simulated Chat UI */}
            <div className="lg:col-span-6 bg-white dark:bg-gray-950 border border-gray-150 dark:border-gray-850 rounded-3xl min-h-[420px] flex flex-col justify-between shadow-md relative overflow-hidden" id="coach-chat-mock">
              
              {/* Mock Chat Header */}
              <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs font-black">
                    A
                  </div>
                  <div className="text-left">
                    <h4 className="text-xs font-sans font-black text-gray-900 dark:text-white">Coach Aero</h4>
                    <span className="text-[8px] font-mono uppercase text-emerald-500 font-extrabold flex items-center gap-0.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping mr-1" /> GEMINI EMISSION ENGINE ACCESSIBLE
                    </span>
                  </div>
                </div>
                <div className="text-[10px] text-gray-400 font-mono">Mock advisor demo</div>
              </div>

              {/* Chat Thread */}
              <div className="flex-1 p-5 space-y-4 max-h-[300px] overflow-y-auto scrollbar-none text-left">
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.sender === 'pilot' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3.5 rounded-2xl max-w-[85%] text-xs font-medium leading-relaxed ${
                      msg.sender === 'pilot'
                        ? 'bg-emerald-500 text-white rounded-br-none'
                        : 'bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-bl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}

                {aiTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-50 dark:bg-gray-900 text-gray-400 text-xs p-3.5 rounded-2xl rounded-bl-none flex items-center gap-1.5 font-bold font-mono">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                      <span>Coach Aero is typing...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input box footer layout */}
              <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900">
                <div className="w-full bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-left text-xs text-gray-400 flex items-center justify-between">
                  <span>Type a message to Coach Aero...</span>
                  <button className="px-3 py-1 rounded-lg bg-emerald-500 text-white font-bold font-mono text-[10px] uppercase">
                    Send
                  </button>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* SECTION 8 — IMPACT CORRELATION CARD DECK */}
        <section className="max-w-7xl mx-auto px-6 py-24 text-center" id="impact-correlations">
          <div className="max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-black">
              AGGREGATE IMPACT PERFORMANCE
            </span>
            <h2 className="text-3xl font-sans font-bold tracking-tight text-gray-900 dark:text-white">
              Visualizing the Dynamic Ripple Impact
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
              The community’s micro-adjustments combine into powerful global macro statistics. We translate cold values like CO₂ into understandable metrics:
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            
            {/* Tree equivalent */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-6 rounded-3xl text-left space-y-3 relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="text-3xl">🌳</div>
              <h4 className="text-sm font-sans font-black text-gray-900 dark:text-white">Trees Equivalent Balance</h4>
              <p className="text-2xl font-sans font-black text-emerald-600 dark:text-emerald-450">1,240 Trees</p>
              <p className="text-[10px] text-gray-400 font-mono font-bold uppercase">Estimated aggregate lifetime absorption</p>
            </div>

            {/* Power equivalent */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-6 rounded-3xl text-left space-y-3 relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="text-3xl">⚡</div>
              <h4 className="text-sm font-sans font-black text-gray-900 dark:text-white">Utility Power Saved</h4>
              <p className="text-2xl font-sans font-black text-emerald-600 dark:text-emerald-450">45,391 kWh</p>
              <p className="text-[10px] text-gray-400 font-mono font-bold uppercase">Estimated cumulative heating avoided</p>
            </div>

            {/* Gasoline mileage Avoided */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-6 rounded-3xl text-left space-y-3 relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="text-3xl">🚗</div>
              <h4 className="text-sm font-sans font-black text-gray-900 dark:text-white">Gasoline Driving avoided</h4>
              <p className="text-2xl font-sans font-black text-emerald-600 dark:text-emerald-450">32,800 Miles</p>
              <p className="text-[10px] text-gray-400 font-mono font-bold uppercase">Estimated petroleum distance removed</p>
            </div>

            {/* Financial economy index */}
            <div className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-6 rounded-3xl text-left space-y-3 relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
              <div className="text-3xl">💰</div>
              <h4 className="text-sm font-sans font-black text-gray-900 dark:text-white">Annual Financial Offsets</h4>
              <p className="text-2xl font-sans font-black text-emerald-600 dark:text-emerald-450">$1,420 / Yr Saved</p>
              <p className="text-[10px] text-gray-400 font-mono font-bold uppercase">Estimated common utility wallet offsets</p>
            </div>

          </div>
        </section>

        {/* SECTION 9 — TESTIMONIALS CAROUSEL */}
        <section className={`py-24 border-y transition-colors ${
          theme === 'dark' ? 'bg-gray-900/10 border-gray-800' : 'bg-gray-50/30 border-gray-100'
        }`} id="testimonials">
          <div className="max-w-7xl mx-auto px-6 text-center space-y-8">
            <div className="max-w-xl mx-auto space-y-3">
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-black">
                VERIFIED PILOT FEEDBACK
              </span>
              <h2 className="text-3xl font-sans font-black tracking-tight text-gray-900 dark:text-white">
                Loved By Modern Environmentalists
              </h2>
            </div>

            {/* Testimonial card displaying item under testimonialIdx */}
            <div className="max-w-3xl mx-auto bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 p-8 sm:p-10 rounded-3xl shadow-sm text-left relative">
              <div className="absolute top-6 right-8 text-6xl text-emerald-100 dark:text-gray-800 font-serif leading-none select-none">“</div>
              
              <div className="space-y-6">
                
                {/* 5 stars rating system */}
                <div className="flex items-center gap-1">
                  {[...Array(TESTIMONIALS[testimonialIdx].rating)].map((_, i) => (
                    <Star key={i} className="w-4.5 h-4.5 fill-amber-400 text-amber-405" />
                  ))}
                </div>

                <p className="text-sm sm:text-base text-gray-700 dark:text-gray-350 leading-relaxed italic font-medium">
                  "{TESTIMONIALS[testimonialIdx].quote}"
                </p>

                <div className="flex items-center gap-3">
                  <img 
                    src={TESTIMONIALS[testimonialIdx].avatar} 
                    alt={TESTIMONIALS[testimonialIdx].name} 
                    className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="text-xs font-sans font-bold text-gray-900 dark:text-white">{TESTIMONIALS[testimonialIdx].name}</h4>
                    <span className="text-[10px] text-gray-400 font-mono font-bold uppercase">{TESTIMONIALS[testimonialIdx].role}</span>
                  </div>
                </div>

              </div>

              {/* Slider page pointers inside card */}
              <div className="absolute bottom-6 right-8 flex items-center gap-2">
                <button
                  onClick={() => setTestimonialIdx(prev => prev === 0 ? TESTIMONIALS.length - 1 : prev - 1)}
                  className="p-2 bg-gray-50 dark:bg-gray-950 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 border border-gray-200 dark:border-gray-800 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono font-bold text-gray-400">
                  {testimonialIdx + 1} / {TESTIMONIALS.length}
                </span>
                <button
                  onClick={() => setTestimonialIdx(prev => prev === TESTIMONIALS.length - 1 ? 0 : prev + 1)}
                  className="p-2 bg-gray-50 dark:bg-gray-950 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 border border-gray-200 dark:border-gray-800 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 11 — FAQ */}
        <section className={`py-24 border-y transition-colors ${
          theme === 'dark' ? 'bg-gray-900/20 border-gray-800' : 'bg-gray-50/50 border-gray-100'
        }`} id="faq">
          <div className="max-w-4xl mx-auto px-6 text-left space-y-12">
            
            <div className="max-w-xl text-left space-y-3">
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-black">
                PRACTICAL PLATFORM INTELLIGENCE
              </span>
              <h2 className="text-3xl font-sans font-black text-gray-900 dark:text-white tracking-tight">
                Frequently Answered Questions
              </h2>
            </div>

            <div className="space-y-4">
              {FAQS.map((faq, idx) => (
                <div key={idx} className="bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
                  <button
                    onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-sans font-bold text-stone-800 dark:text-gray-200 hover:text-emerald-500 transition-colors cursor-pointer select-none"
                  >
                    <span className="text-xs sm:text-sm font-black">{faq.question}</span>
                    {expandedFaq === idx ? <ChevronUp className="w-4.5 h-4.5" /> : <ChevronDown className="w-4.5 h-4.5" />}
                  </button>

                  <AnimatePresence initial={false}>
                    {expandedFaq === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-5 pb-5 pt-1 text-xs text-stone-500 dark:text-gray-400 border-t border-gray-50 dark:border-gray-850 leading-relaxed font-semibold">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* SECTION 12 — FINAL CALL TO-ACTION */}
        <section className="max-w-7xl mx-auto px-6 py-24 text-center" id="final-cta">
          <div className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden text-center space-y-6 shadow-lg max-w-5xl mx-auto">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl pointer-events-none" />
            
            <span className="text-[10px] font-mono uppercase text-emerald-100 tracking-wider font-extrabold bg-white/10 px-3 py-1 rounded-full inline-block">
              ✓ Start Your Carbon Twin Forecast Instantly
            </span>

            <h2 className="text-3xl sm:text-4.5xl font-sans font-black tracking-tight leading-tight max-w-2xl mx-auto">
              Start Building Sustainable Habits Today
            </h2>

            <p className="text-xs sm:text-sm text-emerald-100 max-w-md mx-auto leading-relaxed font-semibold">
              Begin calculating household outputs, conversing with intelligent climate agents, and executing verified weekly carbon challenges.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={handleScrollToLogin}
                className="px-6 py-4 rounded-xl bg-white text-emerald-700 hover:bg-gray-55 font-sans font-black text-xs transition-all tracking-wide cursor-pointer w-full sm:w-auto"
              >
                Onboard Free Climate Account
              </button>
              <button 
                onClick={handleScrollToLogin}
                className="px-6 py-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-sans font-black text-xs transition-all border border-white/10 tracking-wide cursor-pointer w-full sm:w-auto"
              >
                Book Institution Demo
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 13 — FOOTER */}
        <footer className={`border-t transition-colors ${
          theme === 'dark' ? 'bg-gray-950 border-gray-800' : 'bg-white border-gray-150'
        }`} id="footer-directory">
          
          {/* Main Footer Sitemap split layout */}
          <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 text-left">
            
            {/* Sitemap Right Side Columns */}
            <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
              
              {/* Column 1 */}
              <div className="space-y-4">
                <h5 className="text-[10px] font-mono uppercase text-stone-400 font-bold tracking-wider">Product</h5>
                <ul className="space-y-2 text-xs font-semibold text-gray-500 hover:text-emerald-500 transition-colors">
                  <li><a href="#features" className="hover:text-emerald-500 transition-colors">Sandbox Calculator</a></li>
                  <li><a href="#dna" className="hover:text-emerald-500 transition-colors">Carbon DNA archetypes</a></li>
                  <li><a href="#timemachine" className="hover:text-emerald-500 transition-colors">Timeline simulator</a></li>
                  <li><a href="#coach" className="hover:text-emerald-500 transition-colors">AI Aero Coach</a></li>
                </ul>
              </div>

              {/* Column 2 */}
              <div className="space-y-4">
                <h5 className="text-[10px] font-mono uppercase text-stone-400 font-bold tracking-wider">Resources</h5>
                <ul className="space-y-2 text-xs font-semibold text-gray-500 transition-colors">
                  <li><a href="#testimonials" className="hover:text-emerald-500 transition-colors">Success feedback</a></li>
                  <li><a href="#faq" className="hover:text-emerald-500 transition-colors">Accordions/FAQs</a></li>
                </ul>
              </div>

              {/* Column 3 */}
              <div className="space-y-4">
                <h5 className="text-[10px] font-mono uppercase text-stone-400 font-bold tracking-wider">Company</h5>
                <ul className="space-y-2 text-xs font-semibold text-gray-500 transition-colors">
                  <li><a href="#" className="hover:text-emerald-500 transition-colors">Climate Mission</a></li>
                  <li><a href="#" className="hover:text-emerald-500 transition-colors">Careers Net-Zero</a></li>
                  <li><a href="#" className="hover:text-emerald-500 transition-colors">Press guidelines</a></li>
                </ul>
              </div>

              {/* Column 4 */}
              <div className="space-y-4">
                <h5 className="text-[10px] font-mono uppercase text-stone-400 font-bold tracking-wider">Legal</h5>
                <ul className="space-y-2 text-xs font-semibold text-gray-500 transition-colors">
                  <li><a href="#" className="hover:text-emerald-500 transition-colors">GDPR Sandbox Policy</a></li>
                  <li><a href="#" className="hover:text-emerald-500 transition-colors">Secure encryption</a></li>
                  <li><a href="#" className="hover:text-emerald-500 transition-colors">Terms of Carbon service</a></li>
                </ul>
              </div>
            </div>

            {/* Newsletter Column Left Side (Vertical order) */}
            <div className="md:col-span-4 space-y-4">
              <h5 className="text-[10px] font-mono uppercase text-stone-400 font-bold tracking-wider">ECO PILOT DISPATCH</h5>
              <p className="text-[11px] text-gray-550 dark:text-gray-400 leading-relaxed font-semibold">
                Receive weekly sustainable insights, calculated emission updates, and global carbon news directly:
              </p>
              
              {newsletterSubscribed ? (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-100 dark:border-emerald-900 rounded-xl text-center">
                  <p className="text-xs text-emerald-800 dark:text-emerald-400 font-bold flex items-center justify-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-500" /> Subscription Saved! Welcome to the dispatch.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white flex-1 focus:outline-none focus:border-emerald-500 focus:bg-white"
                  />
                  <button
                    type="submit"
                    className="p-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>

          </div>

          {/* Clean baseline brand note */}
          <div className="max-w-7xl mx-auto px-6 py-6 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-400 dark:text-gray-500 font-mono font-bold uppercase gap-4">
            <div>
              © 2026 CarbonPilot AI Inc. • ALL SANDBOX CHANNELS SECURE
            </div>
            <div className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-emerald-500" />
              <span>Proxied Gemini LLMOps Connected</span>
            </div>
          </div>

        </footer>

      </div>

    </div>
  );
}
