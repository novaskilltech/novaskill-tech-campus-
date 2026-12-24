
import React from 'react';
import { Course } from '../types';

interface AdminDashboardProps {
  courses: Course[];
  purchasesCount: number;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ courses, purchasesCount }) => {
  const totalRevenue = courses.length === 0 ? 0 : courses.reduce((acc, curr) => {
    // Calcul simplifié pour la démo: prix * estimation d'étudiants (simulé)
    const price = curr.price || 0;
    return acc + (price * Math.floor(purchasesCount / courses.length));
  }, 0);

  const demoSales = courses.slice(0, 4);

  const stats = [
    { label: 'Revenus (Démo)', value: `${totalRevenue.toFixed(2)}€`, icon: '💰', color: 'text-green-400' },
    { label: 'Inscriptions (Démo)', value: purchasesCount, icon: '👨‍🎓', color: 'text-blue-400' },
    { label: 'Formations Actives', value: courses.length, icon: '📚', color: 'text-orange-400' },
    { label: 'Satisfaction (Démo)', value: 'N/A', icon: '⭐', color: 'text-yellow-400' },
  ];

  return (
    <div className="pt-32 px-6 pb-20 max-w-6xl mx-auto">
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-4 py-3 mb-8 text-xs text-amber-300">
        ⚠️ <strong>Mode démo sans backend</strong> : les indicateurs de revenus et d'activité ci-dessous sont simulés localement.
      </div>
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-2">Tableau de Bord <span className="nova-gradient-text">NovaSkill</span></h1>
        <p className="text-slate-400">Gérez votre académie et suivez la croissance de vos campus numériques.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <div key={i} className="glass-card p-6 rounded-3xl border-white/10">
            <div className="text-2xl mb-4">{stat.icon}</div>
            <div className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-1">{stat.label}</div>
            <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card rounded-3xl border-white/10 p-8">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-3">
            <span className="w-2 h-8 rounded-full nova-gradient-bg"></span>
            Activité simulée (Démo)
          </h2>
          <div className="space-y-4">
            {demoSales.map((course, i) => (
              <div key={course.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-xl">{course.icon}</div>
                  <div>
                    <div className="text-sm font-bold text-white">Exemple #{i + 1} (donnée fictive)</div>
                    <div className="text-[10px] text-slate-500 uppercase font-bold tracking-tight">Simulation locale</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-green-400">{(course.price || 0).toFixed(2)}€</div>
                  <div className="text-[10px] text-slate-500 truncate max-w-[180px]">{course.title}</div>
                </div>
              </div>
            ))}
            {demoSales.length === 0 && (
              <p className="text-sm text-slate-400">Aucune formation disponible.</p>
            )}
          </div>
        </div>

        <div className="glass-card rounded-3xl border-white/10 p-8">
          <h2 className="text-xl font-bold mb-6">Actions Rapides</h2>
          <div className="space-y-3">
            <button className="w-full py-3 px-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold text-sm hover:bg-blue-500/20 transition-all text-left flex items-center justify-between">
              Exporter les revenus <span>📥</span>
            </button>
            <button className="w-full py-3 px-4 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold text-sm hover:bg-orange-500/20 transition-all text-left flex items-center justify-between">
              Message aux étudiants <span>✉️</span>
            </button>
            <button className="w-full py-3 px-4 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 font-bold text-sm hover:bg-slate-700 transition-all text-left flex items-center justify-between">
              Support Campus <span>🛠️</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
