
import React, { useState, useEffect } from 'react';
import { db, User, doc, getDoc, collection, query, where, getDocs } from '../firebase';
import { View } from '../App';

interface DashboardProps {
  user: User;
  onNavigate: (view: View) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate }) => {
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState<any>(null);
  const [weekLogs, setWeekLogs] = useState<any[]>([]);
  const [todayLog, setTodayLog] = useState<string[]>([]);
  const [userMetadata, setUserMetadata] = useState<any>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) setUserMetadata(userDoc.data());

        const planDoc = await getDoc(doc(db, 'growthPlans', user.uid));
        if (planDoc.exists()) setPlan(planDoc.data());

        const q = query(collection(db, 'dailyLogs'), where('userId', '==', user.uid));
        const logsSnap = await getDocs(q);
        const logs: any[] = [];
        logsSnap.forEach(doc => logs.push(doc.data()));
        setWeekLogs(logs);

        const todayStr = new Date().toISOString().split('T')[0];
        const tLogDoc = await getDoc(doc(db, 'dailyLogs', `${user.uid}_${todayStr}`));
        if (tLogDoc.exists()) setTodayLog(tLogDoc.data().completed || []);
      } catch (e) {
        console.warn("Sync notice:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.uid]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[500px]">
      <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-8"></div>
      <p className="text-[12px] font-black text-slate-400 uppercase tracking-[0.4em]">Gathering your progress...</p>
    </div>
  );

  const firstName = userMetadata?.firstName || 'Disciple';
  const honorific = userMetadata?.gender || 'Brother';
  const totalWeeklyTarget = plan?.goals?.reduce((acc: number, g: any) => acc + g.weeklyTarget, 0) || 0;
  const totalCompletedThisWeek = weekLogs.reduce((acc: number, log: any) => acc + (log.completed?.length || 0), 0);
  const progressPercent = totalWeeklyTarget > 0 ? Math.round((totalCompletedThisWeek / totalWeeklyTarget) * 100) : 0;
  const pendingTasks = plan?.goals?.filter((g: any) => g.weeklyTarget > 0 && !todayLog.includes(g.type)) || [];

  return (
    <div className="space-y-12 animate-fade-in">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <p className="text-[14px] font-bold text-emerald-600 mb-1 opacity-80 uppercase tracking-[0.3em] italic">Blessed be your journey,</p>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-[-0.05em] italic leading-none">{honorific} {firstName}</h1>
        </div>
        <div className="flex items-center gap-6 bg-white/80 backdrop-blur-xl p-4 pr-10 rounded-[2.5rem] border border-white shadow-xl shadow-slate-200/50 cursor-pointer group hover:-translate-y-1 transition-all" onClick={() => onNavigate(View.PROFILE)}>
          <img src={userMetadata?.photoURL || user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} className="w-16 h-16 rounded-3xl bg-slate-50 object-cover shadow-inner" alt="Profile" />
          <div className="flex flex-col">
            <span className="text-lg font-black text-slate-800 leading-tight">Faithful Steward</span>
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-[0.2em]">Rank: Growing Vine</span>
          </div>
        </div>
      </header>

      {!plan ? (
        <div className="bg-gradient-to-br from-slate-900 to-black rounded-[5rem] p-16 md:p-24 text-white shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 max-w-4xl">
            <h2 className="text-6xl md:text-8xl font-black tracking-[-0.06em] mb-10 leading-[0.9]">Your spiritual map awaits, seeker.</h2>
            <p className="text-xl md:text-2xl text-slate-300 font-medium leading-relaxed mb-16 italic max-w-2xl">Establish your weekly disciplines today to activate your daily calendar and unlock growth metrics.</p>
            <button onClick={() => onNavigate(View.TASKS)} className="bg-emerald-500 text-white px-20 py-8 rounded-full font-black text-sm uppercase tracking-[0.4em] shadow-2xl hover:bg-emerald-600 hover:scale-105 transition-all">Set Up Plan <i className="fas fa-arrow-right ml-4"></i></button>
          </div>
          <i className="fas fa-seedling absolute -right-32 -bottom-32 text-white/5 text-[600px] pointer-events-none group-hover:rotate-12 transition-transform duration-1000"></i>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-10">
            <div className="bg-white/70 backdrop-blur-3xl rounded-[4rem] p-10 md:p-16 border border-white shadow-2xl shadow-slate-200/50 relative overflow-hidden group">
              <div className="flex justify-between items-start mb-16 relative z-10">
                <div>
                  <h3 className="text-4xl font-black text-slate-800 tracking-tight mb-3">Weekly Consistency</h3>
                  <p className="text-slate-400 font-medium italic text-xl leading-snug">Maintaining {totalWeeklyTarget} spiritual pillars</p>
                </div>
                <div className="text-right">
                  <span className="text-7xl font-black text-emerald-600 tracking-tighter">{progressPercent}%</span>
                  <p className="text-[12px] font-black text-slate-300 uppercase tracking-[0.4em] mt-3">Kingdom Stature</p>
                </div>
              </div>
              <div className="w-full bg-slate-100/60 h-8 rounded-full overflow-hidden mb-16 shadow-inner p-1.5 relative z-10">
                 <div className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all duration-[2s] ease-out shadow-lg" style={{ width: `${progressPercent}%` }}></div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 relative z-10">
                 {plan.goals.filter((g: any) => g.weeklyTarget > 0).slice(0, 4).map((goal: any, i: number) => {
                   const completedCount = weekLogs.filter(log => log.completed?.includes(goal.type)).length;
                   return (
                    <div key={i} className="bg-white/60 p-8 rounded-[2.5rem] border border-white shadow-sm hover:translate-y-[-8px] transition-all hover:shadow-xl group/card">
                      <div className="flex items-center gap-4 mb-4">
                        <i className={`fas ${goal.icon} ${goal.color} text-sm group-hover/card:scale-125 transition-transform`}></i>
                        <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] truncate">{goal.type}</span>
                      </div>
                      <p className="text-4xl font-black text-slate-800 leading-none tracking-tighter">{completedCount}<span className="text-sm text-slate-300 ml-1 font-bold">/{goal.weeklyTarget}</span></p>
                    </div>
                   );
                 })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-10">
            <div className="bg-white/70 backdrop-blur-3xl rounded-[4rem] p-12 border border-white shadow-2xl shadow-slate-200/50">
              <h3 className="text-3xl font-black text-slate-800 tracking-tight mb-12">Today's Focus</h3>
              <div className="space-y-10">
                {pendingTasks.length > 0 ? pendingTasks.slice(0, 3).map((task: any, i: number) => (
                  <div key={i} className="flex items-center gap-6 group/item cursor-pointer" onClick={() => onNavigate(View.TASKS)}>
                    <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-400 group-hover/item:bg-emerald-100 group-hover/item:text-emerald-700 transition-all border border-transparent shadow-sm"><i className={`fas ${task.icon} text-xl`}></i></div>
                    <div className="flex-1"><p className="text-lg font-black text-slate-800 tracking-tight">{task.type}</p><p className="text-[12px] font-bold text-slate-400 italic">"Awaiting devotion"</p></div>
                    <i className="fas fa-arrow-right-long text-slate-100 group-hover/item:text-emerald-500 transition-all"></i>
                  </div>
                )) : (
                  <div className="py-12 text-center">
                    <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl shadow-emerald-100"><i className="fas fa-check text-3xl"></i></div>
                    <p className="text-xl font-black text-slate-800 tracking-tight">Well done, servant!</p>
                  </div>
                )}
                <button onClick={() => onNavigate(View.TASKS)} className="w-full mt-12 py-7 bg-slate-900 text-white rounded-[2.5rem] font-black text-[11px] uppercase tracking-[0.4em] shadow-2xl hover:bg-emerald-600 transition-all">Daily Calendar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
