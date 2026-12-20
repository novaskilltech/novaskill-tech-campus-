
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CourseCard } from './components/CourseCard';
import { LearningInterface } from './components/LearningInterface';
import { CourseCreator } from './components/CourseCreator';
import { Checkout } from './components/Checkout';
import { AdminDashboard } from './components/AdminDashboard';
import { View, Course, UserRole, Theme } from './types';
import { COURSES as DEFAULT_COURSES } from './constants';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>('client');
  const [theme, setTheme] = useState<Theme>('dark');
  const [view, setView] = useState<View>(View.Home);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [allCourses, setAllCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [purchasedCourseIds, setPurchasedCourseIds] = useState<string[]>([]);
  const [isUnlimited, setIsUnlimited] = useState(false);

  useEffect(() => {
    document.body.className = `theme-${theme}`;
  }, [theme]);

  useEffect(() => {
    const savedCourses = localStorage.getItem('novaskill_custom_courses');
    if (savedCourses) {
      const custom = JSON.parse(savedCourses);
      const customIds = custom.map((c: Course) => c.id);
      const filteredDefaults = DEFAULT_COURSES.filter(c => !customIds.includes(c.id));
      setAllCourses([...filteredDefaults, ...custom]);
    }
    const savedPurchases = localStorage.getItem('novaskill_purchases');
    if (savedPurchases) setPurchasedCourseIds(JSON.parse(savedPurchases));
    const sub = localStorage.getItem('novaskill_unlimited');
    if (sub) setIsUnlimited(true);
  }, []);

  const isCourseOwned = (course: Course) => {
    if (isUnlimited) return true;
    if (!course.price || course.price === 0) return true;
    return purchasedCourseIds.includes(course.id);
  };

  const handleUpdatePrice = (id: string, newPrice: number) => {
    const updated = allCourses.map(c => c.id === id ? { ...c, price: newPrice } : c);
    setAllCourses(updated);
    saveCustomCourses(updated);
  };

  const saveCustomCourses = (courses: Course[]) => {
    const customOnly = courses.filter(c => c.id.startsWith('custom-') || DEFAULT_COURSES.some(d => d.id === c.id));
    localStorage.setItem('novaskill_custom_courses', JSON.stringify(customOnly));
  };

  const handleSaveCourse = (updatedCourse: Course) => {
    let newAllCourses;
    const exists = allCourses.find(c => c.id === updatedCourse.id);
    
    if (exists) {
      newAllCourses = allCourses.map(c => c.id === updatedCourse.id ? updatedCourse : c);
    } else {
      newAllCourses = [...allCourses, updatedCourse];
    }
    
    setAllCourses(newAllCourses);
    saveCustomCourses(newAllCourses);
    setEditingCourse(null);
    setView(View.AdminCourses);
  };

  const handleDeleteCourse = (id: string) => {
    if (window.confirm('Voulez-vous vraiment supprimer cette formation ?')) {
      const newAllCourses = allCourses.filter(c => c.id !== id);
      setAllCourses(newAllCourses);
      saveCustomCourses(newAllCourses);
    }
  };

  // Configuration des couleurs par catégorie
  const categoryConfig: Record<string, { color: string, titleColor: string }> = {
    'AI Strategy': { color: 'purple', titleColor: 'text-purple-400' },
    'Web Development': { color: 'cyan', titleColor: 'text-cyan-400' },
    'Content & SEO': { color: 'emerald', titleColor: 'text-emerald-400' },
    'Growth Marketing': { color: 'orange', titleColor: 'text-orange-400' },
    'Data Science': { color: 'pink', titleColor: 'text-pink-400' },
    'Coding': { color: 'yellow', titleColor: 'text-yellow-400' },
    'Pack Avantage': { color: 'indigo', titleColor: 'text-indigo-400' },
    'Bonus': { color: 'slate', titleColor: 'text-slate-400' }
  };

  const getCategoryColor = (categoryName: string) => {
    // Correspondance partielle pour gérer les noms légèrement différents ou custom
    const key = Object.keys(categoryConfig).find(k => categoryName.includes(k)) || 'Bonus';
    return categoryConfig[key].color;
  };

  const getCategoryTitleColor = (categoryName: string) => {
    const key = Object.keys(categoryConfig).find(k => categoryName.includes(k)) || 'Bonus';
    return categoryConfig[key].titleColor;
  };

  const renderContent = () => {
    switch (view) {
      case View.Home:
        return (
          <>
            <Hero 
              onStart={() => setView(View.Catalog)} 
              onFeatured={() => {
                const promptCourse = allCourses.find(c => c.id === 'prompt-1');
                if (promptCourse) { setSelectedCourse(promptCourse); setView(isCourseOwned(promptCourse) ? View.Learning : View.Checkout); }
              }}
            />
            <div className="px-6 pb-20 max-w-6xl mx-auto">
              <h2 className="text-2xl font-bold mb-10">Formations à la Une</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allCourses.slice(0, 3).map(course => (
                  <CourseCard 
                    key={course.id} 
                    course={course} 
                    isOwned={isCourseOwned(course)} 
                    accentColor={getCategoryColor(course.category)}
                    onClick={() => { setSelectedCourse(course); setView(isCourseOwned(course) ? View.Learning : View.Checkout); }} 
                  />
                ))}
              </div>
            </div>
          </>
        );

      case View.AdminCourses:
        return (
          <div className="pt-32 px-6 pb-20 max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-12">
              <h1 className="text-4xl font-bold">Gestion du Campus</h1>
              <button onClick={() => { setEditingCourse(null); setView(View.CreateCourse); }} className="px-6 py-3 rounded-xl nova-gradient-bg font-bold shadow-lg shadow-blue-500/20">+ Nouveau Cours</button>
            </div>
            <div className="glass-card rounded-3xl overflow-hidden border-white/10 shadow-xl">
              <table className="w-full text-left">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">Formation</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">Tarif (€)</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500">Statut</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase text-slate-500 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {allCourses.map(course => (
                    <tr key={course.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{course.icon}</span>
                          <div>
                            <div className="font-bold text-sm">{course.title}</div>
                            <div className="text-[10px] text-slate-500 uppercase">{course.expertName}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <input 
                          type="number" 
                          className="w-24 bg-slate-800/50 border border-slate-700 rounded-lg px-2 py-1 text-sm text-blue-400 font-bold outline-none focus:border-blue-500" 
                          value={course.price} 
                          onChange={(e) => handleUpdatePrice(course.id, parseFloat(e.target.value))}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-md ${course.price === 0 ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
                          {course.price === 0 ? 'GRATUIT' : 'PAYANT'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button 
                            onClick={() => { setEditingCourse(course); setView(View.CreateCourse); }}
                            className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-bold hover:bg-white/10 transition-colors"
                          >
                            Éditer
                          </button>
                          {course.id.startsWith('custom-') && (
                            <button 
                              onClick={() => handleDeleteCourse(course.id)}
                              className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-xs font-bold text-red-400 hover:bg-red-500/20 transition-colors"
                            >
                              Supprimer
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case View.CreateCourse:
        return <CourseCreator initialCourse={editingCourse} onSave={handleSaveCourse} onCancel={() => setView(View.AdminCourses)} />;

      case View.Catalog:
        // Groupement des cours par catégorie
        const coursesByCategory = allCourses.reduce((acc, course) => {
          const cat = course.category || 'Autres';
          if (!acc[cat]) acc[cat] = [];
          acc[cat].push(course);
          return acc;
        }, {} as Record<string, Course[]>);

        // Ordre d'affichage spécifique pour respecter la logique pédagogique
        const orderedCategories = [
          'AI Strategy',
          'Web Development',
          'Content & SEO',
          'Growth Marketing',
          'Data Science',
          'Coding',
          'Pack Avantage',
          'Bonus'
        ];

        // Ajouter les catégories custom à la fin si elles existent
        const allCategoryKeys = Array.from(new Set([...orderedCategories, ...Object.keys(coursesByCategory)]));

        return (
          <div className="pt-32 px-6 pb-20 max-w-7xl mx-auto">
             <div className="flex items-center justify-between mb-16">
                <div>
                  <h1 className="text-4xl md:text-5xl font-black mb-4">Catalogue <span className="nova-gradient-text">NovaSkill</span></h1>
                  <p className="text-slate-400 text-lg">Explorez nos filières d'excellence et maîtrisez les compétences du futur.</p>
                </div>
                {isUnlimited && <span className="hidden md:inline-block bg-orange-500/20 text-orange-400 text-xs font-bold px-4 py-2 rounded-full border border-orange-500/30 shadow-lg animate-pulse">Membre UNLIMITED 💎</span>}
             </div>

            <div className="space-y-20">
              {allCategoryKeys.map(category => {
                const categoryCourses = coursesByCategory[category];
                if (!categoryCourses || categoryCourses.length === 0) return null;

                return (
                  <div key={category} className="relative">
                    <div className="flex items-center gap-4 mb-8">
                      <div className={`h-8 w-1.5 rounded-full bg-gradient-to-b from-transparent via-white to-transparent opacity-20`}></div>
                      <h2 className={`text-2xl md:text-3xl font-bold tracking-tight ${getCategoryTitleColor(category)}`}>
                        {category}
                      </h2>
                      <div className="h-px flex-grow bg-gradient-to-r from-white/10 to-transparent"></div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {categoryCourses.map(course => (
                        <CourseCard 
                          key={course.id} 
                          course={course} 
                          isOwned={isCourseOwned(course)} 
                          accentColor={getCategoryColor(course.category)}
                          onClick={() => { setSelectedCourse(course); setView(isCourseOwned(course) ? View.Learning : View.Checkout); }} 
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case View.AdminDashboard: return <AdminDashboard courses={allCourses} purchasesCount={purchasedCourseIds.length + 150} />;
      case View.Checkout: return selectedCourse ? <Checkout course={selectedCourse} onSuccess={() => { setPurchasedCourseIds([...purchasedCourseIds, selectedCourse.id]); localStorage.setItem('novaskill_purchases', JSON.stringify([...purchasedCourseIds, selectedCourse.id])); setView(View.Learning); }} onCancel={() => setView(View.Catalog)} /> : null;
      case View.Learning: return selectedCourse ? <LearningInterface course={selectedCourse} onExit={() => setView(role === 'admin' ? View.AdminCourses : View.Catalog)} /> : null;
      case View.MyLearning: return (
        <div className="pt-32 px-6 pb-20 max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold mb-12">Mes Campus</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {allCourses.filter(isCourseOwned).map(course => (
              <CourseCard 
                key={course.id} 
                course={course} 
                isOwned={true} 
                accentColor={getCategoryColor(course.category)}
                onClick={() => { setSelectedCourse(course); setView(View.Learning); }} 
              />
            ))}
          </div>
        </div>
      );
      case View.SubscriptionPage:
        return (
          <div className="pt-32 px-6 pb-20 max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-5xl font-black mb-6">NovaSkill <span className="nova-gradient-text">Membership</span></h1>
              <p className="text-slate-400 text-xl max-w-2xl mx-auto">
                Rejoignez l'élite du numérique. Choisissez la formule qui correspond à votre ambition.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-20">
              {/* Pass Annuel */}
              <div className="glass-card p-8 rounded-3xl border-white/10 text-left flex flex-col relative group hover:border-blue-500/30 transition-all">
                <h3 className="text-2xl font-bold mb-2 text-white">Pass Annuel</h3>
                <div className="mb-6">
                  <span className="text-4xl font-black text-white">199€</span>
                  <span className="text-lg text-slate-500 font-normal">/an</span>
                </div>
                
                <ul className="space-y-4 mb-8 flex-grow">
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-green-400 font-bold">✓</span>
                    <span>Accès immédiat à <strong>toutes les formations</strong></span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-green-400 font-bold">✓</span>
                    <span><strong>Nouveaux cours mensuels</strong> inclus</span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-green-400 font-bold">✓</span>
                    <span>Templates & Bibliothèques de prompts</span>
                  </li>
                </ul>

                <button 
                  onClick={() => { setIsUnlimited(true); localStorage.setItem('novaskill_unlimited', 'true'); setView(View.MyLearning); }} 
                  className="w-full py-4 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 font-bold text-white transition-all"
                >
                  Choisir l'Annuel
                </button>
              </div>

              {/* Lifetime PRO */}
              <div className="glass-card p-8 rounded-3xl border-blue-500/30 text-left flex flex-col relative overflow-hidden ring-1 ring-blue-500/20">
                <div className="absolute top-0 right-0 bg-gradient-to-bl from-blue-600 to-blue-400 text-white text-[10px] font-bold px-4 py-1 rounded-bl-xl shadow-lg">
                  OFFRE POPULAIRE
                </div>
                
                <h3 className="text-2xl font-bold mb-2 text-white">Lifetime <span className="nova-gradient-text">PRO</span></h3>
                <div className="mb-6">
                  <span className="text-4xl font-black text-white">699€</span>
                  <span className="text-lg text-slate-500 font-normal"> unique</span>
                </div>

                <ul className="space-y-4 mb-8 flex-grow">
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-blue-400 font-bold">✓</span>
                    <span>Accès <strong>à vie</strong> au catalogue actuel</span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-blue-400 font-bold">✓</span>
                    <span><strong>24 mois</strong> de mises à jour incluses</span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-blue-400 font-bold">✓</span>
                    <span>Avantage Coaching <strong>-15% à vie</strong></span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-500 text-sm italic">
                    <span className="text-slate-600">•</span>
                    <span>Option "Pass Updates" après 2 ans (49€/an)</span>
                  </li>
                </ul>

                <button 
                  onClick={() => { setIsUnlimited(true); localStorage.setItem('novaskill_unlimited', 'true'); setView(View.MyLearning); }} 
                  className="w-full py-4 rounded-xl nova-gradient-bg font-bold text-white shadow-xl shadow-blue-500/20 hover:scale-[1.02] transition-transform"
                >
                  Devenir Membre à Vie
                </button>
              </div>
            </div>

            {/* Coaching Section */}
            <div className="glass-card p-8 rounded-3xl border-white/10 text-center max-w-3xl mx-auto">
              <h3 className="text-2xl font-bold mb-4">Besoin d'un mentor dédié ?</h3>
              <p className="text-slate-400 mb-8">
                Débloquez vos projets avec nos sessions de coaching en consultation privée.
                <br/>
                <span className="text-blue-400 font-bold text-sm">(-15% pour les membres Lifetime PRO)</span>
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Audit Flash</div>
                  <div className="text-xl font-bold mb-2">49€</div>
                  <p className="text-xs text-slate-400">Review asynchrone d'un projet ou contenu.</p>
                </div>
                <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-2 h-2 bg-blue-500 rounded-bl-lg"></div>
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Stratégie</div>
                  <div className="text-xl font-bold mb-2">149€</div>
                  <p className="text-xs text-slate-400">1h de visio pour structurer votre plan d'action.</p>
                </div>
                <div className="bg-slate-800/50 p-4 rounded-xl border border-white/5">
                  <div className="text-xs text-slate-500 uppercase font-bold mb-1">Pack Action</div>
                  <div className="text-xl font-bold mb-2">499€</div>
                  <p className="text-xs text-slate-400">4 sessions de suivi pour garantir vos résultats.</p>
                </div>
              </div>
              
              <button className="mt-8 px-8 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-sm font-bold transition-all">
                Réserver une session
              </button>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen">
      {view !== View.Learning && (
        <Navbar currentView={view} setView={setView} role={role} setRole={setRole} theme={theme} setTheme={setTheme} />
      )}
      <main>{renderContent()}</main>
    </div>
  );
};

export default App;
