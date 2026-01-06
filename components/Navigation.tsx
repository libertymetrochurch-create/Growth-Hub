
import React, { useState, useRef, useEffect } from 'react';
import { View } from '../App';
import { auth, signOut, User } from '../firebase';

interface NavigationProps {
  currentView: View;
  setView: (view: View) => void;
  user: User;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, setView, user }) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const mobileNavRef = useRef<HTMLElement>(null);

  const navItems = [
    { id: View.DASHBOARD, label: 'Home', icon: 'fa-house-chimney' },
    { id: View.TASKS, label: 'Tasks', icon: 'fa-calendar-check' },
    { id: View.LIBRARY, label: 'Library', icon: 'fa-book-open' },
    { id: View.ACADEMY, label: 'Learn', icon: 'fa-graduation-cap' },
    { id: View.BIBLE_STUDY, label: 'Scribe', icon: 'fa-feather-pointed' },
    { id: View.JOURNAL, label: 'Reflect', icon: 'fa-pen-clip' },
    { id: View.COMMUNITIES, label: 'Hubs', icon: 'fa-users-rays' },
    { id: View.LEADERBOARD, label: 'Standings', icon: 'fa-ranking-star' },
    { id: View.PROFILE, label: 'Profile', icon: 'fa-user-circle' },
  ];

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
      window.location.reload();
    }
  };

  const handleMobileScroll = () => {
    if (mobileNavRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = mobileNavRef.current;
      const totalScrollable = scrollWidth - clientWidth;
      if (totalScrollable > 0) {
        const progress = (scrollLeft / totalScrollable) * 100;
        setScrollProgress(progress);
      }
    }
  };

  useEffect(() => {
    handleMobileScroll();
    window.addEventListener('resize', handleMobileScroll);
    return () => window.removeEventListener('resize', handleMobileScroll);
  }, []);

  return (
    <>
      {/* Desktop Sidebar (1024px+) */}
      <aside className="hidden lg:flex flex-col w-64 h-screen p-8 sticky top-0 bg-transparent z-20">
        <div className="mb-14 px-2 cursor-pointer group" onClick={() => setView(View.DASHBOARD)}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-sm shadow-lg shadow-emerald-200/50 group-hover:rotate-12 transition-transform duration-500">
              <i className="fas fa-seedling"></i>
            </div>
            <h1 className="font-black text-2xl text-slate-900 tracking-tighter italic group-hover:text-emerald-600 transition-colors">GrowthHub</h1>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar relative">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-5 px-2 py-4 rounded-2xl transition-all duration-500 relative group ${
                currentView === item.id 
                  ? 'text-emerald-600 font-black' 
                  : 'text-slate-400 hover:text-slate-700 hover:translate-x-1'
              }`}
            >
              <div 
                className={`absolute left-[-20px] w-[2px] rounded-full bg-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.9)] transition-all duration-500 ease-out ${
                  currentView === item.id ? 'h-8 opacity-100' : 'h-0 opacity-0'
                }`}
              ></div>

              <div className={`flex items-center justify-center transition-all duration-500 ${
                currentView === item.id 
                  ? 'text-emerald-600 scale-110' 
                  : 'text-slate-300 group-hover:text-slate-500'
              }`}>
                <i className={`fas ${item.icon} text-lg w-6`}></i>
              </div>
              
              <span className="text-[13px] font-bold tracking-tight transition-colors duration-500">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-8">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-5 px-2 py-4 text-slate-300 hover:text-rose-500 transition-all text-[10px] font-black uppercase tracking-widest group"
          >
            <div className="flex items-center justify-center text-slate-300 group-hover:text-rose-500 transition-all">
              <i className="fas fa-right-from-bracket text-lg w-6"></i>
            </div>
            Log out
          </button>
        </div>
      </aside>

      {/* Instagram-style Bottom Dock (Below 1024px) */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] bg-white/95 backdrop-blur-3xl border-t border-slate-200 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] pb-safe">
        <div className="absolute top-0 left-0 right-0 h-[2px] overflow-hidden pointer-events-none">
          <div 
            className="h-full bg-emerald-600 shadow-[0_0_12px_rgba(16,185,129,1)] transition-all duration-200 ease-out rounded-full"
            style={{ 
              width: '20%', 
              transform: `translateX(${scrollProgress * 4}%)`,
              opacity: scrollProgress === 0 ? 0.3 : 1 
            }}
          />
        </div>

        <nav 
          ref={mobileNavRef}
          onScroll={handleMobileScroll}
          className="flex flex-nowrap items-center h-16 px-4 overflow-x-auto no-scrollbar scroll-smooth gap-1 md:gap-4 justify-start"
        >
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`relative flex flex-col items-center justify-center min-w-[70px] h-full transition-all duration-300 active:scale-90 ${
                  isActive ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                <div className="relative">
                  <i className={`fas ${item.icon} text-lg transition-transform ${isActive ? 'scale-110' : ''}`}></i>
                  {isActive && (
                    <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-emerald-600 rounded-full border-2 border-white animate-pulse"></div>
                  )}
                </div>
                <span className={`text-[7px] font-black uppercase tracking-widest mt-1 whitespace-nowrap ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
          
          <div className="w-px h-8 bg-slate-100 mx-2 shrink-0"></div>

          <button
            onClick={handleLogout}
            className="flex flex-col items-center justify-center min-w-[70px] h-full text-rose-500 active:scale-95 transition-all group"
          >
            <i className="fas fa-right-from-bracket text-lg group-active:scale-110 transition-transform"></i>
            <span className="text-[7px] font-black uppercase tracking-widest mt-1 opacity-70 group-active:opacity-100">Log Out</span>
          </button>
          <div className="min-w-[20px] h-full shrink-0"></div>
        </nav>
      </div>
    </>
  );
};

export default Navigation;
