
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CourseCard } from './components/CourseCard';
import { LearningInterface } from './components/LearningInterface';
import { CourseCreator } from './components/CourseCreator';
import { Checkout } from './components/Checkout';
import { AdminDashboard } from './components/AdminDashboard';
import { NovaMascotWidget } from './components/NovaMascotWidget';
import { Footer } from './components/Footer';
import { InfoPages } from './components/InfoPages';
import { View, Course, UserRole, Theme, ExperienceMode, CourseProgress } from './types';
import { COURSES as RAW_DEFAULT_COURSES, MEMBERSHIP_STRIPE_LINKS } from './constants';
import { COURSE_CURRICULA } from './data/curricula';

const DEFAULT_COURSES: Course[] = RAW_DEFAULT_COURSES.map(c => ({
  ...c,
  modules: COURSE_CURRICULA[c.id] || c.modules,
}));

const App: React.FC = () => {
  const isAdminModeAllowed = import.meta.env.DEV;
  const [role, setRole] = useState<UserRole>('client');
  const [theme, setTheme] = useState<Theme>('dark');
  const [experienceMode, setExperienceMode] = useState<ExperienceMode>('beginner');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<string>('ALL');
  const [view, setView] = useState<View>(View.Home);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [allCourses, setAllCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [purchasedCourseIds, setPurchasedCourseIds] = useState<string[]>([]);
  const [courseProgress, setCourseProgress] = useState<Record<string, CourseProgress>>({});
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);

  const handleSetExperienceMode = (mode: ExperienceMode) => {
    setExperienceMode(mode);
    try {
      localStorage.setItem('novaskill_mode', mode);
    } catch {}
  };

  const handleUpdateProgress = (courseId: string, next: CourseProgress) => {
    setCourseProgress(prev => {
      const updated = { ...prev, [courseId]: next };
      try {
        localStorage.setItem('novaskill_progress', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  useEffect(() => {
    document.body.className = `theme-${theme}`;
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view]);

  useEffect(() => {
    try {
      const savedCourses = localStorage.getItem('novaskill_custom_courses');
      if (savedCourses) {
        const custom = JSON.parse(savedCourses);
        if (Array.isArray(custom)) {
          const customHydrated = custom.map((c: Course) => ({
            ...c,
            modules: c.modules || COURSE_CURRICULA[c.id],
          }));
          const customIds = customHydrated.map((c: Course) => c.id);
          const filteredDefaults = DEFAULT_COURSES.filter(c => !customIds.includes(c.id));
          setAllCourses([...filteredDefaults, ...customHydrated]);
        }
      }
      const savedMode = localStorage.getItem('novaskill_mode');
      if (savedMode === 'beginner' || savedMode === 'pro') {
        setExperienceMode(savedMode);
      }
      const savedProgress = localStorage.getItem('novaskill_progress');
      if (savedProgress) {
        const parsedProgress = JSON.parse(savedProgress);
        if (parsedProgress && typeof parsedProgress === 'object') {
          setCourseProgress(parsedProgress);
        }
      }
      const savedPurchases = localStorage.getItem('novaskill_purchases');
      if (savedPurchases) {
        const parsedPurchases = JSON.parse(savedPurchases);
        if (Array.isArray(parsedPurchases)) setPurchasedCourseIds(parsedPurchases);
      }
      const sub = localStorage.getItem('novaskill_unlimited');
      if (sub) setIsUnlimited(true);

      // Retour Stripe Checkout (?paid=<course_id|unlimited>)
      const params = new URLSearchParams(window.location.search);
      const paid = params.get('paid');
      if (paid) {
        if (paid === 'unlimited') {
          setIsUnlimited(true);
          localStorage.setItem('novaskill_unlimited', 'true');
          setPaymentNotice('Merci ! Votre abonnement NovaSkill Membership est activé sur cet appareil.');
          setView(View.MyLearning);
        } else {
          const prev = JSON.parse(localStorage.getItem('novaskill_purchases') || '[]');
          const packIncludes: Record<string, string[]> = {
            'pack-ai-marketing': ['pack-ai-marketing', 'prompt-1', 'prompt-2', 'seo-1', 'seo-2', 'growth-1', 'growth-2'],
            'pack-fullstack': ['pack-fullstack', 'front-1', 'front-3', 'py-1', 'py-2'],
          };
          const unlocked = packIncludes[paid] || [paid];
          const next = Array.from(new Set([...(Array.isArray(prev) ? prev : []), ...unlocked]));
          setPurchasedCourseIds(next);
          localStorage.setItem('novaskill_purchases', JSON.stringify(next));
          setPaymentNotice('Merci ! Votre formation est débloquée sur cet appareil.');
          setView(View.MyLearning);
        }
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (error) {
      console.error("Erreur de lecture localStorage:", error);
    }
  }, []);

  const isCourseOwned = (course: Course) => {
    if (isUnlimited) return true;
    if (!course.price || course.price === 0) return true;
    return purchasedCourseIds.includes(course.id);
  };

  const openCourse = (course: Course) => {
    if (course.externalUrl && course.externalUrl.startsWith('https://')) {
      window.open(course.externalUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setSelectedCourse(course);
    setView(isCourseOwned(course) ? View.Learning : View.Checkout);
  };

  const handleUpdatePrice = (id: string, newPrice: number) => {
    const safePrice = Number.isNaN(newPrice) ? 0 : Math.max(0, newPrice);
    const updated = allCourses.map(c => c.id === id ? { ...c, price: safePrice } : c);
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

  const handleClearLocalData = () => {
    localStorage.removeItem('novaskill_custom_courses');
    localStorage.removeItem('novaskill_purchases');
    localStorage.removeItem('novaskill_unlimited');
    localStorage.removeItem('novaskill_mode');
    localStorage.removeItem('novaskill_progress');
    setAllCourses(DEFAULT_COURSES);
    setPurchasedCourseIds([]);
    setCourseProgress({});
    setExperienceMode('beginner');
    setIsUnlimited(false);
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
    'Cybersécurité': { color: 'rose', titleColor: 'text-rose-400' },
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
      case View.Home: {
        const freeHookCourse = allCourses.find(c => c.id === 'antigravity-academy-fr');
        const openFreeHook = () => {
          if (freeHookCourse) openCourse(freeHookCourse);
        };

        return (
          <>
            <Hero
              theme={theme}
              onStart={() => setView(View.Catalog)}
              onFreeHook={openFreeHook}
              onFeatured={() => {
                const promptCourse = allCourses.find(c => c.id === 'prompt-1');
                if (promptCourse) { setSelectedCourse(promptCourse); setView(isCourseOwned(promptCourse) ? View.Learning : View.Checkout); }
              }}
            />

            {freeHookCourse && (
              <section className="px-6 pb-16 max-w-6xl mx-auto">
                <div
                  className={`glass-card rounded-3xl p-7 sm:p-10 border relative overflow-hidden ${
                    theme === 'light'
                      ? 'border-emerald-300/70 bg-gradient-to-br from-emerald-50/90 via-white/90 to-blue-50/90'
                      : 'border-emerald-500/30 bg-gradient-to-br from-emerald-950/40 via-slate-900/60 to-blue-950/40'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="max-w-2xl">
                      <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 mb-4">
                        🎁 100 % Gratuit • Accès libre • ~30 h
                      </span>
                      <h2 className="text-2xl sm:text-4xl font-black mb-3 tracking-tight">
                        Antigravity Academy FR <span className="nova-gradient-text">— 28 modules</span>
                      </h2>
                      <p className={`text-sm sm:text-base leading-relaxed mb-4 ${theme === 'light' ? 'text-slate-700' : 'text-slate-300'}`}>
                        Apprenez Google Antigravity étape par étape : <strong>Initiation</strong>, <strong>Autonomie</strong>, <strong>Personnalisation</strong> (Rules, Skills, MCP, Hooks, sous-agents) et <strong>Perfectionnement</strong> avec ateliers pratiques, captures et quiz.
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Formation indépendante, non affiliée ni certifiée par Google.
                      </p>
                    </div>
                    <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3">
                      <button
                        type="button"
                        onClick={openFreeHook}
                        className="px-7 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm sm:text-base shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.02] whitespace-nowrap"
                      >
                        Accéder gratuitement ↗
                      </button>
                      <button
                        type="button"
                        onClick={() => setView(View.Catalog)}
                        className={`px-7 py-3 rounded-2xl font-bold text-xs sm:text-sm border transition-all whitespace-nowrap ${
                          theme === 'light'
                            ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                            : 'border-white/15 text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        Voir tout le catalogue
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Sélecteur Dual-Interface : Débutant vs Pro */}
            <section className="px-6 pb-14 max-w-6xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleSetExperienceMode('beginner')}
                  className={`text-left glass-card rounded-2xl p-6 border transition-all ${
                    experienceMode === 'beginner'
                      ? 'border-emerald-500 ring-2 ring-emerald-500/30 shadow-lg shadow-emerald-500/10'
                      : 'border-white/10 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase tracking-widest text-emerald-500">🌱 Interface Débutant</span>
                    {experienceMode === 'beginner' && (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950">ACTIF</span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold mb-1">Apprendre pas à pas (Niveaux 1 à 0 €)</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Explications simples sans jargon, analogies concrètes, ateliers guidés, mini-quiz et tous les Niveaux 1 gratuits.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSetExperienceMode('pro')}
                  className={`text-left glass-card rounded-2xl p-6 border transition-all ${
                    experienceMode === 'pro'
                      ? 'border-blue-500 ring-2 ring-blue-500/30 shadow-lg shadow-blue-500/10'
                      : 'border-white/10 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-black uppercase tracking-widest text-blue-400">⚡ Interface Pro</span>
                    {experienceMode === 'pro' && (
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-blue-600 text-white">ACTIF</span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold mb-1">Mode accéléré & livrables prod (N2 / N3 / Packs)</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Split-screen productivité, checklists prod, pièges critiques, templates copiables et mentor IA direct.
                  </p>
                </button>
              </div>
            </section>

            <div className="px-6 pb-20 max-w-6xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
                <div>
                  <h2 className="text-2xl font-bold">
                    {experienceMode === 'beginner'
                      ? 'Démarrez gratuitement — Niveaux 1 (0 €)'
                      : 'Parcours Pro — Opérationnel & Architecture'}
                  </h2>
                  <p className="text-sm text-slate-400 mt-1">
                    {experienceMode === 'beginner'
                      ? 'Tous les Niveaux 1 de chaque filière sont accessibles gratuitement pour pratiquer tout de suite.'
                      : 'Sélection orientée livrables métier, industrialisation et compétences avancées (N2 & N3).'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView(View.Catalog)}
                  className="text-xs font-bold text-blue-400 hover:underline"
                >
                  Explorer tout le catalogue →
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(experienceMode === 'beginner'
                  ? allCourses.filter(c => (!c.price || c.price === 0) && !c.externalUrl).slice(0, 7)
                  : allCourses.filter(c => c.difficulty === 'Intermédiaire' || c.difficulty === 'Expert').slice(0, 6)
                ).map(course => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    isOwned={isCourseOwned(course)}
                    accentColor={getCategoryColor(course.category)}
                    onClick={() => openCourse(course)}
                  />
                ))}
              </div>
            </div>
          </>
        );
      }

      case View.AdminCourses:
        if (!isAdminModeAllowed) return null;
        return (
          <div className="pt-32 px-6 pb-20 max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-12">
              <h1 className="text-4xl font-bold">Gestion du Campus</h1>
              <button onClick={() => { setEditingCourse(null); setView(View.CreateCourse); }} className="px-6 py-3 rounded-xl nova-gradient-bg font-bold shadow-lg shadow-blue-500/20">+ Nouveau Cours</button>
            </div>
            <div className="glass-card rounded-3xl overflow-x-auto border-white/10 shadow-xl">
              <table className="w-full min-w-[560px] text-left">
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
        if (!isAdminModeAllowed) return null;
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
          'Cybersécurité',
          'Pack Avantage',
          'Bonus'
        ];

        // Ajouter les catégories custom à la fin si elles existent
        const allCategoryKeys = Array.from(new Set([...orderedCategories, ...Object.keys(coursesByCategory)]));

        const freeEntryCourses = allCourses.filter(c => !c.price || c.price === 0);
        const visibleCategoryKeys = experienceMode === 'pro' && catalogCategoryFilter !== 'ALL'
          ? allCategoryKeys.filter(k => k === catalogCategoryFilter)
          : allCategoryKeys;

        return (
          <div className="pt-32 px-6 pb-20 max-w-7xl mx-auto">
             <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
                <div>
                  <span className={`inline-block text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3 ${
                    experienceMode === 'beginner'
                      ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                      : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                  }`}>
                    {experienceMode === 'beginner' ? '🌱 Catalogue Mode Débutant' : '⚡ Catalogue Mode Pro'}
                  </span>
                  <h1 className="text-4xl md:text-5xl font-black mb-3">Catalogue <span className="nova-gradient-text">NovaSkill</span></h1>
                  <p className="text-slate-400 text-lg">
                    {experienceMode === 'beginner'
                      ? 'Tous les Niveaux 1 sont 100 % gratuits pour débuter sans barrière.'
                      : 'Filtrez par filière et accédez directement aux modules opérationnels N2, N3 et Packs.'}
                  </p>
                </div>
                {isUnlimited && <span className="hidden md:inline-block bg-orange-500/20 text-orange-400 text-xs font-bold px-4 py-2 rounded-full border border-orange-500/30 shadow-lg animate-pulse">Membre UNLIMITED 💎</span>}
             </div>

            {experienceMode === 'beginner' && freeEntryCourses.length > 0 && (
              <div className="mb-16">
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-8 w-1.5 rounded-full bg-emerald-500"></div>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-emerald-500">
                    Accès Gratuit — Niveaux 1 & Découverte (0 €)
                  </h2>
                  <div className="h-px flex-grow bg-gradient-to-r from-emerald-500/30 to-transparent"></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {freeEntryCourses.map(course => (
                    <CourseCard
                      key={`free-${course.id}`}
                      course={course}
                      isOwned={isCourseOwned(course)}
                      accentColor={getCategoryColor(course.category)}
                      onClick={() => openCourse(course)}
                    />
                  ))}
                </div>
              </div>
            )}

            {experienceMode === 'pro' && (
              <div className="flex flex-wrap gap-2 mb-10">
                <button
                  type="button"
                  onClick={() => setCatalogCategoryFilter('ALL')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    catalogCategoryFilter === 'ALL' ? 'bg-blue-600 text-white border-blue-600' : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  Toutes les filières
                </button>
                {allCategoryKeys.filter(cat => coursesByCategory[cat]?.length).map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatalogCategoryFilter(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      catalogCategoryFilter === cat ? 'bg-blue-600 text-white border-blue-600' : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-20">
              {visibleCategoryKeys.map(category => {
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
                          onClick={() => openCourse(course)} 
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case View.AdminDashboard:
        if (!isAdminModeAllowed) return null;
        return <AdminDashboard courses={allCourses} purchasesCount={purchasedCourseIds.length + 150} />;
      case View.Checkout: return selectedCourse ? <Checkout course={selectedCourse} onSuccess={() => { const nextPurchases = Array.from(new Set([...purchasedCourseIds, selectedCourse.id])); setPurchasedCourseIds(nextPurchases); localStorage.setItem('novaskill_purchases', JSON.stringify(nextPurchases)); setView(View.Learning); }} onCancel={() => setView(View.Catalog)} /> : null;
      case View.Learning:
        return selectedCourse ? (
          <LearningInterface
            course={selectedCourse}
            onExit={() => setView(role === 'admin' ? View.AdminCourses : View.Catalog)}
            experienceMode={experienceMode}
            setExperienceMode={handleSetExperienceMode}
            theme={theme}
            progress={courseProgress[selectedCourse.id]}
            onUpdateProgress={handleUpdateProgress}
          />
        ) : null;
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
                onClick={() => openCourse(course)} 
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

            <div className="grid md:grid-cols-3 gap-6 mb-20">
              {/* Pass Mensuel */}
              <div className="glass-card p-8 rounded-3xl border-white/10 text-left flex flex-col relative group hover:border-blue-500/30 transition-all">
                <h3 className="text-2xl font-bold mb-2">Pass Mensuel</h3>
                <div className="mb-6">
                  <span className="text-4xl font-black">29€</span>
                  <span className="text-lg text-slate-500 font-normal">/mois</span>
                </div>
                
                <ul className="space-y-4 mb-8 flex-grow text-sm">
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-green-400 font-bold">✓</span>
                    <span>Accès à <strong>toutes les formations</strong></span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-green-400 font-bold">✓</span>
                    <span>Chat IA illimité + <strong>120 min audio/mois</strong></span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-green-400 font-bold">✓</span>
                    <span>Sans engagement</span>
                  </li>
                </ul>

                <a
                  href={MEMBERSHIP_STRIPE_LINKS.mensuel}
                  className="w-full py-4 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 font-bold text-center transition-all"
                >
                  Choisir le Mensuel
                </a>
              </div>

              {/* Pass Annuel */}
              <div className="glass-card p-8 rounded-3xl border-blue-500/40 text-left flex flex-col relative overflow-hidden ring-1 ring-blue-500/30">
                <div className="absolute top-0 right-0 bg-gradient-to-bl from-blue-600 to-blue-400 text-white text-[10px] font-bold px-4 py-1 rounded-bl-xl shadow-lg">
                  POPULAIRE (-43%)
                </div>
                <h3 className="text-2xl font-bold mb-2">Pass Annuel</h3>
                <div className="mb-6">
                  <span className="text-4xl font-black">199€</span>
                  <span className="text-lg text-slate-500 font-normal">/an</span>
                </div>
                
                <ul className="space-y-4 mb-8 flex-grow text-sm">
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-green-400 font-bold">✓</span>
                    <span>Accès immédiat à <strong>toutes les formations</strong></span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-green-400 font-bold">✓</span>
                    <span>Chat IA illimité + <strong>150 min audio/mois</strong></span>
                  </li>
                  <li className="flex items-start gap-3 text-slate-300">
                    <span className="text-green-400 font-bold">✓</span>
                    <span><strong>Nouveaux cours mensuels</strong> inclus</span>
                  </li>
                </ul>

                <a
                  href={MEMBERSHIP_STRIPE_LINKS.annuel}
                  className="w-full py-4 rounded-xl nova-gradient-bg font-bold text-white text-center shadow-xl shadow-blue-500/20 hover:scale-[1.02] transition-transform"
                >
                  Choisir l'Annuel
                </a>
              </div>

              {/* Lifetime PRO */}
              <div className="glass-card p-8 rounded-3xl border-orange-500/30 text-left flex flex-col relative overflow-hidden">
                <h3 className="text-2xl font-bold mb-2">Lifetime <span className="nova-gradient-text">PRO</span></h3>
                <div className="mb-6">
                  <span className="text-4xl font-black">599€</span>
                  <span className="text-lg text-slate-500 font-normal"> unique</span>
                </div>

                <ul className="space-y-4 mb-8 flex-grow text-sm">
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
                  <li className="flex items-start gap-3 text-slate-500 text-xs italic">
                    <span className="text-slate-600">•</span>
                    <span>Option "Pass Updates" après 2 ans (49€/an)</span>
                  </li>
                </ul>

                <a
                  href={MEMBERSHIP_STRIPE_LINKS.lifetime}
                  className="w-full py-4 rounded-xl border border-orange-500/40 bg-orange-500/10 hover:bg-orange-500/20 font-bold text-center transition-all"
                >
                  Devenir Membre à Vie
                </a>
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
      case View.About:
      case View.LegalNotice:
      case View.CGV:
      case View.CGU:
      case View.Privacy:
      case View.Contact:
        return (
          <InfoPages
            view={view}
            theme={theme}
            setView={setView}
            onClearLocalData={handleClearLocalData}
          />
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen">
      {view !== View.Learning && (
        <Navbar
          currentView={view}
          setView={setView}
          role={isAdminModeAllowed ? role : 'client'}
          setRole={setRole}
          theme={theme}
          setTheme={setTheme}
          experienceMode={experienceMode}
          setExperienceMode={handleSetExperienceMode}
          showAdminToggle={isAdminModeAllowed}
        />
      )}
      <main>
        {paymentNotice && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-green-600/95 text-white px-6 py-3 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-4 text-sm font-bold">
            <span>✅ {paymentNotice}</span>
            <button onClick={() => setPaymentNotice(null)} className="opacity-80 hover:opacity-100">✕</button>
          </div>
        )}
        {renderContent()}
      </main>
      {view !== View.Learning && (
        <Footer theme={theme} setView={setView} />
      )}
      <NovaMascotWidget
        currentView={view}
        theme={theme}
        onNavigate={(nextView) => setView(nextView)}
        onStartFeatured={() => {
          const promptCourse = allCourses.find(c => c.id === 'prompt-1');
          if (promptCourse) {
            setSelectedCourse(promptCourse);
            setView(isCourseOwned(promptCourse) ? View.Learning : View.Checkout);
          }
        }}
      />
    </div>
  );
};

export default App;
