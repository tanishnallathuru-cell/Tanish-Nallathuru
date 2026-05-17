import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { StepLog, FoodLog, SleepLog, OperationType } from '../types';
import { handleFirestoreError } from '../lib/error-handler';
import { Sparkles, Activity, Utensils, Moon, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface DashboardProps {
  onTabChange: (tab: string) => void;
  onShowPlans: () => void;
}

export function Dashboard({ onTabChange, onShowPlans }: DashboardProps) {
  const { user, profile } = useAuth();
  const [steps, setSteps] = useState<StepLog | null>(null);
  const [food, setFood] = useState<FoodLog[]>([]);
  const [sleep, setSleep] = useState<SleepLog | null>(null);
  const [insights, setInsights] = useState<string | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  useEffect(() => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];

    const stepsQ = query(collection(db, `users/${user.uid}/steps`), orderBy('date', 'desc'), limit(1));
    const foodQ = query(collection(db, `users/${user.uid}/food`), where('date', '==', today));
    const sleepQ = query(collection(db, `users/${user.uid}/sleep`), orderBy('date', 'desc'), limit(1));

    const unsubscribeSteps = onSnapshot(stepsQ, (snap) => {
      if (!snap.empty) setSteps(snap.docs[0].data() as StepLog);
    });

    const unsubscribeFood = onSnapshot(foodQ, (snap) => {
      setFood(snap.docs.map(doc => doc.data() as FoodLog));
    });

    const unsubscribeSleep = onSnapshot(sleepQ, (snap) => {
      if (!snap.empty) setSleep(snap.docs[0].data() as SleepLog);
    });

    return () => {
      unsubscribeSteps();
      unsubscribeFood();
      unsubscribeSleep();
    };
  }, [user]);

  const generateInsights = async () => {
    if (!user) return;
    setLoadingInsights(true);
    try {
      const res = await fetch('/api/gemini/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          healthData: {
            steps,
            food,
            sleep,
            goals: profile?.goals
          }
        })
      });
      const data = await res.json();
      setInsights(data.insights);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleGenerateInsights = () => {
    if (profile?.subscriptionStatus !== 'pro') {
      onShowPlans();
      return;
    }
    generateInsights();
  };

  const totalCals = food.reduce((acc, log) => acc + log.foodItems.reduce((a, b) => a + b.calories, 0), 0);

  return (
    <div className="space-y-10">
      <header className="flex items-end justify-between px-2">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-natural-muted">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
            {profile?.subscriptionStatus === 'free' ? (
              <button 
                onClick={onShowPlans}
                className="text-[8px] bg-natural-olive/10 text-natural-olive px-2 py-0.5 rounded-full font-black uppercase tracking-widest border border-natural-olive/20"
              >
                Free Trial
              </button>
            ) : (
              <span className="text-[8px] bg-natural-terracotta text-white px-2 py-0.5 rounded-full font-black uppercase tracking-widest">PRO</span>
            )}
          </div>
          <h1 className="text-5xl font-serif font-medium text-natural-ink-dark leading-none">
            Welcome back, <span className="italic">{profile?.displayName.split(' ')[0]}.</span>
          </h1>
        </div>
        <button 
          onClick={handleGenerateInsights}
          disabled={loadingInsights}
          className={cn(
            "flex items-center gap-2 py-2.5 px-5 rounded-[20px] shadow-lg hover:scale-105 active:scale-95 transition-all text-xs font-bold disabled:opacity-50 tracking-wider relative overflow-hidden group",
            profile?.subscriptionStatus === 'pro' 
              ? "bg-natural-olive text-white shadow-natural-olive/20" 
              : "bg-natural-ink-dark text-white shadow-natural-ink-dark/20"
          )}
        >
          {profile?.subscriptionStatus !== 'pro' && (
            <div className="absolute top-0 right-0 p-1 opacity-20">
              <Sparkles className="w-8 h-8" />
            </div>
          )}
          <Sparkles className={cn("w-3.5 h-3.5", loadingInsights && "animate-pulse")} />
          {loadingInsights ? "ANALYZING..." : "GET AI INSIGHTS"}
        </button>
      </header>

      {insights && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-natural-card-alt border border-natural-line-light p-8 rounded-[32px] relative overflow-hidden shadow-sm"
        >
          <div className="absolute -top-4 -right-4 p-4 opacity-[0.03]">
            <Sparkles className="w-32 h-32 text-natural-olive" />
          </div>
          <h3 className="text-natural-olive font-serif text-xl font-bold mb-3 flex items-center gap-2 italic">
            Personalized Guidance
          </h3>
          <div className="text-natural-ink/80 text-sm leading-relaxed whitespace-pre-wrap font-medium">
            {insights}
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <SummaryCard 
          icon={<Activity className="w-5 h-5" />}
          label="Activity"
          value={`${steps?.count || 0}`}
          unit="steps"
          progress={(steps?.count || 0) / (profile?.goals.steps || 10000) * 100}
          color="bg-natural-olive"
          onClick={() => onTabChange('steps')}
        />
        <SummaryCard 
          icon={<Utensils className="w-5 h-5" />}
          label="Nutrition"
          value={`${totalCals}`}
          unit="kcal"
          progress={totalCals / (profile?.goals.calories || 2000) * 100}
          color="bg-natural-terracotta"
          onClick={() => onTabChange('food')}
        />
        <SummaryCard 
          icon={<Moon className="w-5 h-5" />}
          label="Rest"
          value={`${((sleep?.durationMinutes || 0) / 60).toFixed(1)}`}
          unit="hours"
          progress={(sleep?.durationMinutes || 0) / ((profile?.goals.sleepHours || 8) * 60) * 100}
          color="bg-natural-ink-dark"
          onClick={() => onTabChange('sleep')}
        />
      </div>

      <div className="bg-natural-card p-8 rounded-[32px] shadow-sm border border-natural-line">
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-serif text-2xl font-bold">Health Vitals</h3>
          <button className="text-natural-olive text-[10px] font-black tracking-widest uppercase flex items-center gap-2 hover:gap-3 transition-all">
            Full History <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="space-y-8">
          <HealthRow label="Hydration" current={food.reduce((a, b) => a + b.waterIntakeMl, 0)} goal={profile?.goals.water || 2000} unit="ml" color="bg-natural-sage" />
          <HealthRow label="Protein" current={food.reduce((acc, log) => acc + log.foodItems.reduce((a, b) => a + b.protein, 0), 0)} goal={100} unit="g" color="bg-natural-tan" />
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ icon, label, value, unit, progress, color, onClick }: any) {
  return (
    <motion.div 
      whileHover={{ y: -8, shadow: "0 20px 40px rgba(0,0,0,0.05)" }}
      onClick={onClick}
      className="bg-natural-card p-8 rounded-[32px] shadow-sm border border-natural-line cursor-pointer group transition-all duration-500"
    >
      <div className="flex items-center justify-between mb-8">
        <div className={cn("w-12 h-12 rounded-2xl text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-500", color)}>
          {icon}
        </div>
        <ArrowRight className="w-5 h-5 text-natural-line group-hover:text-natural-olive group-hover:translate-x-1 transition-all" />
      </div>
      <div>
        <p className="text-[10px] text-natural-muted font-black uppercase tracking-widest mb-1">{label}</p>
        <div className="flex items-baseline gap-2">
          <h3 className="text-4xl font-serif font-bold text-natural-ink-dark">{parseFloat(value).toLocaleString()}</h3>
          <span className="text-[10px] text-natural-muted uppercase font-bold tracking-tighter">{unit}</span>
        </div>
      </div>
      <div className="mt-8 h-1.5 w-full bg-natural-line-light rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress, 100)}%` }}
          transition={{ duration: 1, ease: "circOut" }}
          className={cn("h-full rounded-full", color)}
        />
      </div>
    </motion.div>
  );
}

function HealthRow({ label, current, goal, unit, color }: any) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-bold uppercase tracking-widest text-natural-ink/70">{label}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-sm font-serif font-bold">{current}</span>
          <span className="text-[10px] text-natural-muted uppercase font-medium">/ {goal} {unit}</span>
        </div>
      </div>
      <div className="h-2 w-full bg-natural-line-light rounded-full overflow-hidden">
        <div className={cn("h-full rounded-full transition-all duration-1000", color)} style={{ width: `${Math.min((current / goal) * 100, 100)}%` }} />
      </div>
    </div>
  );
}

import { cn } from '../lib/utils';
