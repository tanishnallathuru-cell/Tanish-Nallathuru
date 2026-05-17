import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { Dashboard } from './components/Dashboard';
import { StepTracker } from './components/StepTracker';
import { FoodTracker } from './components/FoodTracker';
import { SleepTracker } from './components/SleepTracker';
import { Settings } from './components/Settings';
import { Leaderboard } from './components/Leaderboard';
import { Paywall } from './components/Paywall';
import { Layout, User, Activity, Utensils, Moon, LogIn, HeartPulse, Settings as SettingsIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import React from 'react';

export default function App() {
  const { user, profile, loading, loginWithGoogle, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showPlans, setShowPlans] = useState(false);

  const isTrialExpired = () => {
    if (!profile) return false;
    if (profile.subscriptionStatus === 'pro') return false;
    
    const startDate = new Date(profile.trialStartDate).getTime();
    const now = new Date().getTime();
    const diffDays = (now - startDate) / (1000 * 60 * 60 * 24);
    
    return diffDays > 5;
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-natural-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-natural-olive border-t-transparent rounded-full animate-spin" />
          <p className="text-natural-muted font-serif italic animate-pulse">Vitality Health</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-natural-bg overflow-x-hidden">
        {/* Navigation */}
        <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-natural-olive rounded-xl flex items-center justify-center text-white">
              <HeartPulse className="w-6 h-6" />
            </div>
            <span className="font-serif text-2xl font-bold text-natural-ink-dark italic">Vitality</span>
          </div>
          <button 
            onClick={loginWithGoogle}
            className="text-[10px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-olive transition-colors"
          >
            Sign In
          </button>
        </nav>

        {/* Hero Section */}
        <section className="max-w-4xl mx-auto px-6 pt-16 pb-24 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-serif font-medium text-natural-ink-dark leading-[1.1] mb-8 tracking-tight">
              A Refined Approach to <br/>
              <span className="italic text-natural-olive">Personal Wellness.</span>
            </h1>
            <p className="text-natural-muted text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-12">
              Boutique health tracking designed for the intentional. Monitor your movement, nourishment, and rest through an elegant interface designed to inspire.
            </p>
            <button 
              onClick={loginWithGoogle}
              className="bg-natural-ink-dark text-white px-10 py-5 rounded-2xl font-bold uppercase tracking-[0.2em] text-xs shadow-2xl shadow-natural-ink-dark/20 hover:scale-105 active:scale-95 transition-all"
            >
              Start Your Free Trial
            </button>
          </motion.div>
        </section>

        {/* Pricing Section */}
        <section className="bg-natural-card-alt border-y border-natural-line py-24 px-6">
          <div className="max-w-5xl mx-auto">
            <header className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-serif font-medium text-natural-ink-dark mb-4 italic">Experience Vitality</h2>
              <p className="text-natural-muted font-medium uppercase tracking-[0.2em] text-[10px]">Curated Membership Tiers</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              {/* Free Plan */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="bg-natural-card p-10 rounded-[40px] border border-natural-line shadow-sm flex flex-col"
              >
                <h3 className="text-xl font-serif font-bold mb-2">The Introductory Trial</h3>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-3xl font-serif font-bold">$0</span>
                  <span className="text-[10px] text-natural-muted uppercase font-black tracking-widest">/ first 5 days</span>
                </div>
                <ul className="space-y-4 mb-10 flex-1">
                  <LandingFeature text="Full Access for 5 Days" />
                  <LandingFeature text="Movement Tracking" />
                  <LandingFeature text="Nourishment Logger" />
                  <LandingFeature text="Sleep Quality Vitals" />
                </ul>
                <div className="pt-4 text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-natural-muted italic">Explore the sanctuary</p>
                </div>
              </motion.div>

              {/* Pro Plan */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-natural-olive p-10 rounded-[40px] shadow-2xl shadow-natural-olive/30 text-white flex flex-col relative overflow-hidden"
              >
                <div className="absolute -top-6 -right-6 opacity-10">
                  <HeartPulse className="w-32 h-32" />
                </div>
                <h3 className="text-xl font-serif font-bold mb-2 italic">Pro Experience</h3>
                <div className="flex items-baseline gap-2 mb-8">
                  <span className="text-4xl font-serif font-bold">$5</span>
                  <span className="text-[10px] opacity-70 uppercase font-black tracking-widest">/ ₹470 month</span>
                </div>
                <ul className="space-y-4 mb-10 flex-1">
                  <LandingFeature text="Eternal Access" light />
                  <LandingFeature text="Precision AI Insights" light />
                  <LandingFeature text="Advanced Macro Analysis" light />
                  <LandingFeature text="Rest Restoration Protocols" light />
                  <LandingFeature text="Priority Feature Boutique" light />
                </ul>
                <button 
                  onClick={loginWithGoogle}
                  className="w-full bg-white text-natural-olive py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-natural-card-alt transition-all"
                >
                  Join Pro Community
                </button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-24 px-6 text-center">
          <div className="flex flex-col items-center gap-8">
            <button 
              onClick={loginWithGoogle}
              className="flex items-center justify-center gap-3 bg-natural-card text-natural-ink-dark font-bold py-4 px-8 rounded-2xl shadow-sm hover:shadow-md transition-all border border-natural-line"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
              Start Your Free Trial Now
            </button>
            <p className="max-w-sm text-natural-muted text-sm italic font-serif">
              "Health is a quiet pursuit of balance. Let us help you find yours."
            </p>
            <div className="text-[9px] text-natural-muted uppercase tracking-[0.4em] font-bold mt-8">
              Vitality Health • Boutique Wellness • Aesthetic Vitality
            </div>
          </div>
        </footer>
      </div>
    );
  }

  if ((isTrialExpired() && profile) || (showPlans && profile)) {
    return (
      <Paywall 
        profile={profile} 
        onClose={!isTrialExpired() ? () => setShowPlans(false) : undefined} 
      />
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard onTabChange={setActiveTab} onShowPlans={() => setShowPlans(true)} />;
      case 'steps': return <StepTracker />;
      case 'food': return <FoodTracker />;
      case 'sleep': return <SleepTracker />;
      case 'settings': return <Settings onShowPlans={() => setShowPlans(true)} onShowLeaderboard={() => setActiveTab('leaderboard')} />;
      case 'leaderboard': return <Leaderboard />;
      default: return <Dashboard onTabChange={setActiveTab} onShowPlans={() => setShowPlans(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-natural-bg text-natural-ink selection:bg-natural-olive/10">
      <main className="max-w-5xl mx-auto p-6 pb-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          >
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-6 left-6 right-6 bg-natural-card/80 backdrop-blur-xl border border-natural-line px-8 py-3 flex items-center justify-between z-40 max-w-lg mx-auto rounded-[32px] shadow-lg shadow-black/5">
        <NavButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<Layout />} label="Home" />
        <NavButton active={activeTab === 'steps'} onClick={() => setActiveTab('steps')} icon={<Activity />} label="Activity" />
        <NavButton active={activeTab === 'food'} onClick={() => setActiveTab('food')} icon={<Utensils />} label="Diet" />
        <NavButton active={activeTab === 'sleep'} onClick={() => setActiveTab('sleep')} icon={<Moon />} label="Rest" />
        <NavButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<User />} label="Profile" />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all duration-500 group",
        active ? "text-natural-olive" : "text-natural-muted hover:text-natural-ink"
      )}
    >
      <div className={cn("p-2 rounded-2xl transition-all duration-500", active && "bg-natural-olive/10")}>
        {React.cloneElement(icon, { className: "w-5 h-5" })}
      </div>
      <span className={cn("text-[9px] font-bold uppercase tracking-widest transition-all duration-500", active ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1")}>{label}</span>
      {active && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-natural-olive rounded-full mt-0.5" />}
    </button>
  );
}

function LandingFeature({ text, light = false }: { text: string; light?: boolean }) {
  return (
    <li className={cn(
      "flex items-center gap-3 text-sm font-medium",
      light ? "text-white/80" : "text-natural-ink/70"
    )}>
      <div className={cn(
        "w-5 h-5 rounded-full flex items-center justify-center translate-y-[1px]",
        light ? "bg-white/20" : "bg-natural-olive/10 text-natural-olive"
      )}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-2.5 h-2.5">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>
      {text}
    </li>
  );
}
