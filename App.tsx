
import React, { useState, useEffect } from 'react';
import { auth, onAuthStateChanged, User, db, doc, getDoc } from './firebase';
import AuthScreen from './components/AuthScreen';
import Dashboard from './components/Dashboard';
import Navigation from './components/Navigation';
import Journal from './components/Journal';
import AIMentor from './components/AIMentor';
import SermonLibrary from './components/SermonLibrary';
import TaskManager from './components/TaskManager';
import Academy from './components/Academy';
import Communities from './components/Communities';
import LeaderboardView from './components/LeaderboardView';
import Profile from './components/Profile';
import BibleStudy from './components/BibleStudy';

export enum View {
  DASHBOARD = 'dashboard',
  JOURNAL = 'journal',
  MENTOR = 'mentor',
  BIBLE_STUDY = 'bible_study',
  LIBRARY = 'library',
  TASKS = 'tasks',
  ACADEMY = 'academy',
  COMMUNITIES = 'communities',
  LEADERBOARD = 'leaderboard',
  PROFILE = 'profile'
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingProfile, setCheckingProfile] = useState(false);
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setCheckingProfile(true);
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists() && userDoc.data().profileCompleted) {
            setCurrentView(View.DASHBOARD);
          } else {
            setCurrentView(View.PROFILE);
          }
        } catch (e) {
          console.error("Profile check error:", e);
        } finally {
          setCheckingProfile(false);
        }
      } else {
        // Reset state on logout
        setCurrentView(View.DASHBOARD);
      }
      setUser(currentUser as any);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleProfileComplete = () => {
    setCurrentView(View.DASHBOARD);
  };

  if (loading || checkingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] text-slate-900 font-sans">
        <div className="text-center animate-fade-in">
          <i className="fas fa-seedling text-5xl animate-bounce mb-6 text-emerald-600"></i>
          <p className="text-[12px] font-black uppercase tracking-[0.4em] text-slate-400">Tending to your space...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const renderView = () => {
    switch (currentView) {
      case View.DASHBOARD: return <Dashboard user={user} onNavigate={setCurrentView} />;
      case View.JOURNAL: return <Journal user={user} />;
      case View.MENTOR: return <AIMentor />;
      case View.BIBLE_STUDY: return <BibleStudy />;
      case View.LIBRARY: return <SermonLibrary />;
      case View.TASKS: return <TaskManager user={user} />;
      case View.ACADEMY: return <Academy />;
      case View.COMMUNITIES: return <Communities user={user} />;
      case View.LEADERBOARD: return <LeaderboardView user={user} />;
      case View.PROFILE: return <Profile user={user} onComplete={handleProfileComplete} />;
      default: return <Dashboard user={user} onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col lg:flex-row font-sans selection:bg-emerald-100 overflow-hidden">
      {/* Background Accents */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-100/30 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-white/40 rounded-full blur-[120px]"></div>
      </div>

      <Navigation 
        currentView={currentView} 
        setView={setCurrentView} 
        user={user} 
      />
      
      <main className="flex-1 relative z-10 overflow-y-auto h-screen lg:my-6 lg:mr-6 lg:rounded-[4rem] bg-white/40 backdrop-blur-3xl border border-white lg:shadow-2xl lg:shadow-slate-200/50 transition-all duration-500">
        <div className="max-w-[1400px] mx-auto p-6 md:p-14 pb-32 lg:pb-14">
          {renderView()}
        </div>
      </main>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: scale(1); } }
        .animate-fade-in { animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
      `}</style>
    </div>
  );
};

export default App;
