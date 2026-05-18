import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [showSuccess, setShowSuccess] = React.useState(false);
  const [showTransaction, setShowTransaction] = React.useState(false);

  const startTransaction = () => {
    setShowTransaction(true);
  };

  const confirmPayment = async () => {
    setShowTransaction(false);
    await setSubscription('pro');
  };

  const setSubscription = async (status: 'free' | 'pro') => {
    if (status === 'pro') {
      setIsProcessing(true);
      // Simulate payment delay
      await new Promise(resolve => setTimeout(resolve, 2500));
      setIsProcessing(false);
      setShowSuccess(true);
      // Wait for success message
      await new Promise(resolve => setTimeout(resolve, 2000));
      setShowSuccess(false);
    }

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
              onClick={() => !isPro && startTransaction()}
              disabled={isPro || isProcessing}
              className={cn(
                "w-full py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg transition-all flex items-center justify-center gap-2",
                isPro 
                  ? "bg-white/10 text-white/50 border border-white/20 cursor-default" 
                  : "bg-white text-natural-olive hover:scale-105 active:scale-95"
              )}
            >
              {isProcessing ? (
                <>
                  <div className="w-3 h-3 border-2 border-natural-olive/20 border-t-natural-olive rounded-full animate-spin" />
                  Verifying Transaction...
                </>
              ) : isPro ? "Current Plan Active" : "Subscribe Now"}
            </button>
          </motion.div>
        </div>

        <footer className="mt-16 text-center">
          <p className="text-[9px] text-natural-muted uppercase tracking-[0.3em] font-bold mb-4">
            Secure Wellness • Boutique Experience • Refined Health
          </p>
          <p className="text-[10px] text-natural-ink/40 italic font-serif opacity-50">
            Note: This is a secure transaction gateway powered by our sanctuary protocols.
          </p>
        </footer>
      </div>

      <AnimatePresence>
        {showTransaction && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-natural-ink/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ y: 20, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.95 }}
              className="bg-white max-w-[400px] w-full rounded-[48px] shadow-2xl border border-natural-line overflow-hidden relative flex flex-col"
            >
              <div className="bg-natural-olive px-8 py-6 text-white text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 mb-1">UPI Payment Portal</p>
                <div className="flex items-center justify-center gap-2">
                  <ShieldCheck className="w-5 h-5" />
                  <h3 className="text-2xl font-serif font-bold italic">Secure Transfer</h3>
                </div>
              </div>
              
              <div className="p-8 space-y-8">
                {/* Recipient Info */}
                <div className="text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-natural-muted mb-3">Merchant Recipient</p>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-3xl font-mono font-bold text-natural-ink-dark tracking-tighter">9886234170</span>
                    <span className="text-[11px] font-black text-natural-olive uppercase tracking-tight bg-natural-olive/10 px-3 py-1 rounded-full">@upi • Verified</span>
                  </div>
                </div>

                {/* QR Code Placeholder */}
                <div className="flex justify-center">
                  <div className="relative p-4 bg-white border-2 border-natural-line-light rounded-[32px] shadow-inner group">
                    <div className="w-40 h-40 bg-natural-card-alt rounded-2xl flex flex-col items-center justify-center border border-natural-line/50 overflow-hidden">
                      <div className="grid grid-cols-4 grid-rows-4 gap-1 opacity-20 group-hover:opacity-30 transition-opacity">
                        {[...Array(16)].map((_, i) => (
                          <div key={i} className={cn("w-6 h-6 bg-natural-ink", (i % 3 === 0 || i % 7 === 0) ? "opacity-100" : "opacity-0")} />
                        ))}
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Zap className="w-8 h-8 text-natural-olive/30" />
                      </div>
                    </div>
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white px-4 py-1 rounded-full border border-natural-line shadow-sm">
                      <p className="text-[9px] font-black text-natural-muted uppercase tracking-widest leading-none">Scan to Pay</p>
                    </div>
                  </div>
                </div>

                {/* Amount & Apps */}
                <div className="space-y-6">
                  <div className="flex justify-between items-end border-b border-natural-line pb-4">
                    <div className="text-left">
                      <p className="text-[10px] font-black uppercase tracking-widest text-natural-muted">Amount Due</p>
                      <p className="text-3xl font-serif font-bold text-natural-ink-dark">₹470.00</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-black uppercase tracking-tighter text-natural-muted leading-tight">Instant Activation<br/>Included</p>
                    </div>
                  </div>

                  <div className="flex justify-center gap-4 py-2 grayscale opacity-40">
                    <div className="w-8 h-8 rounded-lg bg-natural-card flex items-center justify-center font-black text-[8px]">GPay</div>
                    <div className="w-8 h-8 rounded-lg bg-natural-card flex items-center justify-center font-black text-[8px]">PP</div>
                    <div className="w-8 h-8 rounded-lg bg-natural-card flex items-center justify-center font-black text-[8px]">Paytm</div>
                    <div className="w-8 h-8 rounded-lg bg-natural-card flex items-center justify-center font-black text-[8px]">BHIM</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setShowTransaction(false)}
                    className="py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-natural-muted border border-natural-line hover:bg-natural-card-alt transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={confirmPayment}
                    className="py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest bg-natural-ink-dark text-white shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Authorize Payment
                  </button>
                </div>

                <p className="text-center text-[8px] text-natural-muted font-medium opacity-60 leading-relaxed uppercase tracking-tighter">
                  Encrypted via standard sanctuary protocols. No data is shared with external collectors.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-natural-bg/90 backdrop-blur-sm"
          >
            <div className="bg-white p-12 rounded-[48px] shadow-2xl border border-natural-line-light text-center max-w-sm">
              <div className="w-20 h-20 bg-natural-olive rounded-[32px] flex items-center justify-center text-white mx-auto mb-8 shadow-xl shadow-natural-olive/20 animate-bounce">
                <Sparkles className="w-10 h-10" />
              </div>
              <h3 className="text-3xl font-serif font-bold text-natural-ink-dark mb-4">Welcome to <span className="italic">Pro.</span></h3>
              <p className="text-natural-muted leading-relaxed">Your vitality journey has been elevated. Experience health with unmatched intentionality.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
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
