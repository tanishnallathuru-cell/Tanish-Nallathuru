import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, limit, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../hooks/useAuth';
import { FoodLog, FoodItem, OperationType } from '../types';
import { handleFirestoreError } from '../lib/error-handler';
import { Search, Plus, Utensils, Droplets, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { cn } from '../lib/utils';
import { grantPointsForAction } from '../services/pointsService';

export function FoodTracker() {
  const { user, profile } = useAuth();
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [currentMeal, setCurrentMeal] = useState<{ type: FoodLog['mealType'], items: FoodItem[] }>({ type: 'breakfast', items: [] });
  const [isAdding, setIsAdding] = useState(false);
  const [waterIntake, setWaterIntake] = useState(0);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, `users/${user.uid}/food`), orderBy('date', 'desc'), limit(5));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FoodLog)));
    }, (error) => handleFirestoreError(error, OperationType.GET, `users/${user.uid}/food`));
    return () => unsubscribe();
  }, [user]);

  const searchFood = async () => {
    if (!searchQuery) return;
    setIsSearching(true);
    try {
      const res = await fetch('/api/food/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      setSearchResults([data]); // Simplified: API returns one main result
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  const addMeal = async () => {
    if (!user || currentMeal.items.length === 0) return;
    try {
      await addDoc(collection(db, `users/${user.uid}/food`), {
        userId: user.uid,
        date: new Date().toISOString().split('T')[0],
        mealType: currentMeal.type,
        foodItems: currentMeal.items,
        waterIntakeMl: 0, // Water is tracked separately or per log
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      await grantPointsForAction(user.uid, 'food');
      
      setCurrentMeal({ type: 'breakfast', items: [] });
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/food`);
    }
  };

  const addWater = async (amount: number) => {
    if (!user) return;
    try {
       await addDoc(collection(db, `users/${user.uid}/food`), {
        userId: user.uid,
        date: new Date().toISOString().split('T')[0],
        mealType: 'snack',
        foodItems: [],
        waterIntakeMl: amount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      await grantPointsForAction(user.uid, 'water', amount);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/food`);
    }
  };

  // Calculations
  const todayDate = new Date().toISOString().split('T')[0];
  const todayLogs = logs.filter(l => l.date === todayDate);
  const totalCals = todayLogs.reduce((acc, log) => acc + log.foodItems.reduce((a, b) => a + b.calories, 0), 0);
  const totalProtein = todayLogs.reduce((acc, log) => acc + log.foodItems.reduce((a, b) => a + b.protein, 0), 0);
  const totalCarbs = todayLogs.reduce((acc, log) => acc + log.foodItems.reduce((a, b) => a + b.carbs, 0), 0);
  const totalFat = todayLogs.reduce((acc, log) => acc + log.foodItems.reduce((a, b) => a + b.fat, 0), 0);
  const totalWater = todayLogs.reduce((acc, log) => acc + (log.waterIntakeMl || 0), 0);

  const goalCals = profile?.goals.calories || 2000;
  const macroData = [
    { name: 'Protein', value: totalProtein, color: '#D97757' }, // terracotta
    { name: 'Carbs', value: totalCarbs, color: '#8EA67D' }, // sage
    { name: 'Fat', value: totalFat, color: '#B08968' }, // tan
  ];

  return (
    <div className="space-y-8 pb-32">
       <header className="px-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-natural-muted mb-2">Nutrition Tracker</p>
        <h2 className="text-4xl font-serif font-medium text-natural-ink-dark italic">Daily Nourishment</h2>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-natural-card p-10 rounded-[32px] shadow-sm border border-natural-line"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-serif font-bold italic">Nutrient Balance</h3>
            <span className="text-[10px] font-bold text-natural-muted uppercase tracking-widest">{totalCals} / {goalCals} kcal</span>
          </div>
          
          <div className="flex items-center gap-10">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroData}
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {macroData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="flex-1 space-y-4">
              {macroData.map(macro => (
                <div key={macro.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: macro.color }} />
                      <span className="text-natural-muted">{macro.name}</span>
                    </div>
                    <span className="text-natural-ink">{macro.value}g</span>
                  </div>
                  <div className="h-1 w-full bg-natural-line-light rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ backgroundColor: macro.color, width: `${Math.min((macro.value / (macro.name === 'Protein' ? 120 : macro.name === 'Carbs' ? 200 : 70)) * 100, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="mt-10">
            <div className="h-1.5 w-full bg-natural-line-light rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((totalCals / goalCals) * 100, 100)}%` }}
                className="h-full bg-natural-olive rounded-full"
              />
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-natural-card-alt p-10 rounded-[32px] border border-natural-line flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-natural-olive rounded-2xl text-white shadow-lg shadow-natural-olive/20 flex items-center justify-center">
                <Droplets className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] text-natural-muted uppercase tracking-widest font-bold">Hydration Level</p>
                <h3 className="text-3xl font-serif font-bold text-natural-ink-dark">{(totalWater / 1000).toFixed(1)} <span className="text-sm font-sans font-normal text-natural-muted">L</span></h3>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-4 gap-3">
            {[250, 500, 750, 1000].map(amt => (
              <button 
                key={amt}
                onClick={() => addWater(amt)}
                className="py-4 px-1 rounded-2xl bg-white border border-natural-line text-natural-olive font-bold hover:bg-natural-olive hover:text-white transition-all text-[10px] tracking-tighter uppercase shadow-sm active:translate-y-1"
              >
                +{amt}ml
              </button>
            ))}
          </div>
          <p className="mt-6 text-[10px] text-natural-muted font-bold tracking-[0.2em] text-center uppercase">Target: {(profile?.goals.water / 1000).toFixed(1)}L Daily</p>
        </motion.div>
      </div>

      <div className="flex gap-4">
        <button 
          onClick={() => setIsAdding(true)}
          className="flex-1 p-5 bg-natural-card border border-natural-line text-natural-olive rounded-[24px] font-bold shadow-sm hover:shadow-md active:shadow-inner flex items-center justify-center gap-2 transition-all uppercase tracking-widest text-[10px]"
        >
          <Plus className="w-4 h-4" /> Log Nourishment
        </button>
      </div>

      <div className="space-y-6">
        <h3 className="text-xl font-serif font-bold italic px-2">Recent Meals</h3>
        {todayLogs.filter(l => l.mealType !== 'snack' || l.foodItems.length > 0).length === 0 ? (
          <div className="bg-natural-card-alt border border-natural-line-light p-12 rounded-[32px] text-center text-natural-muted font-medium italic">
            Gather your ingredients... No meals logged yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {todayLogs.filter(l => l.mealType !== 'snack' || l.foodItems.length > 0).map((log, i) => (
              <motion.div 
                key={log.id || i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-natural-card p-6 rounded-[28px] shadow-sm border border-natural-line flex items-center justify-between group hover:border-natural-olive/30 transition-all duration-500"
              >
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 bg-natural-card-alt border border-natural-line-light rounded-2xl flex items-center justify-center text-natural-olive">
                    <Utensils className="w-6 h-6 transition-transform group-hover:scale-110" />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg font-bold capitalize text-natural-ink-dark">{log.mealType}</h4>
                    <p className="text-xs text-natural-muted font-medium mt-0.5">
                      {log.foodItems.map(item => item.name).join(', ')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-serif text-xl font-bold text-natural-terracotta">{log.foodItems.reduce((a, b) => a + b.calories, 0)} <span className="text-[10px] font-sans font-bold uppercase tracking-tight">kcal</span></p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-[9px] bg-natural-card-alt border border-natural-line-light py-1 px-2.5 rounded-full uppercase font-bold text-natural-muted">P: {log.foodItems.reduce((a, b) => a + b.protein, 0)}g</span>
                    <span className="text-[9px] bg-natural-card-alt border border-natural-line-light py-1 px-2.5 rounded-full uppercase font-bold text-natural-muted">C: {log.foodItems.reduce((a, b) => a + b.carbs, 0)}g</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 bg-natural-ink-dark/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-natural-card rounded-[32px] w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-natural-line"
            >
              <div className="p-8 border-b border-natural-line-light flex items-center justify-between bg-white sticky top-0 z-10">
                <h2 className="text-3xl font-serif font-bold italic">Add Nourishment</h2>
                <button onClick={() => setIsAdding(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-natural-card-alt text-natural-muted hover:text-natural-terracotta transition-colors">
                  <Plus className="w-6 h-6 transform rotate-45" />
                </button>
              </div>
              
              <div className="p-8 overflow-y-auto space-y-8">
                <div className="flex gap-3">
                  {(['breakfast', 'lunch', 'dinner', 'snack'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => setCurrentMeal(prev => ({ ...prev, type }))}
                      className={cn(
                        "flex-1 py-3 px-1 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all",
                        currentMeal.type === type ? "bg-natural-olive text-white shadow-lg shadow-natural-olive/20" : "bg-natural-card-alt text-natural-muted border border-natural-line-light"
                      )}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  <label className="block text-[10px] font-black text-natural-muted uppercase tracking-[0.2em]">Seek Ingredients</label>
                  <div className="relative">
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && searchFood()}
                      placeholder="Search for an item..."
                      className="w-full p-5 bg-natural-card-alt rounded-2xl border border-natural-line-light focus:ring-1 focus:ring-natural-olive outline-none font-serif text-xl"
                    />
                    <button 
                      onClick={searchFood}
                      disabled={isSearching}
                      className={cn("absolute right-4 top-4 w-12 h-12 flex items-center justify-center rounded-xl transition-all", isSearching ? "text-natural-muted" : "text-natural-olive hover:bg-natural-olive/10")}
                    >
                      <Search className={cn("w-6 h-6", isSearching && "animate-spin")} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {searchResults.map((item, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="p-5 bg-natural-card border border-natural-line rounded-2xl flex items-center justify-between group hover:border-natural-olive/50 transition-all"
                      >
                        <div>
                          <h4 className="font-serif text-lg font-bold text-natural-ink-dark">{item.name}</h4>
                          <p className="text-xs text-natural-muted font-medium">{item.calories} kcal | P: {item.protein}g C: {item.carbs}g F: {item.fat}g</p>
                        </div>
                        <button 
                          onClick={() => {
                            setCurrentMeal(prev => ({ ...prev, items: [...prev.items, item] }));
                            setSearchResults([]);
                            setSearchQuery('');
                          }}
                          className="bg-natural-olive text-white w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-natural-olive/20 hover:scale-110 transition-transform"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-natural-muted uppercase tracking-[0.2em]">Meal Selection</h4>
                  <div className="space-y-3">
                    {currentMeal.items.length === 0 ? (
                      <p className="text-sm text-natural-muted italic px-2">No ingredients selected yet...</p>
                    ) : (
                      currentMeal.items.map((item, i) => (
                        <motion.div 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          key={i} 
                          className="flex items-center justify-between p-4 bg-natural-card-alt rounded-2xl border border-natural-line-light"
                        >
                          <span className="font-serif font-bold text-natural-ink-dark">{item.name}</span>
                          <div className="flex items-center gap-6">
                            <span className="font-serif font-bold text-natural-terracotta">{item.calories} kcal</span>
                            <button 
                              onClick={() => setCurrentMeal(prev => ({ ...prev, items: prev.items.filter((_, idx) => idx !== i) }))}
                              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-natural-terracotta/10 text-natural-muted hover:text-natural-terracotta transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="p-8 bg-natural-card-alt border-t border-natural-line-light flex items-center justify-between gap-6">
                <div className="flex-1">
                  <p className="text-[9px] text-natural-muted uppercase font-black tracking-widest mb-1">Estimated Energy</p>
                  <p className="text-3xl font-serif font-bold text-natural-terracotta leading-none">{currentMeal.items.reduce((a, b) => a + b.calories, 0)} <span className="text-xs font-sans">kcal</span></p>
                </div>
                <button 
                  onClick={addMeal}
                  disabled={currentMeal.items.length === 0}
                  className="px-10 py-5 bg-natural-olive text-white rounded-2xl font-bold uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-natural-olive/20 disabled:opacity-50 hover:scale-[1.02] active:scale-98 transition-all"
                >
                  Save Discovery
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
