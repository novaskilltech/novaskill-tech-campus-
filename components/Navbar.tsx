
import React from 'react';
import { View, UserRole, Theme } from '../types';
import { Logo3D } from './Logo3D';

interface NavbarProps {
  currentView: View;
  setView: (view: View) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setView, role, setRole, theme, setTheme }) => {
  const isAdmin = role === 'admin';

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-card px-6 py-4 flex items-center justify-between border-b border-white/10">
      <div 
        className="flex items-center gap-4 cursor-pointer"
        onClick={() => setView(isAdmin ? View.AdminDashboard : View.Home)}
      >
        <Logo3D size="sm" />
        <div className="hidden sm:block">
          <h1 className="text-xl font-bold tracking-tight">NovaSkill</h1>
          <p className="text-[10px] text-blue-400 font-medium uppercase tracking-[0.2em]">
            {isAdmin ? 'Admin Console' : 'Tech Campus'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 sm:gap-6">
        <div className="flex bg-slate-800/50 p-1 rounded-lg border border-white/5">
          <button onClick={() => setTheme('light')} className={`px-2 py-1 rounded-md text-[10px] font-bold ${theme === 'light' ? 'bg-white text-black' : 'text-slate-500'}`}>Quartz</button>
          <button onClick={() => setTheme('dark')} className={`px-2 py-1 rounded-md text-[10px] font-bold ${theme === 'dark' ? 'bg-slate-700 text-white' : 'text-slate-500'}`}>Nuit</button>
          <button onClick={() => setTheme('midnight')} className={`px-2 py-1 rounded-md text-[10px] font-bold ${theme === 'midnight' ? 'bg-blue-900 text-white' : 'text-slate-500'}`}>Minuit</button>
        </div>

        <div className="hidden md:flex items-center gap-6">
          {!isAdmin ? (
            <>
              <button onClick={() => setView(View.Catalog)} className="text-sm font-medium">Formations</button>
              <button onClick={() => setView(View.MyLearning)} className="text-sm font-medium">Mes Cours</button>
              <button onClick={() => setView(View.SubscriptionPage)} className="text-sm font-bold text-orange-400">Unlimited 💎</button>
            </>
          ) : (
            <>
              <button onClick={() => setView(View.AdminDashboard)} className="text-sm font-medium">Stats</button>
              <button onClick={() => setView(View.AdminCourses)} className="text-sm font-medium">Gestion</button>
            </>
          )}
        </div>

        <button 
          onClick={() => {
            const newRole = role === 'admin' ? 'client' : 'admin';
            setRole(newRole);
            setView(newRole === 'admin' ? View.AdminDashboard : View.Home);
          }}
          className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10"
        >
          {isAdmin ? 'Élève' : 'Formateur'}
        </button>
      </div>
    </nav>
  );
};
