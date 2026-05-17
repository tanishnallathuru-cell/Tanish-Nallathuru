import React from 'react';
import { motion } from 'motion/react';
import { Check, Crown, ShieldCheck, Zap, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { db } from '../lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { UserProfile } from '../types';

interface PaywallProps {
  profile: UserProfile;
  onClose?: () => void;
}

export function Paywall({ profile, onClose }: PaywallProps) {
  const setSubscription = async (status: 'free' | 'pro') => {
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        subscriptionStatus: status
      });
    } catch (error) {
      console.error('Error updating subscription:', error);
    }
  };

  const trialDaysLeft = Math.max(0, 5 - Math.floor((new Date().getTime() - new Date(profile.trialStartDate).getTime()) / (1000 * 60 * 60 * 24)));
  const isPro = profile.subscriptionStatus === 'pro';

  return (
    <div className="fixed inset-0 bg-natural-bg z-[100] flex flex-col items-center justify-center p-6 overflow-y-auto">
      <div className="max-w-4xl w-full">
        <header className="text-center mb-12 relative">
          {onClose && (
            <button 
              onClick={onClose}
              className="absolute -top-12 right-0 text-[10px] font-black uppercase tracking-widest text-natural-muted hover:text-natural-ink transition-colors"
            >
              [ Return to Sanctuary ]
            </button>
          )}
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-natural-olive rounded-[20px] flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-natural-olive/20"
          >
            <Crown className="w-8 h-8" />
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-serif font-medium text-natural-ink-dark mb-4">
            Curate Your <span className="italic">Vitality Experience.</span>
          </h2>
          <p className="text-natural-muted max-w-lg mx-auto">
            {isPro 
              ? "You are currently enjoying the Pro Experience. Manage your subscription or switch back to trial mode."
              : trialDaysLeft > 0 
                ? `You have ${trialDaysLeft} days left in your trial. Upgrade to unlock the full potential of your wellness journey.`
                : "Your trial has concluded. Join our boutique community to continue your pursuit of health."}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* Free Plan */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "bg-natural-card border p-8 rounded-[32px] shadow-sm relative overflow-hidden transition-all duration-500",
              !isPro ? "border-natural-olive ring-1 ring-natural-olive/20" : "border-natural-line"
            )}
          >
            {!isPro && (
              <div className="absolute top-4 right-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-white bg-natural-olive px-3 py-1 rounded-full">Current</span>
              </div>
            )}
            <h3 className="text-xl font-serif font-bold mb-2">Free Plan</h3>
            <div className="flex items-baseline gap-1 mb-8">
              <span className="text-3xl font-serif font-bold">$0</span>
              <span className="text-[10px] text-natural-muted uppercase font-black tracking-widest">/ month</span>
            </div>
            
            <ul className="space-y-4 mb-8">
              <FeatureItem text="Basic Activity Tracking" />
              <FeatureItem text="Nourishment Logger" />
              <FeatureItem text="Sleep Insights" />
              <FeatureItem text="Limited AI Analysis" active={false} />
            </ul>

            <button 
              onClick={() => isPro && setSubscription('free')}
              disabled={!isPro}
              className={cn(
                "w-full py-4 rounded-2xl font-bold uppercase tracking-widest text-[10px] border transition-all",
                !isPro 
                  ? "bg-natural-card-alt text-natural-muted border-natural-line-light cursor-default" 
                  : "bg-white text-natural-ink border-natural-line hover:bg-natural-card-alt"
              )}
            >
              {!isPro ? "Active Plan" : "Switch to Free"}
            </button>
          </motion.div>

          {/* Pro Plan */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className={cn(
              "p-8 rounded-[32px] shadow-2xl relative flex flex-col transition-all duration-500",
              isPro 
                ? "bg-natural-ink-dark text-white shadow-natural-ink-dark/20 ring-4 ring-natural-olive/10" 
                : "bg-natural-olive text-white shadow-natural-olive/20"
            )}
          >
            {isPro && (
              <div className="absolute top-4 right-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-natural-olive bg-white px-3 py-1 rounded-full">Active</span>
              </div>
            )}
            <div className="absolute -top-4 -right-4 p-4 opacity-10">
              <Sparkles className="w-24 h-24" />
            </div>
            <h3 className="text-xl font-serif font-bold mb-2 italic">Pro Experience</h3>
            <div className="flex items-baseline gap-2 mb-8">
              <span className="text-4xl font-serif font-bold">$5</span>
              <span className="text-[10px] opacity-70 uppercase font-black tracking-widest">/ ₹470 month</span>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1">
              <FeatureItem text="Unlimited Everything" light />
              <FeatureItem text="Precision AI Health Analysis" light />
              <FeatureItem text="Full Nutrition Breakdown" light />
              <FeatureItem text="Exclusive Rest Protocols" light />
              <FeatureItem text="Priority Feature Access" light />
            </ul>

            <button 
              onClick={() => !isPro && setSubscription('pro')}
              disabled={isPro}
              className={cn(
                "w-full py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg transition-all",
                isPro 
                  ? "bg-white/10 text-white/50 border border-white/20 cursor-default" 
                  : "bg-white text-natural-olive hover:scale-105 active:scale-95"
              )}
            >
              {isPro ? "Current Plan Active" : "Subscribe Now"}
            </button>
          </motion.div>
        </div>

        <footer className="mt-16 text-center text-[9px] text-natural-muted uppercase tracking-[0.3em] font-bold">
          Secure Wellness • Boutique Experience • Refined Health
        </footer>
      </div>
    </div>
  );
}

function FeatureItem({ text, active = true, light = false }: { text: string; active?: boolean; light?: boolean }) {
  return (
    <li className={cn(
      "flex items-center gap-3 text-sm",
      !active && "opacity-30",
      light ? "text-white/90" : "text-natural-ink/80"
    )}>
      <div className={cn(
        "w-5 h-5 rounded-full flex items-center justify-center",
        light ? "bg-white/20" : "bg-natural-olive/10 text-natural-olive"
      )}>
        <Check className="w-3 h-3" />
      </div>
      <span className="font-medium">{text}</span>
    </li>
  );
}
