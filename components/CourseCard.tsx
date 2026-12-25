
import React from 'react';
import { Course } from '../types';
import { NovaCourseIcon } from './NovaCourseIcon';

interface CourseCardProps {
  course: Course;
  onClick: () => void;
  isOwned: boolean;
  accentColor?: string; // e.g., "purple", "orange", "blue"
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, onClick, isOwned, accentColor = 'blue' }) => {
  const isFree = !course.price || course.price === 0;

  // Mapping des couleurs pour Tailwind (nécessaire pour que le CDN détecte les classes)
  const colorStyles: Record<string, { border: string; text: string; bg: string; badge: string; iconBg: string }> = {
    purple: { 
      border: 'hover:border-purple-500/50', 
      text: 'group-hover:text-purple-400', 
      bg: 'hover:shadow-purple-500/10',
      badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      iconBg: 'text-purple-400'
    },
    cyan: { 
      border: 'hover:border-cyan-500/50', 
      text: 'group-hover:text-cyan-400', 
      bg: 'hover:shadow-cyan-500/10',
      badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      iconBg: 'text-cyan-400'
    },
    emerald: { 
      border: 'hover:border-emerald-500/50', 
      text: 'group-hover:text-emerald-400', 
      bg: 'hover:shadow-emerald-500/10',
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      iconBg: 'text-emerald-400'
    },
    orange: { 
      border: 'hover:border-orange-500/50', 
      text: 'group-hover:text-orange-400', 
      bg: 'hover:shadow-orange-500/10',
      badge: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
      iconBg: 'text-orange-400'
    },
    pink: { 
      border: 'hover:border-pink-500/50', 
      text: 'group-hover:text-pink-400', 
      bg: 'hover:shadow-pink-500/10',
      badge: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
      iconBg: 'text-pink-400'
    },
    yellow: { 
      border: 'hover:border-yellow-500/50', 
      text: 'group-hover:text-yellow-400', 
      bg: 'hover:shadow-yellow-500/10',
      badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      iconBg: 'text-yellow-400'
    },
    indigo: { 
      border: 'hover:border-indigo-500/50', 
      text: 'group-hover:text-indigo-400', 
      bg: 'hover:shadow-indigo-500/10',
      badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      iconBg: 'text-indigo-400'
    },
    blue: { 
      border: 'hover:border-blue-500/50', 
      text: 'group-hover:text-blue-400', 
      bg: 'hover:shadow-blue-500/10',
      badge: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      iconBg: 'text-blue-400'
    },
    slate: { 
      border: 'hover:border-slate-500/50', 
      text: 'group-hover:text-slate-400', 
      bg: 'hover:shadow-slate-500/10',
      badge: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
      iconBg: 'text-slate-400'
    },
    rose: {
      border: 'hover:border-rose-500/50',
      text: 'group-hover:text-rose-400',
      bg: 'hover:shadow-rose-500/10',
      badge: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      iconBg: 'text-rose-400'
    }
  };

  const style = colorStyles[accentColor] || colorStyles.blue;

  return (
    <div 
      onClick={onClick}
      className={`glass-card rounded-3xl p-6 cursor-pointer group transition-all duration-300 flex flex-col h-full border ${
        isOwned ? 'border-green-500/20 hover:border-green-500/40 shadow-green-900/10' : `border-white/10 ${style.border} ${style.bg} hover:shadow-xl`
      }`}
    >
      <div className="flex items-center justify-between mb-6">
        <div className={`w-16 h-16 rounded-2xl bg-slate-900/60 flex items-center justify-center group-hover:scale-110 transition-transform relative border border-white/10 ${!isOwned ? style.iconBg : 'text-green-400'}`}>
          <NovaCourseIcon category={course.category} size={50} />
          {!isOwned && !isFree && (
            <div className={`absolute -top-2 -right-2 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg border border-white/20 ${course.category === 'Pack Avantage' ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-black' : 'bg-slate-700 text-white'}`}>
              PRO
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${style.badge}`}>
            {course.difficulty}
          </span>
          <span className={`text-sm font-bold ${isFree || isOwned ? 'text-emerald-500' : 'text-[var(--text)]'}`}>
            {course.externalUrl ? (isFree ? 'Gratuit ↗' : `${course.price}€ ↗`) : (isFree ? 'Gratuit' : (isOwned ? 'Débloqué' : `${course.price}€`))}
          </span>
        </div>
      </div>
      
      <h3 className={`text-xl font-bold mb-3 transition-colors ${style.text}`}>
        {course.title}
      </h3>
      
      <p className="text-slate-400 text-sm mb-6 flex-grow leading-relaxed">
        {course.description}
      </p>

      <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-slate-900/70 border border-white/10 flex items-center justify-center overflow-hidden">
            <NovaCourseIcon category={course.category} size={22} />
          </div>
          <span className="text-xs font-medium text-slate-500">{course.expertName}</span>
        </div>
        <span className="text-xs font-bold text-slate-400">{course.duration}</span>
      </div>
    </div>
  );
};
