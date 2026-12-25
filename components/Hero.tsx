import React, { useState } from 'react';
import { Theme } from '../types';
import { NovaMascot256, NovaState } from './NovaMascot256';

interface HeroProps {
  onStart: () => void;
  onFeatured: () => void;
  onFreeHook?: () => void;
  theme: Theme;
}

const DEMO_LINES: { state: NovaState; label: string; text: string }[] = [
  { state: 'idle', label: 'Accueil', text: '« Prêt à level-up ? Choisis ton objectif et on construit ton premier livrable. »' },
  { state: 'thinking', label: 'Focus', text: '« Je viens d’auditer ton prompt : ajoute une contrainte de format JSON pour éviter les hallucinations. »' },
  { state: 'speaking', label: 'Vocal TTS', text: '« Mode vocal activé ! Je te guide à l’oral étape par étape pendant que tu pratiques. »' },
  { state: 'success', label: 'Succès', text: '« Validé à 94 % ! Ton exercice est prêt pour ton portfolio. »' },
];

export const Hero: React.FC<HeroProps> = ({ onStart, onFeatured, onFreeHook, theme }) => {
  const [demoIndex, setDemoIndex] = useState(0);
  const activeDemo = DEMO_LINES[demoIndex];
  const isLight = theme === 'light';
  const isNativeApp = typeof window !== 'undefined' && Boolean((window as any).Capacitor?.isNativePlatform?.());
  const handleHookClick = onFreeHook || onFeatured;

  return (
    <section className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 px-6 overflow-hidden">
      {/* Halo ambiant bleu / orange */}
      <div
        className="absolute top-16 left-1/4 w-[420px] h-[360px] bg-blue-600/12 blur-[120px] rounded-full -z-10 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute top-32 right-1/4 w-[360px] h-[320px] bg-orange-500/10 blur-[120px] rounded-full -z-10 pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Colonne Gauche : Promesse & CTA */}
        <div className="lg:col-span-7 text-center lg:text-left">
          <button
            type="button"
            onClick={handleHookClick}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 mb-6 hover:scale-[1.03] transition-transform"
          >
            <span className="flex h-2 w-2 relative" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-[11px] font-bold text-emerald-500 uppercase tracking-widest">
              Gratuit • Antigravity Academy FR (28 modules) ↗
            </span>
          </button>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black mb-6 leading-[1.06] tracking-tight">
            Maîtrisez l’IA, le code et la data avec{' '}
            <span className="nova-gradient-text">NOVA-256</span>
          </h1>

          <p
            className={`text-base sm:text-xl mb-8 max-w-2xl mx-auto lg:mx-0 font-normal leading-relaxed ${
              isLight ? 'text-slate-600' : 'text-slate-300'
            }`}
          >
            Des parcours concrets de N1 à N3 où votre compagnon mecha IA vous fait pratiquer en 1-to-1, corrige vos livrables et vous accompagne à l’oral.
          </p>

          <div className="flex flex-col sm:flex-row items-center lg:justify-start justify-center gap-4 mb-8">
            <button
              type="button"
              onClick={onStart}
              className="px-8 py-4 rounded-2xl nova-gradient-bg text-white font-extrabold text-base sm:text-lg shadow-xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all w-full sm:w-auto transform hover:-translate-y-0.5"
            >
              Découvrir les parcours
            </button>
            <button
              type="button"
              onClick={handleHookClick}
              className={`px-8 py-4 rounded-2xl font-bold text-base sm:text-lg transition-all w-full sm:w-auto border ${
                isLight
                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300 shadow-sm'
                  : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/35'
              }`}
            >
              Commencer gratuitement ↗
            </button>
          </div>

          <div
            className={`flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-medium ${
              isLight ? 'text-slate-600' : 'text-slate-400'
            }`}
          >
            <span>✓ Pratique guidée 1-to-1</span>
            <span>✓ Mode vocal TTS immersif</span>
            <span>✓ Thèmes Classique / Nuit / Futuriste</span>
            {!isNativeApp && (
              <a
                href="/downloads/NovaSkill-Academy.apk"
                download="NovaSkill-Academy.apk"
                className="inline-flex items-center gap-1.5 text-emerald-500 hover:underline font-bold"
              >
                📱 App Android (.apk)
              </a>
            )}
          </div>
        </div>

        {/* Colonne Droite : Scène interactive NOVA-256 */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="glass-card rounded-3xl p-6 w-full max-w-sm shadow-2xl relative">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
                <span className="text-xs font-bold tracking-wide uppercase">
                  NOVA-256 • En ligne
                </span>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-500 border border-blue-500/20">
                256-bit HD
              </span>
            </div>

            <div className="flex justify-center py-2">
              <NovaMascot256 state={activeDemo.state} size={188} theme={theme} />
            </div>

            <div
              className={`rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed mt-3 mb-4 border min-h-[68px] flex items-center ${
                isLight
                  ? 'bg-slate-50/90 border-slate-200 text-slate-800'
                  : 'bg-[#0a0f1a]/60 border-white/10 text-slate-200'
              }`}
            >
              {activeDemo.text}
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {DEMO_LINES.map((item, idx) => (
                <button
                  key={item.state}
                  type="button"
                  onClick={() => setDemoIndex(idx)}
                  className={`py-1.5 rounded-lg text-[10px] font-bold transition-all border ${
                    idx === demoIndex
                      ? 'nova-gradient-bg text-white border-transparent shadow-sm'
                      : isLight
                      ? 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-blue-50'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
