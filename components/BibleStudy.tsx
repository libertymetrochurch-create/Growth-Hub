
import React, { useState, useRef, useEffect } from 'react';
import { getBibleStudyAnalysis } from '../services/geminiService';
import { Message } from '../types';

const BibleStudy: React.FC = () => {
  const [query, setQuery] = useState('');
  
  // Persistence: Load messages from sessionStorage on mount
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = sessionStorage.getItem('scribe_chat_history');
    return saved ? JSON.parse(saved) : [
      { role: 'model', text: "Grace and peace to you! I am the Scribe. What scripture or theological topic would you like to explore together today?" }
    ];
  });

  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Persistence: Save messages to sessionStorage whenever they change
  useEffect(() => {
    sessionStorage.setItem('scribe_chat_history', JSON.stringify(messages));
  }, [messages]);

  // Auto-scroll to bottom whenever messages change or loading state changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, loading]);

  const handleStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentInput = query.trim();
    if (!currentInput || loading) return;

    setLoading(true);
    const newMessage: Message = { role: 'user', text: currentInput };
    const updatedHistory = [...messages, newMessage];
    
    setMessages(updatedHistory);
    setQuery('');

    try {
      const result = await getBibleStudyAnalysis(updatedHistory);
      setMessages([...updatedHistory, { role: 'model', text: result }]);
    } catch (error) {
      console.error("Bible Study Error:", error);
      setMessages([...updatedHistory, { role: 'model', text: "The connection to the archives has been interrupted. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(index);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const resetSession = () => {
    const initialMessage: Message[] = [
      { role: 'model', text: "Grace and peace to you! I am the Scribe. What scripture or theological topic would you like to explore together today?" }
    ];
    setMessages(initialMessage);
    sessionStorage.removeItem('scribe_chat_history');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] md:h-[calc(100vh-120px)] animate-fade-in font-sans">
      {/* WhatsApp-style Header */}
      <header className="bg-emerald-700 p-4 md:p-6 rounded-t-[2rem] flex items-center justify-between shadow-lg relative z-20">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="w-10 h-10 md:w-12 md:h-12 bg-white/20 rounded-full flex items-center justify-center text-white text-xl">
            <i className="fas fa-feather-pointed"></i>
          </div>
          <div>
            <h1 className="text-white font-black text-lg md:text-xl tracking-tight leading-none italic">The Scribe</h1>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <p className="text-emerald-100 text-[10px] font-bold uppercase tracking-widest">Active in the Word</p>
            </div>
          </div>
        </div>
        <button 
          onClick={resetSession}
          className="text-white/60 hover:text-white transition-colors p-2"
          title="Reset Study Session"
        >
          <i className="fas fa-rotate-right"></i>
        </button>
      </header>

      {/* Chat Area with WhatsApp Wallpaper feel */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 bg-[#efe7de] relative overflow-x-hidden"
        style={{
          backgroundImage: `url('https://www.transparenttextures.com/patterns/cubes.png')`,
          backgroundBlendMode: 'overlay'
        }}
      >
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
          >
            <div className={`relative max-w-[85%] md:max-w-[70%] px-4 md:px-6 py-3 md:py-4 rounded-2xl md:rounded-3xl shadow-md group ${
              msg.role === 'user' 
                ? 'bg-[#dcf8c6] text-slate-800 rounded-tr-none' 
                : 'bg-white text-slate-800 rounded-tl-none'
            }`}>
              {/* Message Pointer */}
              <div className={`absolute top-0 w-3 h-3 ${
                msg.role === 'user' 
                  ? 'right-[-8px] border-l-[12px] border-l-[#dcf8c6] border-b-[12px] border-b-transparent' 
                  : 'left-[-8px] border-r-[12px] border-r-white border-b-[12px] border-b-transparent'
              }`}></div>
              
              {/* Copy Icon for Scribe Messages */}
              {msg.role === 'model' && (
                <button 
                  onClick={() => copyToClipboard(msg.text, idx)}
                  className="absolute top-2 right-2 text-slate-300 hover:text-emerald-600 transition-colors p-1"
                  title="Copy Analysis"
                >
                  <i className={`fas ${copiedId === idx ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
                  {copiedId === idx && (
                    <span className="absolute right-8 top-0 text-[8px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100 shadow-sm animate-fade-in">Copied</span>
                  )}
                </button>
              )}

              <div className={`whitespace-pre-wrap leading-relaxed text-sm md:text-base font-medium ${msg.role === 'model' ? 'pr-4' : ''}`}>
                {msg.text}
              </div>
              
              <div className="flex justify-end mt-1">
                 <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                   {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                 </span>
                 {msg.role === 'user' && (
                   <i className="fas fa-check-double text-[10px] text-blue-500 ml-1"></i>
                 )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start animate-slide-up">
            <div className="bg-white px-6 py-4 rounded-3xl rounded-tl-none shadow-md flex items-center gap-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Scribe is consulting archives...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <footer className="bg-white p-4 md:p-6 rounded-b-[2rem] border-t border-slate-100 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
        <form onSubmit={handleStudy} className="flex items-center gap-3 md:gap-4 max-w-5xl mx-auto">
          <div className="flex-1 relative group">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask the Scribe about a scripture..."
              className="w-full pl-6 pr-14 py-4 md:py-5 bg-slate-50 border-2 border-transparent rounded-full focus:border-emerald-500 focus:bg-white transition-all outline-none font-bold text-slate-800"
              disabled={loading}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-3 text-slate-300">
               <i className="fas fa-paperclip cursor-pointer hover:text-slate-500 transition-colors"></i>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className={`w-14 h-14 md:w-16 md:h-16 flex items-center justify-center rounded-full text-white shadow-xl transition-all active:scale-90 ${
              loading || !query.trim() ? 'bg-slate-300 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'
            }`}
          >
            {loading ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-paper-plane text-xl"></i>}
          </button>
        </form>
        <p className="text-[9px] text-center text-slate-400 mt-4 uppercase tracking-[0.2em] font-black italic">
          Deep theological insights powered by the Spirit & the Archive
        </p>
      </footer>

      <style>{`
        .animate-slide-up { animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.05); border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(0,0,0,0.1); }
      `}</style>
    </div>
  );
};

export default BibleStudy;
