import React from 'react';
import { motion } from 'motion/react';
import { User, Shield, CreditCard, ChevronRight, LogOut, Mail, Calendar, Trophy } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../lib/utils';

interface SettingsProps {
  onShowPlans: () => void;
  onShowLeaderboard: () => void;
}

export function Settings({ onShowPlans, onShowLeaderboard }: SettingsProps) {
  const { user, profile, logout } = useAuth();

  const trialDaysLeft = profile ? Math.max(0, 5 - Math.floor((new Date().getTime() - new Date(profile.trialStartDate).getTime()) / (1000 * 60 * 60 * 24))) : 0;

  return (
    <div className="space-y-10">
      <header className="px-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-natural-muted mb-2">Personal Sanctuary</p>
        <h2 className="text-4xl font-serif font-medium text-natural-ink-dark italic">Your Profile</h2>
      </header>

      <div className="bg-natural-card p-10 rounded-[40px] shadow-sm border border-natural-line">
        {profile?.isAdmin && (
          <div className="mb-10 p-6 bg-natural-olive/10 border border-natural-olive/20 rounded-[28px] flex items-center justify-between group cursor-pointer" onClick={onShowLeaderboard}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-natural-olive text-white flex items-center justify-center">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-tight text-natural-olive">Administrative Power</p>
                <p className="font-serif text-lg font-bold text-natural-ink-dark">View Hall of Vitality</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-natural-olive group-hover:translate-x-1 transition-all" />
          </div>
        )}
        
        <div className="flex flex-col items-center mb-10 pb-10 border-b border-natural-line-light">
          <div className="w-24 h-24 rounded-[32px] bg-natural-olive/10 border-2 border-white shadow-sm flex items-center justify-center mb-4 overflow-hidden">
            {profile?.photoURL ? (
              <img src={profile.photoURL} alt={profile.displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <span className="text-2xl font-serif text-natural-olive italic">{profile?.displayName?.charAt(0)}</span>
            )}
          </div>
          <h3 className="text-2xl font-serif font-bold text-natural-ink-dark">{profile?.displayName}</h3>
          <p className="text-sm text-natural-muted font-medium flex items-center gap-1 mt-1">
            <Mail className="w-3 h-3" /> {profile?.email}
          </p>
        </div>

        <div className="space-y-6">
          <section>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-natural-muted mb-4 px-2">Subscription & Membership</h4>
            <div className="grid grid-cols-1 gap-4">
              <div className="bg-natural-card-alt p-6 rounded-[24px] border border-natural-line-light flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-natural-line flex items-center justify-center text-natural-olive">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-tight text-natural-muted">Current Experience</p>
                    <p className="font-serif text-lg font-bold text-natural-ink-dark capitalize">{profile?.subscriptionStatus} Membership</p>
                  </div>
                </div>
                {profile?.subscriptionStatus === 'free' ? (
                  <button 
                    onClick={onShowPlans}
                    className="bg-natural-olive text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-natural-olive/20 hover:scale-105 active:scale-95 transition-all"
                  >
                    Upgrade
                  </button>
                ) : (
                  <span className="text-[10px] bg-natural-olive/10 text-natural-olive px-3 py-1 rounded-full font-black uppercase tracking-widest border border-natural-olive/20">Pro Member</span>
                )}
              </div>

              {profile?.subscriptionStatus === 'free' && (
                <div className="space-y-3">
                  <div className="px-6 py-4 bg-natural-terracotta/5 rounded-[24px] border border-natural-terracotta/10 flex items-center justify-between">
                    <p className="text-xs font-medium text-natural-terracotta italic">Trial period expires in {trialDaysLeft} days</p>
                    <Calendar className="w-4 h-4 text-natural-terracotta" />
                  </div>
                  <p className="text-[9px] text-center text-natural-muted uppercase tracking-widest font-bold">
                    Pro Access: $5 / ₹470 per month
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="pt-4">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-natural-muted mb-4 px-2">Account Actions</h4>
            <div className="space-y-3">
              <button 
                onClick={logout}
                className="w-full flex items-center justify-between p-6 bg-white border border-natural-line rounded-[24px] hover:border-natural-terracotta/30 group transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-natural-terracotta/10 flex items-center justify-center text-natural-terracotta">
                    <LogOut className="w-5 h-5" />
                  </div>
                  <span className="font-serif font-bold text-natural-ink-dark text-lg">Sign Out</span>
                </div>
                <ChevronRight className="w-5 h-5 text-natural-line group-hover:text-natural-terracotta group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </section>
        </div>
      </div>

      <p className="text-center text-[9px] text-natural-muted uppercase tracking-[0.4em] font-bold">Vitality Health • Curated Wellness • Version 1.2.0</p>
    </div>
  );
}
