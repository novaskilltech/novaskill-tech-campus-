
import React, { useState, useEffect } from 'react';
import { Course } from '../types';

interface CourseCreatorProps {
  onSave: (course: Course) => void;
  onCancel: () => void;
  initialCourse?: Course | null;
}

export const CourseCreator: React.FC<CourseCreatorProps> = ({ onSave, onCancel, initialCourse }) => {
  const [isReading, setIsReading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    expertName: '',
    icon: '🚀',
    systemPrompt: '',
    knowledgeBase: '',
    price: 0
  });

  useEffect(() => {
    if (initialCourse) {
      setFormData({
        title: initialCourse.title,
        description: initialCourse.description,
        expertName: initialCourse.expertName,
        icon: initialCourse.icon,
        systemPrompt: initialCourse.systemPrompt,
        knowledgeBase: initialCourse.knowledgeBase || '',
        price: initialCourse.price || 0
      });
    }
  }, [initialCourse]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsReading(true);
    try {
      const reader = new FileReader();
      reader.onerror = () => {
        console.error("FileReader Error:", reader.error);
        setIsReading(false);
        alert("Erreur lors de la lecture du PDF.");
      };
      reader.onload = async (event) => {
        try {
          const pdfjsLib = (window as any).pdfjsLib;
          if (!pdfjsLib) {
            throw new Error("pdf.js non chargé");
          }
          const typedarray = new Uint8Array(event.target?.result as ArrayBuffer);
          const pdf = await pdfjsLib.getDocument(typedarray).promise;
          let fullText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map((item: any) => item.str).join(' ');
            fullText += pageText + '\n';
          }
          setFormData(prev => ({ ...prev, knowledgeBase: prev.knowledgeBase + '\n' + fullText }));
        } catch (error) {
          console.error("PDF Read Error:", error);
          alert("Erreur lors de la lecture du PDF.");
        } finally {
          setIsReading(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error("PDF Read Error:", error);
      setIsReading(false);
      alert("Erreur lors de la lecture du PDF.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const courseData: Course = {
      ...formData,
      id: initialCourse ? initialCourse.id : `custom-${Date.now()}`,
      category: initialCourse ? initialCourse.category : 'Custom',
      difficulty: initialCourse ? initialCourse.difficulty : 'Intermédiaire',
      duration: initialCourse ? initialCourse.duration : 'Sur mesure',
    };
    onSave(courseData);
  };

  return (
    <div className="pt-32 px-6 pb-20 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <h1 className="text-3xl font-bold">
          {initialCourse ? 'Modifier la' : 'Studio de Création'} <span className="nova-gradient-text">Formation</span>
        </h1>
        <button onClick={onCancel} className="text-slate-400 hover:text-white">Annuler</button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 glass-card p-8 rounded-3xl border-white/10 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Titre du module</label>
              <input required className="w-full bg-slate-800/30 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none text-white" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Nom de l'Expert IA</label>
              <input required className="w-full bg-slate-800/30 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none text-white" value={formData.expertName} onChange={e => setFormData({...formData, expertName: e.target.value})} />
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Prix (€)</label>
              <input type="number" step="0.01" min="0" className="w-full bg-slate-800/30 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none text-white" value={formData.price} onChange={e => { const val = parseFloat(e.target.value); setFormData({...formData, price: Number.isNaN(val) ? 0 : Math.max(0, val)}); }} />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Ajouter du contenu PDF</label>
              <div className="relative">
                <input type="file" accept=".pdf" onChange={handleFileUpload} className="hidden" id="pdf-upload" />
                <label htmlFor="pdf-upload" className="flex items-center justify-center gap-2 w-full bg-blue-500/10 border border-dashed border-blue-500/40 rounded-xl py-3 text-sm font-bold text-blue-400 cursor-pointer hover:bg-blue-500/20 transition-all">
                  {isReading ? 'Lecture...' : '📁 Charger un document'}
                </label>
              </div>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Description courte</label>
          <input required className="w-full bg-slate-800/30 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none text-white" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Base de connaissances (PDF extrait ou Manuel)</label>
          <textarea rows={6} className="w-full bg-slate-800/30 border border-slate-700 rounded-xl px-4 py-3 text-xs focus:border-blue-500 outline-none font-mono text-slate-300" placeholder="Le contenu de vos PDF apparaîtra ici..." value={formData.knowledgeBase} onChange={e => setFormData({...formData, knowledgeBase: e.target.value})} />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Instructions de l'IA (Prompt Système)</label>
          <textarea required rows={3} className="w-full bg-slate-800/30 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:border-blue-500 outline-none text-white" placeholder="Comment l'IA doit-elle se comporter ?" value={formData.systemPrompt} onChange={e => setFormData({...formData, systemPrompt: e.target.value})} />
        </div>

        <div className="flex gap-4">
          <button type="submit" disabled={isReading} className="flex-grow py-4 rounded-xl nova-gradient-bg text-white font-bold shadow-xl shadow-blue-500/20 disabled:opacity-50 hover:scale-[1.02] transition-transform">
            {initialCourse ? 'Enregistrer les modifications' : 'Publier la formation'}
          </button>
        </div>
      </form>
    </div>
  );
};
