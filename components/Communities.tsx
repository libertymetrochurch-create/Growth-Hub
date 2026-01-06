
import React from 'react';
import { User } from '../firebase';

interface CommunitiesProps {
  user: User;
}

const Communities: React.FC<CommunitiesProps> = ({ user }) => {
  const groups = [
    { 
      id: 'abj', 
      name: 'Abuja Discipleship Hub', 
      members: 142, 
      discipler: 'Pastor Emmanuel', 
      color: 'bg-emerald-600', 
      location: 'FCT Abuja',
      nextMeeting: 'Sunday, 4 PM'
    },
    { 
      id: 'ogb', 
      name: 'Ogbomoso Campus Hub', 
      members: 95, 
      discipler: 'Bro. Solomon', 
      color: 'bg-indigo-600', 
      location: 'Oyo State',
      nextMeeting: 'Friday, 5 PM'
    },
    { 
      id: 'phc', 
      name: 'Port Harcourt Shore', 
      members: 168, 
      discipler: 'Sis. Victoria', 
      color: 'bg-blue-600', 
      location: 'Rivers State',
      nextMeeting: 'Saturday, 10 AM'
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      <header>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Local Communities</h1>
        <p className="text-slate-500 font-medium">Find your tribe. Walk with others who are on the same path.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {groups.map(group => (
          <div key={group.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
            <div className={`${group.color} h-32 p-6 text-white relative`}>
              <div className="relative z-10">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">{group.location}</p>
                <h3 className="text-xl font-bold mt-1">{group.name}</h3>
              </div>
              <i className="fas fa-mosque absolute right-4 bottom-4 text-white/10 text-6xl group-hover:scale-110 transition-transform"></i>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${group.discipler}`} className="w-12 h-12 rounded-full bg-slate-50 border-2 border-slate-100" alt="Discipler" />
                <div>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Main Discipler</p>
                  <p className="font-bold text-slate-800">{group.discipler}</p>
                </div>
              </div>
              
              <div className="space-y-3 mb-8">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500"><i className="fas fa-users mr-2"></i> Members</span>
                  <span className="font-bold text-slate-800">{group.members}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500"><i className="fas fa-calendar-day mr-2"></i> Next Meeting</span>
                  <span className="font-bold text-emerald-600">{group.nextMeeting}</span>
                </div>
              </div>

              <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-colors shadow-lg shadow-slate-200">
                JOIN THIS HUB
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8">
        <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-3xl flex items-center justify-center text-3xl shrink-0">
          <i className="fas fa-handshake-angle"></i>
        </div>
        <div className="flex-1 text-center md:text-left">
          <h3 className="text-2xl font-black text-slate-900 mb-2">Accountability Partner</h3>
          <p className="text-slate-500 max-w-lg">Each month, you are paired with one person from your city hub for daily check-ins.</p>
        </div>
        <button className="px-8 py-4 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-100 transition-colors">
          REQUEST PAIRING
        </button>
      </div>
    </div>
  );
};

export default Communities;
