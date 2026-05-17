import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { SleepLog, OperationType } from '../types';
import { handleFirestoreError } from '../lib/error-handler';
import { Moon, Clock, Bed, Star, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { grantPointsForAction } from '../services/pointsService';

export function SleepTracker() {
  const { user, profile } = useAuth();
  const [logs, setLogs] = useState<SleepLog[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [startTime, setStartTime] = useState('22:00');
  const [endTime, setEndTime] = useState('07:00');
  const [quality, setQuality] = useState(8);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, `users/${user.uid}/sleep`), orderBy('date', 'desc'), limit(7));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SleepLog)).reverse());
    }, (error) => handleFirestoreError(error, OperationType.GET, `users/${user.uid}/sleep`));
    return () => unsubscribe();
  }, [user]);

  const addLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Calc duration
    const [sH, sM] = startTime.split(':').map(Number);
    const [eH, eM] = endTime.split(':').map(Number);
    let startD = new Date();
    startD.setHours(sH, sM, 0);
    let endD = new Date();
    endD.setHours(eH, eM, 0);
    if (endD < startD) endD.setDate(endD.getDate() + 1);
    
    const durationMin = Math.round((endD.getTime() - startD.getTime()) / 60000);

    try {
      await addDoc(collection(db, `users/${user.uid}/sleep`), {
        userId: user.uid,
        date: new Date().toISOString().split('T')[0],
        startTime: startD.toISOString(),
        endTime: endD.toISOString(),
        durationMinutes: durationMin,
        quality: quality,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      await grantPointsForAction(user.uid, 'sleep', durationMin / 60);
      
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/sleep`);
    }
  };

  const todayLog = logs[logs.length - 1];
  const goal = (profile?.goals.sleepHours || 8) * 60;
  const avgQuality = logs.length > 0 ? (logs.reduce((a, b) => a + b.quality, 0) / logs.length).toFixed(1) : 0;

  return (
    <div className="space-y-8">
      <header className="px-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-natural-muted mb-2">Rest Tracker</p>
        <h2 className="text-4xl font-serif font-medium text-natural-ink-dark italic">Quiet Repose</h2>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-natural-card p-10 rounded-[32px] shadow-sm border border-natural-line flex flex-col items-center justify-center text-center group transition-all duration-500 hover:border-natural-olive/30"
        >
          <div className="w-16 h-16 bg-natural-card-alt border border-natural-line-light rounded-2xl flex items-center justify-center text-natural-ink-dark mb-6 group-hover:scale-110 transition-transform">
            <Moon className="w-8 h-8" />
          </div>
          <h3 className="text-4xl font-serif font-bold text-natural-ink-dark italic">{(todayLog?.durationMinutes / 60 || 0).toFixed(1)} <span className="text-[10px] font-sans font-black uppercase tracking-tight text-natural-muted not-italic ml-1">hours</span></h3>
          <p className="text-[10px] text-natural-muted font-black uppercase tracking-widest mt-2">Sleep Duration</p>
          <div className="mt-8 w-full h-1 bg-natural-line-light rounded-full overflow-hidden">
            <div 
              className="h-full bg-natural-ink-dark rounded-full transition-all duration-1000" 
              style={{ width: `${Math.min(((todayLog?.durationMinutes || 0) / goal) * 100, 100)}%` }} 
            />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-natural-card p-10 rounded-[32px] shadow-sm border border-natural-line flex flex-col items-center justify-center text-center group transition-all duration-500 hover:border-natural-sage/30"
        >
          <div className="w-16 h-16 bg-natural-card-alt border border-natural-line-light rounded-2xl flex items-center justify-center text-natural-sage mb-6 group-hover:scale-110 transition-transform">
            <Star className="w-8 h-8" />
          </div>
          <h3 className="text-4xl font-serif font-bold text-natural-ink-dark italic">{todayLog?.quality || 0} <span className="text-[10px] font-sans font-black uppercase tracking-tight text-natural-muted not-italic ml-1">/ 10</span></h3>
          <p className="text-[10px] text-natural-muted font-black uppercase tracking-widest mt-2">Sleep Quality</p>
          <p className="mt-6 text-[9px] text-natural-muted font-black uppercase tracking-[0.2em]">7-day Avg: <span className="text-natural-sage">{avgQuality}</span></p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-natural-ink-dark p-10 rounded-[32px] shadow-lg text-white flex flex-col justify-between"
        >
          <div>
            <h3 className="text-2xl font-serif font-medium italic mb-2 tracking-tight">Better Rest</h3>
            <p className="text-sm opacity-80 leading-relaxed font-light">Embrace the silence. A consistent evening ritual prepares the mind for deep, restorative slumber.</p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="mt-6 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 py-3 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all font-bold tracking-widest text-[10px] uppercase shadow-lg"
          >
            <Bed className="w-4 h-4" /> Log Journey
          </button>
        </motion.div>
      </div>

      <div className="bg-natural-card p-10 rounded-[32px] shadow-sm border border-natural-line">
        <h3 className="text-xl font-serif font-bold mb-8 italic text-natural-ink-dark text-center md:text-left">Rest Cycles</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={logs}>
              <defs>
                <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3D3B36" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#3D3B36" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F0EEE8" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#8E8B82', fontWeight: 600 }}
                tickFormatter={(val) => {
                  const d = new Date(val);
                  return d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
                }}
              />
              <YAxis hide domain={[0, 1000]} />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '24px', 
                  border: '1px solid #EBE8E0', 
                  boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                  fontFamily: 'serif',
                  padding: '12px 20px'
                }}
                labelStyle={{ color: '#8E8B82', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}
                formatter={(val) => [`${(Number(val)/60).toFixed(1)} hrs`, 'Duration']}
              />
              <Area 
                type="monotone" 
                dataKey="durationMinutes" 
                stroke="#3D3B36" 
                fillOpacity={1} 
                fill="url(#colorSleep)" 
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-natural-ink-dark/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-natural-card p-10 rounded-[32px] w-full max-w-md shadow-2xl border border-natural-line"
            >
              <h2 className="text-3xl font-serif font-bold mb-8 italic">Log Rest</h2>
              <form onSubmit={addLog} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-natural-muted uppercase tracking-[0.2em] mb-3">Bedtime</label>
                    <input 
                      type="time" 
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full p-4 bg-natural-card-alt rounded-2xl border border-natural-line-light font-serif text-xl"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-natural-muted uppercase tracking-[0.2em] mb-3">Awakening</label>
                    <input 
                      type="time" 
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full p-4 bg-natural-card-alt rounded-2xl border border-natural-line-light font-serif text-xl"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-natural-muted uppercase tracking-[0.2em] mb-3">Rest Quality</label>
                  <input 
                    type="range" 
                    min="1" 
                    max="10"
                    value={quality}
                    onChange={(e) => setQuality(parseInt(e.target.value))}
                    className="w-full h-2 bg-natural-line-light rounded-lg appearance-none cursor-pointer accent-natural-ink-dark"
                  />
                  <div className="flex justify-between text-[10px] text-natural-muted mt-3 font-black uppercase tracking-widest">
                    <span>Restless</span>
                    <span className="text-natural-terracotta text-sm font-serif font-bold italic">{quality} / 10</span>
                    <span>Deep</span>
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsAdding(false)}
                    className="flex-1 py-4 bg-natural-card-alt rounded-2xl font-bold uppercase tracking-widest text-[10px] text-natural-muted hover:bg-natural-line-light transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-4 bg-natural-ink-dark text-white rounded-2xl font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-natural-ink-dark/20 hover:scale-[1.02] active:scale-98 transition-all"
                  >
                    Confirm
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
