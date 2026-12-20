
import React from 'react';
import { View } from '../types';

interface HeroProps {
  onStart: () => void;
  onFeatured: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStart, onFeatured }) => {
  return (
    <section className="relative pt-40 pb-20 px-6 text-center overflow-hidden">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-blue-600/10 blur-[120px] rounded-full -z-10"></div>
      
      <div className="max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 mb-8 cursor-pointer hover:scale-105 transition-transform" onClick={onFeatured}>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
          </span>
          <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">Nouveau : Parcours IA Prompt-Centric Disponible</span>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight tracking-tighter">
          Master the <span className="nova-gradient-text">Future</span>
        </h1>
        
        <p className="text-xl md:text-2xl text-slate-400 mb-12 max-w-2xl mx-auto font-light leading-relaxed">
          Accédez aux formations d'excellence de Novaskill Tech Campus. Boostez votre carrière avec nos experts IA dédiés.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <button 
            onClick={onStart}
            className="px-10 py-5 rounded-2xl nova-gradient-bg text-white font-black text-xl hover:shadow-2xl hover:shadow-blue-500/40 transition-all w-full sm:w-auto transform hover:-translate-y-1"
          >
            Découvrir le Catalogue
          </button>
          <button onClick={() => window.scrollTo({ top: 1000, behavior: 'smooth' })} className="px-10 py-5 rounded-2xl bg-white/5 text-white font-bold text-xl hover:bg-white/10 transition-all w-full sm:w-auto border border-white/10">
            En savoir plus
          </button>
        </div>
      </div>
    </section>
  );
};
