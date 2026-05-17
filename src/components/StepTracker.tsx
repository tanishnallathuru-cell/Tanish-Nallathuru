import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { StepLog, OperationType } from '../types';
import { handleFirestoreError } from '../lib/error-handler';
import { Activity, Flame, MapPin, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { grantPointsForAction } from '../services/pointsService';

export function StepTracker() {
  const { user, profile } = useAuth();
  const [logs, setLogs] = useState<StepLog[]>([]);
  const [newCount, setNewCount] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, `users/${user.uid}/steps`),
      orderBy('date', 'desc'),
      limit(7)
    );

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StepLog));
        setLogs(data.reverse());
      },
      (error) => handleFirestoreError(error, OperationType.GET, `users/${user.uid}/steps`)
    );

    return () => unsubscribe();
  }, [user]);

  const addLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newCount) return;

    const count = parseInt(newCount);
    const dist = (count * 0.0008).toFixed(2); // roughly 0.8m per step
    const cals = (count * 0.04).toFixed(0); // roughly 0.04 cal per step

    try {
      await addDoc(collection(db, `users/${user.uid}/steps`), {
        userId: user.uid,
        date: new Date().toISOString().split('T')[0],
        count: count,
        distanceKm: parseFloat(dist),
        caloriesBurned: parseInt(cals),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      await grantPointsForAction(user.uid, 'steps', count);
      
      setNewCount('');
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/steps`);
    }
  };

  const todayLog = logs[logs.length - 1];
  const goal = profile?.goals.steps || 10000;
  const progress = todayLog ? Math.min((todayLog.count / goal) * 100, 100) : 0;

  return (
    <div className="space-y-8">
      <header className="px-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-natural-muted mb-2">Activity Tracker</p>
        <h2 className="text-4xl font-serif font-medium text-natural-ink-dark italic">Daily Movement</h2>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-natural-card p-10 rounded-[32px] shadow-sm border border-natural-line flex flex-col items-center justify-center text-center"
        >
          <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="#F0EEE8"
                strokeWidth="12"
                fill="transparent"
              />
              <motion.circle
                cx="96"
                cy="96"
                r="88"
                stroke="#5A5A40"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray="552.9"
                initial={{ strokeDashoffset: 552.9 }}
                animate={{ strokeDashoffset: 552.9 - (552.9 * progress) / 100 }}
                transition={{ duration: 1.5, ease: "circOut" }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-5xl font-serif font-bold text-natural-ink-dark">{(todayLog?.count || 0).toLocaleString()}</span>
              <span className="text-[10px] text-natural-muted uppercase tracking-[0.2em] font-bold mt-1">Steps</span>
            </div>
          </div>
          <p className="mt-6 text-xs text-natural-muted font-medium uppercase tracking-widest">Goal: {goal.toLocaleString()}</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-natural-card p-8 rounded-[32px] shadow-sm border border-natural-line flex flex-col justify-center gap-8"
        >
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-natural-card-alt border border-natural-line-light rounded-2xl flex items-center justify-center">
              <Flame className="w-6 h-6 text-natural-terracotta" />
            </div>
            <div>
              <p className="text-[10px] text-natural-muted uppercase tracking-widest font-bold">Energy Expended</p>
              <h3 className="text-3xl font-serif font-bold text-natural-ink-dark">{todayLog?.caloriesBurned || 0} <span className="text-xs font-sans font-normal text-natural-muted uppercase">kcal</span></h3>
            </div>
          </div>
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-natural-card-alt border border-natural-line-light rounded-2xl flex items-center justify-center">
              <MapPin className="w-6 h-6 text-natural-sage" />
            </div>
            <div>
              <p className="text-[10px] text-natural-muted uppercase tracking-widest font-bold">Distance Covered</p>
              <h3 className="text-3xl font-serif font-bold text-natural-ink-dark">{todayLog?.distanceKm || 0} <span className="text-xs font-sans font-normal text-natural-muted uppercase">km</span></h3>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-natural-olive p-10 rounded-[32px] shadow-lg text-white flex flex-col justify-between"
        >
          <div>
            <h3 className="text-2xl font-serif font-medium italic mb-2 tracking-tight">Keep Wandering</h3>
            <p className="text-sm opacity-80 leading-relaxed">Movement is meditation. A quiet stroll in nature can refresh both body and soul.</p>
          </div>
          <button 
            onClick={() => setIsAdding(true)}
            className="mt-6 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 py-3 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all font-bold tracking-widest text-[10px] uppercase shadow-lg"
          >
            <Plus className="w-4 h-4" /> Log Movement
          </button>
        </motion.div>
      </div>

      <div className="bg-natural-card p-10 rounded-[32px] shadow-sm border border-natural-line">
        <h3 className="text-xl font-serif font-bold mb-8 italic text-natural-ink-dark">Weekly Progress</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={logs}>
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
              <YAxis hide />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '24px', 
                  border: '1px solid #EBE8E0', 
                  boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
                  fontFamily: 'serif',
                  padding: '12px 20px'
                }}
                labelStyle={{ color: '#8E8B82', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#5A5A40" 
                strokeWidth={3} 
                dot={{ r: 5, fill: '#5A5A40', strokeWidth: 3, stroke: '#fff' }}
                activeDot={{ r: 7, strokeWidth: 0, fill: '#5A5A40' }}
              />
            </LineChart>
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
              <h2 className="text-3xl font-serif font-bold mb-8 italic">Log Effort</h2>
              <form onSubmit={addLog} className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-natural-muted uppercase tracking-[0.2em] mb-3">Today's Step Count</label>
                  <input 
                    type="number" 
                    value={newCount}
                    onChange={(e) => setNewCount(e.target.value)}
                    placeholder="e.g. 5000"
                    className="w-full p-5 bg-natural-card-alt rounded-2xl border border-natural-line-light focus:ring-1 focus:ring-natural-olive outline-none font-serif text-2xl"
                    required
                  />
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
                    className="flex-1 py-4 bg-natural-olive text-white rounded-2xl font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-natural-olive/20 hover:scale-[1.02] active:scale-98 transition-all"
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
