
import React, { useState, useEffect, useRef } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  auth,
  db,
  googleProvider,
  signInWithPopup,
  doc,
  getDoc,
  setDoc,
  sendPasswordResetEmail
} from '../firebase';

const AuthScreen: React.FC = () => {
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot' | 'landing'>('landing');
  const [signupStep, setSignupStep] = useState(1); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  
  useEffect(() => {
    const savedEmail = localStorage.getItem('growth_hub_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleStartJourney = () => {
    setAuthMode('signup');
    setSignupStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      if (rememberMe) localStorage.setItem('growth_hub_remembered_email', email);
      else localStorage.removeItem('growth_hub_remembered_email');
    } catch (err: any) {
      let msg = "Invalid login credentials.";
      if (err.code === 'auth/user-not-found') msg = "No account found with this email.";
      if (err.code === 'auth/wrong-password') msg = "Incorrect password.";
      setError({ message: msg, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Ensure the user document exists in Firestore
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        const nameParts = (user.displayName || '').split(' ');
        await setDoc(userDocRef, {
          uid: user.uid,
          displayName: user.displayName,
          firstName: nameParts[0] || 'Disciple',
          surname: nameParts.slice(1).join(' ') || '',
          email: user.email,
          photoURL: user.photoURL,
          joinedAt: Date.now(),
          profileCompleted: false
        }, { merge: true });
      }
      // App.tsx handles the state change via onAuthStateChanged
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      let msg = 'Social login failed.';
      
      // Specific handling for Unauthorized Domain error
      if (err.code === 'auth/unauthorized-domain') {
        msg = `Domain "${window.location.hostname}" is not authorized. Please add it to your Firebase Console > Authentication > Settings > Authorized domains.`;
      } else if (err.code === 'auth/popup-closed-by-user') {
        msg = 'Login cancelled.';
      } else if (err.code === 'auth/popup-blocked') {
        msg = 'Please allow popups for this site.';
      }
      
      setError({ message: msg, type: 'error' });
    } finally {
      setGoogleLoading(false);
    }
  };

  const GlassTile = ({ category, title, description, icon }: { category: string, title: string, description: string, icon: string }) => (
    <div className="relative w-full h-[400px] md:h-[500px] rounded-[4rem] bg-white/10 backdrop-blur-[40px] border border-white/20 shadow-2xl flex flex-col items-center justify-between py-14 px-10 transition-all duration-700 hover:-translate-y-4 hover:bg-white/20 hover:shadow-[0_0_80px_rgba(16,185,129,0.3)] hover:border-emerald-200/50 group overflow-hidden cursor-default">
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-white/5 blur-[80px] rounded-full group-hover:bg-emerald-100/20 transition-all duration-1000"></div>
      
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.6em] group-hover:text-emerald-600 transition-colors">{category}</p>
      
      <div className="flex flex-col items-center gap-6">
        <div className="text-5xl md:text-7xl text-slate-900/30 group-hover:scale-110 group-hover:text-slate-900 transition-all duration-1000 ease-out drop-shadow-sm">
          <i className={`fas ${icon}`}></i>
        </div>
      </div>

      <div className="text-center">
        <h3 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight uppercase leading-none mb-4">{title}</h3>
        <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed max-w-[240px] mx-auto opacity-70 group-hover:opacity-100 transition-opacity italic">"{description}"</p>
      </div>

      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[3px] bg-emerald-400 group-hover:w-1/4 transition-all duration-700"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-emerald-100 overflow-x-hidden relative">
      
      {/* Animated Mesh Backdrop */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-emerald-100/30 rounded-full blur-[160px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-slate-200/40 rounded-full blur-[120px] animate-bounce-slow"></div>
        <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-white/50 rounded-full blur-[140px]"></div>
      </div>

      {/* Modern Floating Navigation Pill */}
      <nav className="fixed top-6 md:top-10 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[320px] md:max-w-none md:w-auto">
        <div className="flex items-center gap-1.5 p-1.5 bg-slate-900/95 rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.4)] border border-white/10 backdrop-blur-3xl">
          <button 
            onClick={() => setAuthMode('login')}
            className="flex-1 md:flex-none px-6 md:px-8 py-2.5 md:py-3 rounded-full text-white/60 hover:text-white text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] hover:bg-white/5 transition-all active:scale-95 border border-transparent"
          >
            Login
          </button>
          <button 
            onClick={handleStartJourney}
            className="flex-1 md:flex-none flex items-center justify-center gap-2.5 px-6 md:px-8 py-2.5 md:py-3 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-full text-white text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-600/20 hover:brightness-110 active:scale-95 transition-all border border-white/10"
          >
            <div className="w-1 h-1 bg-white rounded-full animate-pulse shadow-[0_0_8px_white]"></div>
            Start
          </button>
        </div>
      </nav>

      {/* Main Header Area */}
      <main className="relative z-10 pt-48 md:pt-60 flex flex-col items-center">
        <div className="text-center mb-16 md:mb-32 px-4 md:px-6 w-full max-w-7xl mx-auto flex flex-col items-center">
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[10rem] xl:text-[11rem] font-black tracking-[-0.05em] text-slate-900 leading-[0.85] mb-8 animate-fade-in-up text-center w-full break-words whitespace-normal">
            GrowthHub
          </h1>
          <p className="text-lg md:text-2xl font-medium text-slate-500/80 tracking-tight mb-14 animate-fade-in-up delay-200 leading-relaxed italic max-w-3xl mx-auto px-4">
            From a spark of faith to a flame of impact. <br className="hidden md:block" />
            Navigate your evolution from <span className="text-emerald-600 font-bold">seeker</span> to <span className="text-emerald-600 font-bold">steward</span>.
          </p>
          <button 
            onClick={handleStartJourney}
            className="group px-14 md:px-24 py-6 md:py-8 bg-slate-900 text-white rounded-full font-black text-[10px] md:text-xs uppercase tracking-[0.4em] md:tracking-[0.5em] shadow-2xl hover:bg-emerald-600 hover:text-white transition-all duration-700 flex items-center justify-center gap-4 md:gap-6 border border-white/10 hover:shadow-[0_0_60px_rgba(16,185,129,0.3)] active:scale-95"
          >
            Start your journey <i className="fas fa-arrow-right-long group-hover:translate-x-4 transition-transform duration-500"></i>
          </button>
        </div>

        {/* 6-Card Feature Grid */}
        <div className="max-w-[1600px] w-full px-6 md:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12 pb-32">
          <GlassTile 
            category="Stewardship" 
            title="Daily Devotion" 
            description="Fuel your spirit with simple, daily habits." 
            icon="fa-calendar-check" 
          />
          <GlassTile 
            category="Metrics" 
            title="Faith Progress" 
            description="Watch your spiritual roots grow deep." 
            icon="fa-chart-line" 
          />
          <GlassTile 
            category="Theology" 
            title="Academy" 
            description="Master the depth of Kingdom truths." 
            icon="fa-graduation-cap" 
          />
          <GlassTile 
            category="Wisdom" 
            title="AI Study Guide" 
            description="Scripture analysis with AI precision." 
            icon="fa-feather-pointed" 
          />
          <GlassTile 
            category="Fellowship" 
            title="Community" 
            description="Walk the path with your local Hub." 
            icon="fa-users-rays" 
          />
          <GlassTile 
            category="Archive" 
            title="Digital Library" 
            description="Explore a sanctuary of curated sermons." 
            icon="fa-book-open" 
          />
        </div>

        {/* Brand Footer Section */}
        <footer className="w-full bg-slate-100/30 backdrop-blur-3xl border-t border-slate-200 py-20 px-6 md:px-12 mt-20 relative z-20 overflow-hidden">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
            {/* Branding Column */}
            <div className="md:col-span-2 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white text-sm shadow-lg shadow-emerald-600/20">
                  <i className="fas fa-seedling"></i>
                </div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tighter italic">GrowthHub</h2>
              </div>
              <p className="text-slate-500 font-medium text-sm leading-relaxed max-w-sm">
                A digital sanctuary designed for the modern disciple. Navigating spiritual growth through technology, community, and the timeless Word.
              </p>
            </div>

            {/* Contact Column */}
            <div className="space-y-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Connect</h3>
              <div className="space-y-4">
                <a href="mailto:support@growthhub.app" className="block text-slate-900 font-black text-sm hover:text-emerald-600 transition-colors">
                  support@growthhub.app
                </a>
                <div className="flex gap-4">
                  <a href="#" className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all shadow-sm">
                    <i className="fab fa-x-twitter"></i>
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all shadow-sm">
                    <i className="fab fa-instagram"></i>
                  </a>
                  <a href="#" className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all shadow-sm">
                    <i className="fab fa-youtube"></i>
                  </a>
                </div>
              </div>
            </div>

            {/* Links Column */}
            <div className="space-y-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Resources</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-slate-500 font-bold text-[11px] uppercase tracking-widest hover:text-slate-900 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="text-slate-500 font-bold text-[11px] uppercase tracking-widest hover:text-slate-900 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="text-slate-500 font-bold text-[11px] uppercase tracking-widest hover:text-slate-900 transition-colors">Help Center</a></li>
              </ul>
            </div>
          </div>

          <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-slate-200/50 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-[9px] md:text-[11px] text-slate-400 font-bold uppercase tracking-[0.4em] italic">
              © 2024 GROWTH HUB / BORN OF SPIRIT
            </p>
            <div className="flex items-center gap-6 text-[9px] text-slate-300 font-black uppercase tracking-[0.2em]">
              <span>Made with faith</span>
              <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
              <span>Powered by Gemini</span>
            </div>
          </div>
        </footer>
      </main>

      {/* UI Accents */}
      <div className="fixed bottom-10 right-10 z-50 flex flex-col gap-5">
        <div onClick={handleStartJourney} className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-[2rem] shadow-2xl flex items-center justify-center text-white border border-white/20 cursor-pointer animate-pulse-slow hover:scale-110 transition-all">
          <i className="fas fa-plus text-lg"></i>
        </div>
      </div>

      {/* Auth Overlay */}
      {authMode !== 'landing' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/15 backdrop-blur-[80px] animate-fade-in">
          <div className="w-full max-w-lg bg-white/95 rounded-[5rem] p-10 md:p-24 shadow-2xl relative border border-white shadow-black/5">
            <button onClick={() => setAuthMode('landing')} className="absolute top-10 right-10 md:top-14 md:right-14 text-slate-300 hover:text-slate-900 transition-colors">
              <i className="fas fa-xmark text-3xl md:text-4xl"></i>
            </button>

            <div className="text-center mb-12 md:mb-16">
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tighter italic uppercase">
                {authMode === 'login' ? 'Continue' : authMode === 'signup' ? (signupStep === 3 ? 'Blessed' : 'Begin') : 'Rescue'}
              </h2>
              {error && (
                <div className={`mt-4 p-4 rounded-2xl text-[10px] font-bold uppercase tracking-[0.1em] leading-relaxed text-center ${error.type === 'error' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                  {error.message}
                </div>
              )}
              {authMode === 'signup' && signupStep < 3 && (
                <div className="flex justify-center gap-2 mt-6 md:mt-8">
                  {[1, 2].map(s => (
                    <div key={s} className={`h-1.5 w-12 md:w-14 rounded-full transition-all duration-700 ${signupStep >= s ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-100'}`}></div>
                  ))}
                </div>
              )}
            </div>

            {authMode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4 md:space-y-6">
                <input type="email" placeholder="Email" required className="w-full px-8 md:px-12 py-5 md:py-7 bg-slate-50 border border-slate-100 rounded-[3rem] focus:border-emerald-500 outline-none transition-all text-sm font-bold placeholder:text-slate-300" value={email} onChange={(e) => setEmail(e.target.value)} />
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} placeholder="Password" required className="w-full px-8 md:px-12 py-5 md:py-7 bg-slate-50 border border-slate-100 rounded-[3rem] focus:border-emerald-500 outline-none transition-all text-sm font-bold placeholder:text-slate-300" value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-8 md:right-12 top-1/2 -translate-y-1/2 text-slate-200 hover:text-slate-400 transition-colors"><i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i></button>
                </div>
                <button type="submit" disabled={loading} className="w-full py-5 md:py-7 bg-slate-900 text-white rounded-[3rem] font-black text-[10px] md:text-[12px] uppercase tracking-[0.4em] md:tracking-[0.5em] shadow-2xl hover:bg-emerald-600 transition-all duration-500 disabled:opacity-50 mt-4 md:mt-6">
                  {loading ? 'Entering...' : 'Enter Sanctuary'}
                </button>
              </form>
            )}

            {authMode === 'signup' && (
              <div className="space-y-4 md:space-y-6">
                {signupStep === 1 ? (
                  <div className="space-y-4 md:space-y-6 animate-fade-in">
                    <input type="email" placeholder="Email Address" required className="w-full px-8 md:px-12 py-5 md:py-7 bg-slate-50 border border-slate-100 rounded-[3rem] focus:border-emerald-500 outline-none transition-all text-sm font-bold" value={email} onChange={(e) => setEmail(e.target.value)} />
                    <button onClick={() => setSignupStep(2)} className="w-full py-5 md:py-7 bg-slate-900 text-white rounded-[3rem] font-black text-[10px] md:text-[12px] uppercase tracking-[0.4em] md:tracking-[0.5em] transition-all">Proceed</button>
                  </div>
                ) : signupStep === 2 ? (
                  <div className="space-y-4 md:space-y-6 animate-fade-in">
                    <input type="password" placeholder="Create Password" required className="w-full px-8 md:px-12 py-5 md:py-7 bg-slate-50 border border-slate-100 rounded-[3rem] focus:border-emerald-500 outline-none transition-all text-sm font-bold" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button onClick={handleLogin} className="w-full py-5 md:py-7 bg-emerald-600 text-white rounded-[3rem] font-black text-[10px] md:text-[12px] uppercase tracking-[0.4em] md:tracking-[0.5em]">Activate</button>
                  </div>
                ) : null}
              </div>
            )}

            <button 
              onClick={handleGoogleSignIn} 
              disabled={googleLoading} 
              className="w-full mt-8 md:mt-10 py-5 md:py-7 border-2 border-slate-50 rounded-[3rem] flex items-center justify-center gap-4 md:gap-6 text-[10px] md:text-[11px] font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              {googleLoading ? (
                <i className="fas fa-spinner animate-spin"></i>
              ) : (
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/action/google.svg" className="w-5 h-5 md:w-6 md:h-6" alt="Google" />
              )}
              {googleLoading ? 'Authenticating...' : 'Continue with Google'}
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: scale(0.99); } to { opacity: 1; transform: scale(1); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bounceSlow { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-30px); } }
        @keyframes pulseSlow { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.05); opacity: 0.9; } }
        .animate-fade-in { animation: fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-fade-in-up { animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-bounce-slow { animation: bounceSlow 15s infinite ease-in-out; }
        .animate-pulse-slow { animation: pulseSlow 4s infinite ease-in-out; }
        .delay-200 { animation-delay: 0.2s; }
      `}</style>
    </div>
  );
};

export default AuthScreen;
