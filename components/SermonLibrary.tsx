
import React, { useState } from 'react';

const SermonLibrary: React.FC = () => {
  const [filter, setFilter] = useState('All');

  const sermons = [
    { id: 1, title: 'The Power of Grace', speaker: 'Pastor John Doe', type: 'Video', duration: '45 mins', category: 'Foundation', thumbnail: 'https://picsum.photos/seed/sermon1/400/225' },
    { id: 2, title: 'Walking in Wisdom', speaker: 'Sister Sarah Smith', type: 'Audio', duration: '20 mins', category: 'Wisdom', thumbnail: 'https://picsum.photos/seed/sermon2/400/225' },
    { id: 3, title: 'Faith Over Fear', speaker: 'Pastor Mike Ross', type: 'Video', duration: '52 mins', category: 'Faith', thumbnail: 'https://picsum.photos/seed/sermon3/400/225' },
    { id: 4, title: 'Living Purposefully', speaker: 'Evang. James', type: 'Video', duration: '38 mins', category: 'Purpose', thumbnail: 'https://picsum.photos/seed/sermon4/400/225' },
    { id: 5, title: 'The Secret Place', speaker: 'Brother Barnabas', type: 'Audio', duration: '15 mins', category: 'Prayer', thumbnail: 'https://picsum.photos/seed/sermon5/400/225' },
    { id: 6, title: 'Mastering the Word', speaker: 'The Scribe', type: 'Video', duration: '60 mins', category: 'Theology', thumbnail: 'https://picsum.photos/seed/sermon6/400/225' },
  ];

  const filteredSermons = filter === 'All' ? sermons : sermons.filter(s => s.type === filter || s.category === filter);

  return (
    <div className="space-y-10 animate-fade-in font-sans">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-[12px] font-bold text-emerald-600 mb-1 uppercase tracking-widest opacity-80 italic">The Archive</p>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-2">Digital Library</h1>
          <p className="text-slate-500 font-medium">Nourish your soul with curated sermons and teachings.</p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {['All', 'Video', 'Audio', 'Foundation', 'Wisdom', 'Prayer'].map(cat => (
            <button 
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all shadow-sm ${
                filter === cat 
                  ? 'bg-emerald-600 text-white shadow-emerald-200' 
                  : 'bg-white text-slate-400 border border-slate-100 hover:text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredSermons.map(sermon => (
          <div key={sermon.id} className="bg-white/70 backdrop-blur-md rounded-[2.5rem] overflow-hidden shadow-xl shadow-slate-200/30 border border-white group cursor-pointer hover:shadow-2xl hover:translate-y-[-5px] transition-all duration-500">
            <div className="relative aspect-video overflow-hidden">
              <img src={sermon.thumbnail} alt={sermon.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30">
                  <i className={`fas ${sermon.type === 'Video' ? 'fa-play' : 'fa-headphones'} text-2xl`}></i>
                </div>
              </div>
              <div className="absolute top-4 right-4 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-xl text-[10px] text-white font-black uppercase tracking-widest">
                {sermon.duration}
              </div>
              <div className="absolute bottom-4 left-4 px-3 py-1 bg-emerald-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest">
                {sermon.type}
              </div>
            </div>
            <div className="p-8">
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">{sermon.category}</span>
              <h3 className="text-xl font-black text-slate-800 mt-4 mb-2 line-clamp-1 tracking-tight">{sermon.title}</h3>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                  <i className="fas fa-microphone-lines"></i>
                </div>
                <p className="text-sm font-bold text-slate-500 truncate">{sermon.speaker}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredSermons.length === 0 && (
        <div className="py-20 text-center bg-white/40 rounded-[3rem] border-2 border-dashed border-slate-100">
          <i className="fas fa-magnifying-glass text-4xl text-slate-200 mb-4"></i>
          <p className="text-slate-400 font-black text-xs uppercase tracking-widest">No resources found in this section.</p>
        </div>
      )}
    </div>
  );
};

export default SermonLibrary;
