
import React, { useState } from 'react';
import { User } from '../firebase';

interface LeaderboardViewProps {
  user: User;
}

const LeaderboardView: React.FC<LeaderboardViewProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'individual' | 'hub'>('individual');

  const individualLeaderboard = [
    { rank: 1, name: 'Samuel O.', completion: 98, streak: 15, avatar: 'Samuel', status: 'Consecrated' },
    { rank: 2, name: 'Favor P.', completion: 92, streak: 9, avatar: 'Favor', status: 'Rising Star' },
    { rank: 3, name: 'Blessing K.', completion: 88, streak: 12, avatar: 'Blessing', status: 'Disciple' },
    { rank: 4, name: 'You', completion: 78, streak: 8, avatar: user.uid, status: 'Active Servant', isMe: true },
    { rank: 5, name: 'David K.', completion: 65, streak: 4, avatar: 'David', status: 'Novice' },
  ];

  return (
    <div className="space-y-10 animate-fade-in font-sans">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="text-[12px] font-bold text-emerald-600 mb-1 uppercase tracking-widest opacity-80 italic">Faith Consistency</p>
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter">Leaderboard</h1>
        </div>
        
        <div className="bg-white/80 backdrop-blur p-1.5 rounded-2xl border border-white shadow-xl shadow-slate-200/40 flex self-start md:self-auto">
          <button 
            onClick={() => setActiveTab('individual')}
            className={`px-6 md:px-8 py-3 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === 'individual' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Individual
          </button>
          <button 
            onClick={() => setActiveTab('hub')}
            className={`px-6 md:px-8 py-3 rounded-xl text-[10px] md:text-xs font-black uppercase tracking-widest transition-all ${
              activeTab === 'hub' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Hubs
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white/70 backdrop-blur-md rounded-[2.5rem] p-6 md:p-8 border border-white shadow-xl shadow-slate-200/40">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[500px]">
              <thead>
                <tr className="text-[10px] font-black text-slate-300 uppercase tracking-widest border-b border-slate-50">
                  <th className="pb-8 pl-4">Pos</th>
                  <th className="pb-8">Disciple</th>
                  <th className="pb-8 text-center">Streak</th>
                  <th className="pb-8 text-right pr-4">Completion %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {individualLeaderboard.map((disciple, idx) => (
                  <tr key={idx} className={`group transition-all ${disciple.isMe ? 'bg-emerald-50/40' : 'hover:bg-slate-50/50'}`}>
                    <td className="py-8 pl-4">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm ${
                        idx === 0 ? 'bg-amber-100 text-amber-600' :
                        idx === 1 ? 'bg-slate-100 text-slate-500' :
                        idx === 2 ? 'bg-orange-100 text-orange-600' :
                        'text-slate-300'
                      }`}>
                        {disciple.rank}
                      </div>
                    </td>
                    <td className="py-8">
                      <div className="flex items-center gap-4">
                        <img 
                          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${disciple.avatar}`} 
                          className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-slate-100 border border-white shadow-sm" 
                          alt={disciple.name} 
                        />
                        <div>
                          <p className="text-sm font-black text-slate-800">{disciple.name}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{disciple.status}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-8 text-center">
                      <span className="text-orange-600 font-black text-sm px-3 py-1 bg-orange-50 rounded-full">
                        <i className="fas fa-fire mr-1 text-[10px]"></i> {disciple.streak}d
                      </span>
                    </td>
                    <td className="py-8 text-right pr-4">
                       <div className="flex flex-col items-end">
                         <span className="text-emerald-600 font-black text-xl md:text-2xl">{disciple.completion}%</span>
                         <div className="w-20 md:w-24 h-1 bg-slate-100 rounded-full mt-2 overflow-hidden">
                            <div className="bg-emerald-500 h-full" style={{ width: `${disciple.completion}%` }}></div>
                         </div>
                       </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-8">
           <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-10 text-white shadow-2xl relative overflow-hidden">
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-4 italic">System Logic</p>
              <h3 className="text-2xl font-black mb-6 leading-tight">Consistency Over Intensity</h3>
              <p className="text-slate-400 text-xs font-medium leading-relaxed mb-8">
                Points are awarded based on your **Completion Rate** relative to your own custom goals. Whether you commit to 1 hour or 10, consistency is what moves you up.
              </p>
              <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
                <i className="fas fa-circle-info text-emerald-500"></i>
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Update your plan in 'Disciplines'</p>
              </div>
           </div>

           <div className="bg-white/70 backdrop-blur-md rounded-[2.5rem] p-6 md:p-8 border border-white shadow-xl shadow-slate-200/40">
             <h4 className="text-sm font-black text-slate-800 mb-8 uppercase tracking-widest">Recent Milestone Acts</h4>
             <div className="space-y-8">
               {[
                 { action: '100% Completion', user: 'Blessing K.', time: '2h ago', icon: 'fa-check-double' },
                 { action: '7 Day Streak', user: 'Samuel O.', time: '5h ago', icon: 'fa-fire' },
                 { action: 'Target Met', user: 'Favor P.', time: '12h ago', icon: 'fa-bullseye' },
               ].map((item, i) => (
                 <div key={i} className="flex items-center gap-4">
                   <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                     <i className={`fas ${item.icon} text-[10px]`}></i>
                   </div>
                   <div className="flex-1">
                     <p className="text-xs font-black text-slate-800">{item.user}</p>
                     <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tight">{item.action}</p>
                   </div>
                   <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">{item.time}</span>
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardView;
