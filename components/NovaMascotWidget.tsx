import React, { useState, useEffect } from 'react';
import { Theme, View } from '../types';
import { NovaMascot256, NovaState } from './NovaMascot256';

interface NovaMascotWidgetProps {
  currentView: View;
  theme: Theme;
  onNavigate: (view: View) => void;
  onStartFeatured: () => void;
}

const STATE_META: Record<NovaState, { label: string; tip: string }> = {
  idle: {
    label: 'Idle',
    tip: "Salut ! Je suis NOVA-256. Prêt à passer au niveau supérieur ?",
  },
  thinking: {
    label: 'Focus',
    tip: "Analyse en cours… Dis-moi ton objectif pour que je te trace le meilleur parcours.",
  },
  speaking: {
    label: 'Vocal',
    tip: "Mode vocal TTS actif ! Dans chaque salle de cours, je t'explique et te corrige à l'oral.",
  },
  success: {
    label: 'Succès',
    tip: "Bravo ! Chaque exercice validé te rapproche de ton projet portfolio.",
  },
};

const VIEW_TIPS: Partial<Record<View, string>> = {
  [View.Home]: "Salut ! Je suis NOVA-256, ton mentor IA. On explore un parcours ?",
  [View.Catalog]: "Astuce : commence par un module N1 pour valider vite un premier livrable concret.",
  [View.MyLearning]: "Reprends ton cours en cours — je t'attends dans la salle interactive.",
  [View.Learning]: "Je suis là pour t'aider à déboguer, reformuler ou tester tes réponses en direct.",
  [View.Checkout]: "Paiement simulé en mode démo — aucun débit réel n'est effectué.",
  [View.SubscriptionPage]: "L'accès Unlimited débloque les 21 parcours et mes sessions de mentorat.",
};

export const NovaMascotWidget: React.FC<NovaMascotWidgetProps> = ({
  currentView,
  theme,
  onNavigate,
  onStartFeatured,
}) => {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<NovaState>('idle');
  const [customTip, setCustomTip] = useState<string | null>(null);

  useEffect(() => {
    setCustomTip(null);
    if (currentView === View.Learning) {
      setState('speaking');
    } else if (currentView === View.MyLearning) {
      setState('success');
    } else {
      setState('idle');
    }
  }, [currentView]);

  const activeMessage = customTip ?? (state === 'idle' ? VIEW_TIPS[currentView] : null) ?? STATE_META[state].tip;

  const isLight = theme === 'light';
  const surfaceClass = isLight
    ? 'bg-white/95 border-slate-900/10 text-slate-900'
    : theme === 'midnight'
    ? 'bg-[#120b2d]/95 border-cyan-400/35 text-cyan-50'
    : 'bg-[#0f172a]/95 border-white/15 text-slate-100';

  const mutedText = isLight ? 'text-slate-600' : 'text-slate-400';
  const pillClass = isLight
    ? 'bg-slate-100 hover:bg-blue-50 text-slate-800 border-slate-200'
    : 'bg-white/5 hover:bg-blue-500/15 text-slate-100 border-white/10';

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
      {/* Popover glassmorphique */}
      {open && (
        <div
          role="dialog"
          aria-label="Assistant NOVA-256"
          className={`pointer-events-auto w-[300px] sm:w-[320px] rounded-2xl border backdrop-blur-xl p-4 shadow-2xl transition-all ${surfaceClass}`}
          style={{ boxShadow: 'var(--shadow-strong)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-xl nova-gradient-bg p-0.5 flex items-center justify-center shrink-0">
                <div className={`w-full h-full rounded-[10px] flex items-center justify-center ${isLight ? 'bg-slate-50' : 'bg-[#0a0f1a]'}`}>
                  <NovaMascot256 state={state} size={36} headOnly theme={theme} />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-sm tracking-tight">NOVA-256</span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                </div>
                <p className={`text-[11px] font-medium ${mutedText}`}>
                  Compagnon IA • État : {STATE_META[state].label}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer NOVA-256"
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold border ${pillClass}`}
            >
              ✕
            </button>
          </div>

          {/* Bulle de message */}
          <div
            className={`rounded-xl p-3 text-xs leading-relaxed mb-3 border ${
              isLight ? 'bg-slate-50 border-slate-200 text-slate-800' : 'bg-white/5 border-white/10 text-slate-200'
            }`}
          >
            {activeMessage}
          </div>

          {/* Sélecteur des 4 états animés */}
          <div className="grid grid-cols-4 gap-1 mb-3">
            {(Object.keys(STATE_META) as NovaState[]).map((key) => {
              const isActive = state === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setState(key);
                    setCustomTip(null);
                  }}
                  className={`py-1 rounded-lg text-[10px] font-bold transition-all border ${
                    isActive
                      ? 'nova-gradient-bg text-white border-transparent shadow-sm'
                      : `${pillClass} opacity-80 hover:opacity-100`
                  }`}
                >
                  {STATE_META[key].label}
                </button>
              );
            })}
          </div>

          {/* 3 Actions rapides */}
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                onNavigate(View.Catalog);
                setState('thinking');
                setCustomTip("Voici le catalogue ! Filtre par niveau N1→N3 selon ton objectif.");
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center justify-between ${pillClass}`}
            >
              <span>Recommander un parcours</span>
              <span className="text-blue-500">→</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setState('speaking');
                setCustomTip("Mode vocal prêt ! Lance n'importe quel cours pour discuter avec moi à l'oral.");
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center justify-between ${pillClass}`}
            >
              <span>Tester le mode vocal (TTS)</span>
              <span className="text-orange-500">●</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setState('success');
                setCustomTip("C'est parti ! J'ouvre le parcours Prompt Engineering N1.");
                onStartFeatured();
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold nova-gradient-bg text-white shadow-md shadow-blue-500/20 hover:opacity-95 transition-opacity flex items-center justify-between"
            >
              <span>Démarrer Prompt Engineering (N1)</span>
              <span>⚡</span>
            </button>
          </div>
        </div>
      )}

      {/* Bouton flottant persistant 56×56px */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Réduire la mascotte NOVA-256' : 'Ouvrir NOVA-256, votre mentor IA'}
        className={`pointer-events-auto group relative w-14 h-14 rounded-full p-[2px] nova-gradient-bg shadow-xl transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          isLight ? 'focus:ring-offset-slate-100' : 'focus:ring-offset-[#0a0f1a]'
        }`}
      >
        <div
          className={`w-full h-full rounded-full flex items-center justify-center overflow-hidden ${
            isLight ? 'bg-white' : 'bg-[#0a0f1a]'
          }`}
        >
          <NovaMascot256 state={state} size={46} headOnly theme={theme} />
        </div>
        <span
          className={`absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 ${
            isLight ? 'border-white' : 'border-[#0a0f1a]'
          }`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
};
