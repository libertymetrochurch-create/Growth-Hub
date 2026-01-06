
import React, { useState, useEffect } from 'react';
import { db, User, doc, getDoc, setDoc } from '../firebase';

interface TaskManagerProps {
  user: User;
}

type DisciplineType = 'Word Study' | 'Prayer' | 'Fasting' | 'Community' | 'Evangelism' | 'Praise' | 'Giving';

interface DisciplineGoal {
  type: DisciplineType;
  weeklyTarget: number;
  icon: string;
  color: string;
  bgColor: string;
  accent: string;
}

const TaskManager: React.FC<TaskManagerProps> = ({ user }) => {
  const [loading, setLoading] = useState(true);
  const [goals, setGoals] = useState<DisciplineGoal[]>([
    { type: 'Word Study', weeklyTarget: 0, icon: 'fa-book-open-reader', color: 'text-emerald-600', bgColor: 'bg-emerald-50', accent: '#10b981' },
    { type: 'Prayer', weeklyTarget: 0, icon: 'fa-hands-praying', color: 'text-blue-600', bgColor: 'bg-blue-50', accent: '#3b82f6' },
    { type: 'Fasting', weeklyTarget: 0, icon: 'fa-utensils-slash', color: 'text-orange-600', bgColor: 'bg-orange-50', accent: '#f97316' },
    { type: 'Community', weeklyTarget: 0, icon: 'fa-users-rays', color: 'text-purple-600', bgColor: 'bg-purple-50', accent: '#a855f7' },
    { type: 'Evangelism', weeklyTarget: 0, icon: 'fa-bullhorn', color: 'text-rose-600', bgColor: 'bg-rose-50', accent: '#f43f5e' },
    { type: 'Praise', weeklyTarget: 0, icon: 'fa-music', color: 'text-amber-600', bgColor: 'bg-amber-50', accent: '#f59e0b' },
    { type: 'Giving', weeklyTarget: 0, icon: 'fa-hand-holding-heart', color: 'text-indigo-600', bgColor: 'bg-indigo-50', accent: '#6366f1' },
  ]);

  const [expandedCard, setExpandedCard] = useState<'today' | 'plan' | null>(null);
  const [planStep, setPlanStep] = useState(0); 
  const [isPlanConfirmed, setIsPlanConfirmed] = useState(false);
  const [todayCompleted, setTodayCompleted] = useState<DisciplineType[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showConfirmationMsg, setShowConfirmationMsg] = useState(false);

  useEffect(() => {
    const loadPersistence = async () => {
      try {
        const planDoc = await getDoc(doc(db, 'growthPlans', user.uid));
        if (planDoc.exists()) {
          const data = planDoc.data();
          setGoals(data.goals);
          setIsPlanConfirmed(true);
          setExpandedCard('today');
        } else {
          setExpandedCard('plan');
          setPlanStep(0);
        }
        await fetchDailyLog(selectedDate);
      } catch (e) {
        console.error("Persistence error:", e);
      } finally {
        setLoading(false);
      }
    };
    loadPersistence();
  }, [user.uid]);

  useEffect(() => {
    if (isPlanConfirmed) {
      fetchDailyLog(selectedDate);
    }
  }, [selectedDate, isPlanConfirmed]);

  const fetchDailyLog = async (date: string) => {
    try {
      const logDoc = await getDoc(doc(db, 'dailyLogs', `${user.uid}_${date}`));
      if (logDoc.exists()) {
        setTodayCompleted(logDoc.data().completed || []);
      } else {
        setTodayCompleted([]);
      }
    } catch (e) {
      console.error("Log fetch error:", e);
    }
  };

  const savePlan = async () => {
    try {
      await setDoc(doc(db, 'growthPlans', user.uid), {
        userId: user.uid,
        goals: goals,
        updatedAt: Date.now()
      });
      setIsPlanConfirmed(true);
      setPlanStep(9);
      setShowConfirmationMsg(true);
      setTimeout(() => setShowConfirmationMsg(false), 5000);
    } catch (e) {
      console.error("Save error:", e);
    }
  };

  const handleToggleLog = async (type: DisciplineType) => {
    const updated = todayCompleted.includes(type) 
      ? todayCompleted.filter(t => t !== type)
      : [...todayCompleted, type];
    
    setTodayCompleted(updated);
    try {
      await setDoc(doc(db, 'dailyLogs', `${user.uid}_${selectedDate}`), {
        userId: user.uid,
        date: selectedDate,
        completed: updated,
        timestamp: Date.now()
      });
    } catch (e) {
      console.error("Log error:", e);
    }
  };

  const handleNextStep = () => {
    if (planStep === 7) setPlanStep(8);
    else setPlanStep(prev => prev + 1);
  };

  const handlePrevStep = () => setPlanStep(prev => Math.max(0, prev - 1));

  const applyTemplate = (template: 'beginner' | 'evangelist' | 'consecrated') => {
    const newGoals = [...goals];
    if (template === 'beginner') {
      newGoals.forEach(g => {
        if (['Word Study', 'Prayer', 'Praise'].includes(g.type)) g.weeklyTarget = 7;
        else if (g.type === 'Giving') g.weeklyTarget = 1;
        else g.weeklyTarget = 2;
      });
    } else if (template === 'evangelist') {
      newGoals.forEach(g => {
        if (g.type === 'Evangelism' || g.type === 'Community') g.weeklyTarget = 5;
        else if (['Word Study', 'Prayer'].includes(g.type)) g.weeklyTarget = 7;
        else g.weeklyTarget = 2;
      });
    } else if (template === 'consecrated') {
      newGoals.forEach(g => {
        if (g.type === 'Fasting') g.weeklyTarget = 3;
        else g.weeklyTarget = 6;
      });
    }
    setGoals(newGoals);
    setPlanStep(8);
  };

  const totalWeeklyTarget = goals.reduce((acc, curr) => acc + curr.weeklyTarget, 0);
  const currentGoal = planStep >= 1 && planStep <= 7 ? goals[planStep - 1] : null;

  if (loading) return (
    <div className="p-10 md:p-20 text-center flex flex-col items-center justify-center min-h-[400px]">
      <i className="fas fa-dove animate-bounce text-emerald-500 text-5xl md:text-6xl mb-6"></i>
      <p className="font-black text-slate-400 uppercase tracking-widest text-xs">Peace be with you... Loading your journey.</p>
    </div>
  );

  return (
    <div className="space-y-6 md:space-y-10 animate-fade-in font-sans pb-32">
      {/* Toast Notification */}
      {showConfirmationMsg && (
        <div className="fixed top-4 md:top-10 right-4 md:right-10 z-[100] bg-emerald-600 text-white px-6 md:px-8 py-4 md:py-5 rounded-[1.5rem] md:rounded-[2rem] shadow-2xl animate-slide-up flex items-center gap-3 md:gap-4 border border-emerald-500 backdrop-blur-md max-w-[calc(100vw-32px)]">
          <i className="fas fa-check-circle text-xl md:text-2xl shrink-0"></i>
          <div>
            <p className="font-black text-[9px] md:text-xs uppercase tracking-widest">Victory!</p>
            <p className="text-xs md:text-sm font-medium">Recorded, Brother.</p>
          </div>
        </div>
      )}

      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
        <div>
          <p className="text-[10px] md:text-[12px] font-bold text-emerald-600 mb-1 uppercase tracking-widest opacity-80 italic text-center md:text-left">Grace & Stewardship</p>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter italic text-center md:text-left leading-none">Disciplines</h1>
        </div>
        {!isPlanConfirmed && (
          <div className="bg-emerald-50 border border-emerald-200 px-4 md:px-6 py-3 md:py-4 rounded-2xl md:rounded-[2rem] flex items-center justify-center gap-3 md:gap-4 shadow-sm animate-pulse">
             <i className="fas fa-hand-holding-heart text-emerald-600 text-lg md:text-xl"></i>
             <p className="text-[10px] md:text-xs font-bold text-emerald-800 italic">"Delight yourself..." Let's start.</p>
          </div>
        )}
      </header>

      <div className="flex flex-col gap-6 md:gap-10">
        {/* STEP 1: PROGRESSIVE WIZARD */}
        <div 
          className={`group bg-white/40 backdrop-blur-2xl rounded-3xl md:rounded-[3rem] border transition-all duration-700 overflow-hidden relative ${
            expandedCard === 'plan' 
              ? 'border-emerald-200 shadow-2xl shadow-emerald-500/10' 
              : 'border-white shadow-xl shadow-slate-200/50 cursor-pointer hover:border-emerald-200 hover:shadow-[0_0_50px_rgba(16,185,129,0.1)]'
          }`}
          onClick={() => expandedCard !== 'plan' && setExpandedCard('plan')}
        >
          <div className="p-6 md:p-10 flex items-center justify-between">
            <div className="flex items-center gap-4 md:gap-8">
              <div className={`w-12 h-12 md:w-20 md:h-20 rounded-xl md:rounded-[2rem] flex items-center justify-center text-xl md:text-3xl transition-all duration-500 ${
                expandedCard === 'plan' ? 'bg-emerald-600 text-white shadow-2xl shadow-emerald-300' : 'bg-slate-100 text-slate-400'
              }`}>
                <i className={`fas ${isPlanConfirmed ? 'fa-pen-to-square' : 'fa-compass'}`}></i>
              </div>
              <div>
                <div className="flex items-center gap-2 md:gap-3">
                  <span className="bg-slate-900 text-white text-[8px] md:text-[9px] font-black px-2 md:px-3 py-0.5 md:py-1 rounded-full uppercase tracking-tighter">Step 1</span>
                  <h2 className="text-xl md:text-3xl font-black text-slate-800 tracking-tight">Growth Plan</h2>
                </div>
                <p className="text-[9px] md:text-[11px] font-black text-slate-400 uppercase tracking-widest mt-0.5 md:mt-1">
                  {isPlanConfirmed ? 'Review commitments' : 'Map your rhythm'}
                </p>
              </div>
            </div>
          </div>

          {expandedCard === 'plan' && (
            <div className="px-6 md:px-12 pb-10 md:pb-14 transition-all duration-500">
              {planStep === 0 && (
                <div className="animate-slide-up space-y-8 md:space-y-12">
                  <div className="bg-emerald-600/5 p-6 md:p-10 rounded-2xl md:rounded-[3rem] border border-emerald-500/10 flex items-start gap-4 md:gap-8">
                    <div className="w-10 h-10 md:w-14 md:h-14 bg-white text-emerald-600 rounded-xl md:rounded-3xl flex items-center justify-center text-xl md:text-2xl shadow-xl shadow-emerald-100/50 shrink-0">
                      <i className="fas fa-scroll"></i>
                    </div>
                    <div className="flex-1">
                      <p className="text-[9px] md:text-[11px] font-black text-emerald-600 uppercase tracking-widest mb-1">A Wise Beginning</p>
                      <p className="text-sm md:text-base text-emerald-900 font-medium leading-relaxed italic">
                        Choose a pre-designed path or craft your own weekly commitment below.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
                     {[
                       { id: 'beginner', title: "Foundation", desc: "For new believers establishing roots.", icon: 'fa-seedling', color: 'bg-emerald-50 text-emerald-600' },
                       { id: 'evangelist', title: "Light-Bearer", desc: "Focus on outreach and community hub.", icon: 'fa-anchor', color: 'bg-blue-50 text-blue-600' },
                       { id: 'consecrated', title: "Inner Court", desc: "Intense prayer and fasting rhythm.", icon: 'fa-fire', color: 'bg-orange-50 text-orange-600' }
                     ].map((path) => (
                       <button 
                        key={path.id}
                        onClick={(e) => { e.stopPropagation(); applyTemplate(path.id as any); }}
                        className="bg-white/60 p-6 md:p-10 rounded-3xl border border-white hover:border-emerald-500 hover:bg-white transition-all group text-left shadow-sm"
                       >
                         <div className={`w-10 h-10 md:w-14 md:h-14 ${path.color} rounded-xl md:rounded-2xl flex items-center justify-center text-lg md:text-2xl mb-4 md:mb-8 shadow-inner transition-transform group-hover:scale-110`}>
                           <i className={`fas ${path.icon}`}></i>
                         </div>
                         <h4 className="text-xl md:text-2xl font-black text-slate-800 mb-2 md:mb-3 tracking-tighter">{path.title}</h4>
                         <p className="text-xs text-slate-500 font-medium mb-4 md:mb-8 leading-relaxed">{path.desc}</p>
                         <span className="text-[9px] md:text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2 group-hover:translate-x-2 transition-all">Select Path <i className="fas fa-magic"></i></span>
                       </button>
                     ))}
                  </div>

                  <div className="text-center pt-4 md:pt-8">
                    <button 
                      onClick={handleNextStep} 
                      className="px-10 md:px-16 py-4 md:py-6 bg-slate-900 text-white rounded-full font-black text-[10px] md:text-xs uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all shadow-slate-200"
                    >
                      Custom Plan <i className="fas fa-wand-magic-sparkles ml-2 md:ml-3"></i>
                    </button>
                  </div>
                </div>
              )}

              {planStep >= 1 && planStep <= 7 && currentGoal && (
                <div className="animate-slide-up flex flex-col items-center py-6 md:py-10 max-w-2xl mx-auto text-center">
                  <div className="w-20 h-20 md:w-28 md:h-28 bg-white rounded-[2rem] md:rounded-[2.5rem] flex items-center justify-center text-3xl md:text-5xl mb-6 md:mb-10 shadow-xl border border-white/50 transition-transform duration-500 hover:scale-110" style={{ color: currentGoal.accent }}>
                    <i className={`fas ${currentGoal.icon}`}></i>
                  </div>
                  <h3 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter mb-2 md:mb-4 leading-none">{currentGoal.type}</h3>
                  <p className="text-slate-500 font-medium mb-10 md:mb-16 italic text-base md:text-lg max-w-md leading-snug">"How many days a week?"</p>
                  
                  <div className="w-full space-y-8 md:space-y-12 px-2 md:px-6">
                    <div className="flex justify-between items-end">
                      <div className="flex flex-col items-start">
                        <span className="text-[9px] md:text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Weekly Commitment</span>
                        <span className="text-3xl md:text-5xl font-black tracking-tighter text-slate-900">{currentGoal.weeklyTarget} <span className="text-sm md:text-xl text-slate-300">Days</span></span>
                      </div>
                      <div className="text-right">
                        <span className="text-[8px] md:text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-3 md:px-4 py-1 rounded-full border border-emerald-100">
                          {currentGoal.weeklyTarget === 7 ? 'Perfect' : 'Faithful'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="relative pt-4">
                      <input 
                        type="range" min="0" max="7" 
                        value={currentGoal.weeklyTarget} 
                        onChange={(e) => {
                          const newGoals = [...goals];
                          newGoals[planStep - 1].weeklyTarget = parseInt(e.target.value);
                          setGoals(newGoals);
                        }}
                        className="w-full cursor-pointer h-3 md:h-5 rounded-full appearance-none bg-slate-100/40 p-1"
                        style={{
                          background: `linear-gradient(to right, ${currentGoal.accent} 0%, ${currentGoal.accent} ${(currentGoal.weeklyTarget / 7) * 100}%, transparent ${(currentGoal.weeklyTarget / 7) * 100}%, transparent 100%)`
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between w-full mt-16 md:mt-24 gap-4 md:gap-8">
                    <button onClick={handlePrevStep} className="flex-1 py-4 md:py-6 bg-slate-100 text-slate-400 rounded-2xl md:rounded-[2rem] font-black text-[9px] md:text-[11px] uppercase tracking-widest hover:bg-slate-200 transition-all">Back</button>
                    <button onClick={handleNextStep} className="flex-[2] py-4 md:py-6 bg-slate-900 text-white rounded-2xl md:rounded-[2rem] font-black text-[9px] md:text-[11px] uppercase tracking-widest shadow-2xl hover:scale-[1.03] transition-all">
                      {planStep === 7 ? 'Review Plan' : 'Next'} <i className="fas fa-chevron-right ml-2 md:ml-3"></i>
                    </button>
                  </div>
                </div>
              )}

              {planStep === 8 && (
                <div className="animate-slide-up space-y-8 md:space-y-12 max-w-4xl mx-auto py-6 md:py-8">
                   <div className="text-center">
                     <h3 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter mb-2 md:mb-4 leading-none">Breakdown</h3>
                     <p className="text-slate-400 font-medium italic text-sm md:text-lg">"The Lord loves a cheerful giver of time."</p>
                   </div>

                   <div className="bg-white/60 backdrop-blur-3xl border border-white rounded-[2rem] md:rounded-[4rem] p-6 md:p-12 shadow-xl relative overflow-hidden group">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 md:gap-x-16 gap-y-4 md:gap-y-8 mb-8 md:mb-16">
                         {goals.map((g, i) => (
                           <div key={i} className="flex items-center justify-between border-b border-slate-50 pb-4 md:pb-6 group/item transition-all hover:translate-x-2">
                              <div className="flex items-center gap-3 md:gap-5">
                                <div className={`w-8 h-8 md:w-12 md:h-12 ${g.bgColor} ${g.color} rounded-lg md:rounded-2xl flex items-center justify-center text-sm md:text-lg shadow-sm group-hover/item:scale-110`}>
                                  <i className={`fas ${g.icon}`}></i>
                                </div>
                                <span className="font-bold text-slate-800 text-sm md:text-base tracking-tight">{g.type}</span>
                              </div>
                              <span className="font-black text-slate-900 text-base md:text-xl">{g.weeklyTarget} <span className="text-[8px] md:text-xs text-slate-300 font-bold uppercase tracking-widest ml-1">Days/Wk</span></span>
                           </div>
                         ))}
                      </div>

                      <div className="bg-slate-900 p-6 md:p-10 rounded-2xl md:rounded-[3rem] text-white flex flex-col md:flex-row justify-between items-center gap-4 md:gap-8 relative overflow-hidden">
                        <div className="relative z-10 text-center md:text-left">
                          <span className="text-[9px] md:text-[11px] font-black uppercase tracking-widest text-emerald-400 mb-1 md:mb-2 block">Devotional Frequency</span>
                          <span className="text-2xl md:text-4xl font-black">{totalWeeklyTarget} Acts / week</span>
                        </div>
                        <div className="relative z-10 text-center md:text-right">
                          <span className="text-[10px] md:text-[11px] font-black uppercase tracking-widest text-slate-400 mb-1 md:mb-2 block">Level</span>
                          <span className="text-sm md:text-xl font-bold text-emerald-400 italic bg-white/5 px-4 md:px-6 py-1 md:py-2 rounded-full border border-white/10">"Faithful Steward"</span>
                        </div>
                      </div>
                   </div>

                   <div className="flex flex-col md:flex-row gap-4 md:gap-8">
                      <button onClick={() => setPlanStep(1)} className="flex-1 py-4 md:py-6 border-2 border-slate-100 text-slate-400 rounded-2xl md:rounded-[2rem] font-black text-[9px] md:text-[11px] uppercase tracking-widest hover:border-emerald-300 hover:text-emerald-600 transition-all">Adjust Plan</button>
                      <button onClick={savePlan} className="flex-[2] py-4 md:py-6 bg-emerald-600 text-white rounded-2xl md:rounded-[2rem] font-black text-[9px] md:text-[11px] uppercase tracking-widest shadow-2xl hover:bg-emerald-700 hover:scale-[1.02] transition-all">Confirm Offering</button>
                   </div>
                </div>
              )}

              {planStep === 9 && (
                <div className="animate-slide-up py-10 md:py-20 text-center space-y-8 md:space-y-12 max-w-xl mx-auto">
                  <div className="w-20 h-20 md:w-32 md:h-32 bg-emerald-600 text-white rounded-[2rem] md:rounded-[3rem] flex items-center justify-center text-4xl md:text-5xl mx-auto shadow-2xl animate-bounce">
                    <i className="fas fa-check"></i>
                  </div>
                  <div>
                    <h3 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tighter mb-4 md:mb-6 leading-none">Amen! Confirmed.</h3>
                    <p className="text-slate-500 font-medium leading-relaxed italic text-sm md:text-lg mb-8 md:mb-12 px-4">
                      "Well done, servant." Roadmap active. Grace abound to you.
                    </p>
                    <button 
                      onClick={() => setExpandedCard('today')} 
                      className="px-10 md:px-16 py-4 md:py-6 bg-slate-900 text-white rounded-full font-black text-[10px] md:text-xs uppercase tracking-widest shadow-2xl transition-all"
                    >
                      Begin Logging <i className="fas fa-arrow-right ml-2 md:ml-3"></i>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* STEP 2: DAILY CALENDAR STRIP */}
        <div 
          className={`group bg-white/40 backdrop-blur-2xl rounded-3xl md:rounded-[3rem] border transition-all duration-700 overflow-hidden ${
            expandedCard === 'today' 
              ? 'border-emerald-200 shadow-2xl shadow-emerald-500/10' 
              : `border-white shadow-xl shadow-slate-200/50 ${!isPlanConfirmed ? 'opacity-40 grayscale pointer-events-none' : 'cursor-pointer hover:border-emerald-200 hover:shadow-[0_0_40px_rgba(16,185,129,0.15)]'}`
          }`}
          onClick={() => isPlanConfirmed && expandedCard !== 'today' && setExpandedCard('today')}
        >
          <div className="p-6 md:p-10 flex items-center justify-between">
            <div className="flex items-center gap-4 md:gap-8">
              <div className={`w-12 h-12 md:w-20 md:h-20 rounded-xl md:rounded-[2rem] flex items-center justify-center text-xl md:text-3xl transition-all duration-500 ${
                expandedCard === 'today' ? 'bg-emerald-600 text-white shadow-2xl shadow-emerald-300' : 'bg-slate-100 text-slate-400'
              }`}>
                <i className="fas fa-calendar-check"></i>
              </div>
              <div>
                <div className="flex items-center gap-2 md:gap-3">
                  <span className="bg-slate-900 text-white text-[8px] md:text-[9px] font-black px-2 md:px-3 py-0.5 md:py-1 rounded-full uppercase tracking-tighter">Step 2</span>
                  <h2 className="text-xl md:text-3xl font-black text-slate-800 tracking-tight">Daily Log</h2>
                </div>
                <p className="text-[9px] md:text-[11px] font-black text-slate-400 uppercase tracking-widest mt-0.5 md:mt-1">
                  For <span className="text-emerald-600 font-black">{new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </p>
              </div>
            </div>
          </div>

          {expandedCard === 'today' && (
            <div className="px-6 md:px-12 pb-10 md:pb-14 animate-slide-up">
              <div className="flex gap-3 md:gap-4 mb-10 md:mb-14 overflow-x-auto pb-4 px-1 no-scrollbar scroll-smooth">
                {[...Array(7)].map((_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (6 - i));
                  const dStr = d.toISOString().split('T')[0];
                  const isActive = dStr === selectedDate;
                  const isToday = dStr === new Date().toISOString().split('T')[0];
                  return (
                    <button 
                      key={i} 
                      onClick={() => setSelectedDate(dStr)}
                      className={`flex-shrink-0 w-16 h-20 md:w-24 md:h-28 rounded-2xl md:rounded-[2rem] flex flex-col items-center justify-center border-2 transition-all relative ${
                        isActive 
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl shadow-emerald-900/20 scale-105 z-10' 
                          : 'bg-white border-slate-50 text-slate-400 hover:border-emerald-200 hover:text-emerald-600'
                      }`}
                    >
                      <span className="text-[8px] md:text-[11px] font-black uppercase opacity-60 mb-1 md:mb-2">{d.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                      <span className="text-xl md:text-3xl font-black tracking-tighter leading-none">{d.getDate()}</span>
                      {isToday && !isActive && <div className="absolute bottom-2 md:bottom-3 w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-sm"></div>}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                {goals.filter(g => g.weeklyTarget > 0).map((goal) => {
                  const isDone = todayCompleted.includes(goal.type);
                  return (
                    <button 
                      key={goal.type}
                      onClick={() => handleToggleLog(goal.type)}
                      className={`group/task relative flex flex-col p-6 md:p-10 rounded-3xl md:rounded-[3rem] border-2 transition-all duration-500 text-left overflow-hidden ${
                        isDone 
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl md:shadow-2xl translate-y-[-4px]' 
                          : 'bg-white border-white shadow-lg md:shadow-xl hover:border-emerald-100'
                      }`}
                    >
                      <div className={`w-12 h-12 md:w-16 md:h-16 ${isDone ? 'bg-white/20 text-white shadow-inner' : goal.bgColor + ' ' + goal.color} rounded-xl md:rounded-[1.5rem] flex items-center justify-center text-xl md:text-3xl mb-4 md:mb-8 shadow-sm transition-all group-hover/task:scale-110`}>
                        <i className={`fas ${goal.icon}`}></i>
                      </div>
                      <h3 className={`text-xl md:text-2xl font-black tracking-tight mb-1 md:mb-3 ${isDone ? 'text-white' : 'text-slate-800'}`}>{goal.type}</h3>
                      <div className="flex justify-between items-center mt-auto">
                        <span className={`text-[8px] md:text-[10px] font-black uppercase tracking-widest ${isDone ? 'text-emerald-100' : 'text-slate-400'}`}>
                          {isDone ? 'Done' : 'Awaiting'}
                        </span>
                        <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all ${isDone ? 'bg-white text-emerald-600' : 'bg-slate-50 text-slate-200'}`}>
                          <i className={`fas ${isDone ? 'fa-check' : 'fa-plus'} text-xs`}></i>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none; height: 28px; width: 28px; border-radius: 10px;
          background: white; cursor: pointer; border: 3px solid #f8fafc; margin-top: -10px;
          @media (min-width: 768px) {
            height: 36px; width: 36px; border-radius: 14px; margin-top: -12px;
          }
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
        input[type=range]::-webkit-slider-thumb:hover { transform: scale(1.15) rotate(5deg); }
        input[type=range]::-webkit-slider-runnable-track { width: 100%; height: 10px; md:height: 14px; cursor: pointer; background: transparent; border-radius: 14px; }
        
        @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slide-up { animation: slideUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
};

export default TaskManager;
