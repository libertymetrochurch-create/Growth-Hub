
import React, { useState, useEffect } from 'react';
import { db, User, collection, addDoc, query, where, getDocs } from '../firebase';
import { JournalEntry } from '../types';
import { getSpiritualReflection } from '../services/geminiService';

interface JournalProps {
  user: User;
}

const Journal: React.FC<JournalProps> = ({ user }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [newEntry, setNewEntry] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchEntries = async () => {
    try {
      const q = query(
        collection(db, 'journalEntries'), 
        where('userId', '==', user.uid)
      );
      const querySnapshot = await getDocs(q);
      const loadedEntries: JournalEntry[] = [];
      querySnapshot.forEach((doc) => {
        loadedEntries.push({ id: doc.id, ...doc.data() } as JournalEntry);
      });
      
      loadedEntries.sort((a, b) => b.timestamp - a.timestamp);
      setEntries(loadedEntries);
    } catch (error) {
      console.error("Error fetching entries:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [user.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntry.trim()) return;

    setIsSubmitting(true);
    try {
      const reflection = await getSpiritualReflection(newEntry);
      const entryData = {
        userId: user.uid,
        content: newEntry,
        aiReflection: reflection,
        timestamp: Date.now(),
      };
      await addDoc(collection(db, 'journalEntries'), entryData);
      setNewEntry('');
      fetchEntries();
    } catch (error) {
      console.error("Error saving entry:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-10 animate-fade-in font-sans">
      <header>
        <p className="text-[12px] font-bold text-emerald-600 mb-1 uppercase tracking-widest opacity-80 italic">Reflection Space</p>
        <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tighter mb-4">Spiritual Journal</h1>
        <p className="text-slate-500 font-medium max-w-2xl text-sm md:text-base">Record your heart's dialogue with God. Brother Barnabas will offer a brief reflection on your journey.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
        <div className="lg:col-span-7 space-y-8">
          <form onSubmit={handleSubmit} className="bg-white/70 backdrop-blur-md p-6 md:p-8 rounded-[2.5rem] border border-white shadow-xl shadow-slate-200/40">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 ml-2">How is your soul today?</label>
            <textarea
              value={newEntry}
              onChange={(e) => setNewEntry(e.target.value)}
              placeholder="I'm feeling... Today I learned... Lord, I pray for..."
              className="w-full h-48 p-5 md:p-6 bg-slate-50/50 border-2 border-transparent rounded-[2rem] focus:border-emerald-500 focus:bg-white outline-none transition-all text-slate-800 font-medium resize-none shadow-inner"
              disabled={isSubmitting}
            ></textarea>
            <div className="flex justify-end mt-6">
              <button
                type="submit"
                disabled={isSubmitting || !newEntry.trim()}
                className={`px-8 md:px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-white shadow-xl transition-all active:scale-95 ${
                  isSubmitting ? 'bg-slate-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'
                }`}
              >
                {isSubmitting ? 'REFLECTING...' : 'SAVE TO JOURNEY'}
              </button>
            </div>
          </form>

          <div className="space-y-6">
            <h2 className="text-xl font-black text-slate-800 ml-4 tracking-tight">Your Journey History</h2>
            {loading ? (
              <div className="py-20 text-center">
                <i className="fas fa-spinner animate-spin text-4xl text-emerald-100 mb-4"></i>
                <p className="text-slate-300 font-black text-[10px] uppercase tracking-widest">Gathering your thoughts...</p>
              </div>
            ) : entries.length === 0 ? (
              <div className="bg-white/40 backdrop-blur p-10 md:p-16 rounded-[2.5rem] border-2 border-dashed border-slate-100 text-center">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <i className="fas fa-pen-nib text-2xl md:text-3xl"></i>
                </div>
                <p className="text-slate-400 font-medium text-sm md:text-base">Your spiritual map is currently empty. Write your first entry to begin.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {entries.map((entry) => (
                  <div key={entry.id} className="bg-white/70 backdrop-blur-md p-6 md:p-8 rounded-[2.5rem] border border-white shadow-lg shadow-slate-200/30">
                    <div className="flex justify-between items-start mb-6">
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-4 py-1 rounded-full">
                        {new Date(entry.timestamp).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </span>
                      <button className="text-slate-200 hover:text-rose-400 transition-colors"><i className="fas fa-trash-alt text-xs"></i></button>
                    </div>
                    <p className="text-slate-800 leading-relaxed mb-8 whitespace-pre-wrap font-medium text-sm md:text-base">{entry.content}</p>
                    <div className="bg-emerald-900/5 p-5 md:p-6 rounded-[1.5rem] border border-emerald-900/5 relative">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 bg-emerald-600 rounded-xl flex items-center justify-center text-white text-[10px] shadow-lg shadow-emerald-100">
                          <i className="fas fa-sparkles"></i>
                        </div>
                        <span className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Mentor Reflection</span>
                      </div>
                      <p className="text-xs md:text-sm italic text-emerald-900 leading-relaxed font-medium">"{entry.aiReflection}"</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
           <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2.5rem] p-8 md:p-10 text-white shadow-2xl relative overflow-hidden lg:sticky lg:top-10">
              <h3 className="text-2xl md:text-3xl font-black mb-6 leading-tight">Spiritual<br />Atmosphere</h3>
              <p className="text-slate-400 text-sm font-medium leading-relaxed mb-8">
                Journaling isn't just about recording history—it's about hearing the whisper of the Spirit in the noise of the day.
              </p>
              <div className="space-y-4">
                 {['Identify patterns of grace', 'Capture specific promptings', 'Track answered prayers'].map((point, i) => (
                   <div key={i} className="flex items-center gap-3">
                     <i className="fas fa-check-circle text-emerald-500 text-sm"></i>
                     <span className="text-xs font-bold text-slate-300">{point}</span>
                   </div>
                 ))}
              </div>
              <i className="fas fa-feather-pointed absolute -right-10 -bottom-10 text-white/5 text-[150px] md:text-[200px] rotate-12"></i>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Journal;
