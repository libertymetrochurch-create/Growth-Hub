
import React from 'react';

const Academy: React.FC = () => {
  const courses = [
    { title: 'The Doctrines of Salvation', lessons: 12, level: 'Beginner', icon: 'fa-dove', color: 'bg-emerald-500', progress: 80 },
    { title: 'Systematic Theology', lessons: 24, level: 'Advanced', icon: 'fa-book-bible', color: 'bg-indigo-500', progress: 30 },
    { title: 'Evangelism & Missions', lessons: 8, level: 'Intermediate', icon: 'fa-earth-africa', color: 'bg-orange-500', progress: 0 },
    { title: 'Kingdom Leadership', lessons: 15, level: 'Advanced', icon: 'fa-crown', color: 'bg-rose-500', progress: 0 },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Discipleship Academy</h1>
          <p className="text-slate-500">Master the basics, go deeper into the truth.</p>
        </div>
        <div className="hidden md:flex items-center gap-4 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm">
          <div className="text-right">
            <p className="text-[10px] text-slate-400 font-bold uppercase">Learning Credits</p>
            <p className="font-bold text-emerald-600">1,250 XP</p>
          </div>
          <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
            <i className="fas fa-graduation-cap"></i>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {courses.map((course, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group cursor-pointer">
            <div className="flex items-start justify-between mb-6">
              <div className={`w-14 h-14 ${course.color} text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-opacity-20`}>
                <i className={`fas ${course.icon}`}></i>
              </div>
              <span className="text-[10px] font-bold px-3 py-1 bg-slate-50 text-slate-500 rounded-full uppercase tracking-widest border border-slate-100">
                {course.level}
              </span>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">{course.title}</h3>
            <p className="text-sm text-slate-500 mb-6">{course.lessons} Intensive Modules & Quizzes</p>
            
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                <span>Progress</span>
                <span>{course.progress}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className={`${course.color} h-full transition-all duration-1000`} style={{ width: `${course.progress}%` }}></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Academy;
