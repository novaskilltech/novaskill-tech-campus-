
import React, { useState } from 'react';
import { View, UserRole, Theme, ExperienceMode } from '../types';
import { Logo3D } from './Logo3D';

interface NavbarProps {
  currentView: View;
  setView: (view: View) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  experienceMode: ExperienceMode;
  setExperienceMode: (mode: ExperienceMode) => void;
  showAdminToggle?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setView,
  role,
  setRole,
  theme,
  setTheme,
  experienceMode,
  setExperienceMode,
  showAdminToggle = false,
}) => {
  const isAdmin = showAdminToggle && role === 'admin';
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (view: View) => {
    setView(view);
    setMenuOpen(false);
  };

  const navButtonClass = (view: View, accent?: string) =>
    `text-sm font-medium transition-colors ${accent || ''} ${currentView === view ? 'underline underline-offset-4' : 'opacity-90 hover:opacity-100'}`;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card px-4 sm:px-6 py-3 sm:py-4 border-b border-white/10">
      <div className="flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-3 cursor-pointer shrink-0"
          onClick={() => navigate(isAdmin ? View.AdminDashboard : View.Home)}
        >
          <Logo3D size="sm" />
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold tracking-tight">NovaSkill</h1>
            <p className="text-[10px] text-blue-400 font-medium uppercase tracking-[0.2em]">
              {isAdmin ? 'Admin Console' : 'Tech Campus'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {!isAdmin && (
            <div
              role="group"
              aria-label="Choisir le mode d'interface"
              className={`hidden sm:flex p-1 rounded-lg border ${theme === 'light' ? 'bg-slate-200/80 border-slate-300' : 'bg-slate-900/80 border-white/10'}`}
            >
              <button
                type="button"
                onClick={() => setExperienceMode('beginner')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                  experienceMode === 'beginner'
                    ? 'bg-emerald-500 text-slate-950 shadow-sm'
                    : theme === 'light'
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                🌱 Débutant
              </button>
              <button
                type="button"
                onClick={() => setExperienceMode('pro')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition-all ${
                  experienceMode === 'pro'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : theme === 'light'
                    ? 'text-slate-600 hover:text-slate-900'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                ⚡ Pro
              </button>
            </div>
          )}

          <div className={`flex p-1 rounded-lg border ${theme === 'light' ? 'bg-slate-200/80 border-slate-300' : theme === 'midnight' ? 'bg-[#120b2d]/90 border-cyan-400/30' : 'bg-slate-800/80 border-white/10'}`}>
            <button onClick={() => setTheme('light')} className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${theme === 'light' ? 'bg-white text-slate-900 shadow-sm' : theme === 'midnight' ? 'text-cyan-100/80 hover:text-white' : 'text-slate-200 hover:text-white'}`}>Classique</button>
            <button onClick={() => setTheme('dark')} className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${theme === 'dark' ? 'bg-slate-600 text-white shadow-sm' : theme === 'light' ? 'text-slate-600 hover:text-slate-900' : 'text-slate-200 hover:text-white'}`}>Nuit</button>
            <button onClick={() => setTheme('midnight')} className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${theme === 'midnight' ? 'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-sm shadow-cyan-500/30' : theme === 'light' ? 'text-slate-600 hover:text-slate-900' : 'text-slate-200 hover:text-white'}`}>Futuriste</button>
          </div>

          <div className="hidden md:flex items-center gap-6">
            {!isAdmin ? (
              <>
                <button onClick={() => navigate(View.Catalog)} className={navButtonClass(View.Catalog)}>Formations</button>
                <button onClick={() => navigate(View.MyLearning)} className={navButtonClass(View.MyLearning)}>Mes Cours</button>
                <button onClick={() => navigate(View.SubscriptionPage)} className={navButtonClass(View.SubscriptionPage, 'font-bold text-orange-500')}>Unlimited 💎</button>
              </>
            ) : (
              <>
                <button onClick={() => navigate(View.AdminDashboard)} className={navButtonClass(View.AdminDashboard)}>Stats</button>
                <button onClick={() => navigate(View.AdminCourses)} className={navButtonClass(View.AdminCourses)}>Gestion</button>
              </>
            )}
          </div>

          {showAdminToggle && (
            <button
              onClick={() => {
                const newRole = role === 'admin' ? 'client' : 'admin';
                setRole(newRole);
                navigate(newRole === 'admin' ? View.AdminDashboard : View.Home);
              }}
              className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border border-[var(--border)] bg-white/10 hover:bg-white/20"
            >
              {isAdmin ? 'Élève' : 'Formateur'}
            </button>
          )}

          <button
            type="button"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(prev => !prev)}
            className="md:hidden px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-white/10 text-sm font-bold"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-[var(--border)] flex flex-col gap-2">
          {!isAdmin && (
            <div className="flex items-center gap-2 px-2 pb-2 border-b border-[var(--border)]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Mode :</span>
              <button
                type="button"
                onClick={() => setExperienceMode('beginner')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${experienceMode === 'beginner' ? 'bg-emerald-500 text-slate-950' : 'bg-white/5 text-slate-400'}`}
              >
                🌱 Débutant
              </button>
              <button
                type="button"
                onClick={() => setExperienceMode('pro')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold ${experienceMode === 'pro' ? 'bg-blue-600 text-white' : 'bg-white/5 text-slate-400'}`}
              >
                ⚡ Pro
              </button>
            </div>
          )}
          {!isAdmin ? (
            <>
              <button onClick={() => navigate(View.Catalog)} className="text-left py-2 px-3 rounded-lg hover:bg-white/10 text-sm font-medium">Formations</button>
              <button onClick={() => navigate(View.MyLearning)} className="text-left py-2 px-3 rounded-lg hover:bg-white/10 text-sm font-medium">Mes Cours</button>
              <button onClick={() => navigate(View.SubscriptionPage)} className="text-left py-2 px-3 rounded-lg hover:bg-white/10 text-sm font-bold text-orange-500">Unlimited 💎</button>
            </>
          ) : (
            <>
              <button onClick={() => navigate(View.AdminDashboard)} className="text-left py-2 px-3 rounded-lg hover:bg-white/10 text-sm font-medium">Stats</button>
              <button onClick={() => navigate(View.AdminCourses)} className="text-left py-2 px-3 rounded-lg hover:bg-white/10 text-sm font-medium">Gestion</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};
