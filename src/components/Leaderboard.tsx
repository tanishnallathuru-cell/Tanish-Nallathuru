import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, Medal, Crown, Star, ArrowUp, Hash } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { UserProfile } from '../types';
import { cn } from '../lib/utils';

export function Leaderboard() {
  const [leaders, setLeaders] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      orderBy('points', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const users: UserProfile[] = [];
      snapshot.forEach((doc) => {
        users.push(doc.data() as UserProfile);
      });
      
      // Automatically award Pro to rank #1 if they don't have it
      if (users.length > 0 && users[0].subscriptionStatus !== 'pro') {
        awardPro(users[0].uid);
      }

      setLeaders(users);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const awardPro = async (userId: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        subscriptionStatus: 'pro'
      });
    } catch (error) {
      console.error('Error awarding Pro:', error);
    }
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-pulse text-natural-muted font-serif italic">Loading Hall of Vitality...</div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <header className="px-2">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 bg-natural-olive rounded-lg flex items-center justify-center text-white">
            <Trophy className="w-5 h-5" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-natural-muted">Administrative Access • Hall of Vitality</p>
        </div>
        <h2 className="text-5xl font-serif font-medium text-natural-ink-dark leading-tight">
          Wellness <span className="italic">Vanguard.</span>
        </h2>
        <p className="text-natural-muted mt-2 max-w-md">
          The top 100 individuals currently embodying the pinnacle of health and discipline. 
          The first rank receives a lifetime membership to our Pro community.
        </p>
      </header>

      <div className="bg-natural-card border border-natural-line rounded-[40px] overflow-hidden shadow-sm">
        <div className="grid grid-cols-[60px_1fr_100px_120px] px-8 py-4 bg-natural-card-alt border-b border-natural-line text-[10px] font-black uppercase tracking-widest text-natural-muted/60">
          <div>Rank</div>
          <div>Individual</div>
          <div className="text-right">Vitality</div>
          <div className="text-right">Access</div>
        </div>

        <div className="divide-y divide-natural-line-light">
          {leaders.map((user, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              key={user.uid}
              className={cn(
                "grid grid-cols-[60px_1fr_100px_120px] items-center px-8 py-6 hover:bg-natural-olive/5 transition-all group",
                index === 0 && "bg-natural-olive/10"
              )}
            >
              <div className="flex items-center justify-center">
                {index === 0 ? (
                  <Crown className="w-5 h-5 text-natural-olive" />
                ) : index === 1 ? (
                  <Medal className="w-5 h-5 text-natural-terracotta" />
                ) : index === 2 ? (
                  <Medal className="w-5 h-5 text-natural-muted" />
                ) : (
                  <span className="font-mono text-sm text-natural-muted/50">#{index + 1}</span>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-natural-line overflow-hidden">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-natural-card text-natural-olive font-serif">
                      {user.displayName.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-serif font-bold text-natural-ink-dark">{user.displayName}</h4>
                  <p className="text-[9px] text-natural-muted font-medium uppercase tracking-wider">{user.email.split('@')[0]}</p>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <span className="font-serif font-bold text-natural-ink-dark text-lg">{user.points || 0}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-natural-olive" />
                </div>
                <p className="text-[8px] text-natural-muted font-black uppercase tracking-tighter">Points</p>
              </div>

              <div className="text-right">
                {user.subscriptionStatus === 'pro' ? (
                  <span className="text-[9px] font-black uppercase tracking-widest text-natural-terracotta bg-natural-terracotta/10 px-3 py-1 rounded-full border border-natural-terracotta/20">Pro Member</span>
                ) : (
                  <button 
                    onClick={() => awardPro(user.uid)}
                    className="text-[9px] font-black uppercase tracking-widest text-natural-olive bg-natural-olive/10 px-3 py-1 rounded-full border border-natural-olive/20 hover:bg-natural-olive hover:text-white transition-all opacity-0 group-hover:opacity-100"
                  >
                    Award Pro
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <footer className="px-8 text-center">
        <p className="text-[10px] text-natural-muted font-medium italic">
          Automatic points synchronization occurs every 6 hours based on biological rhythms.
        </p>
      </footer>
    </div>
  );
}
