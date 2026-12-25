import React from 'react';
import { Theme, View } from '../types';

interface FooterProps {
  theme: Theme;
  setView: (view: View) => void;
}

export const Footer: React.FC<FooterProps> = ({ theme, setView }) => {
  const isLight = theme === 'light';
  const isNativeApp = typeof window !== 'undefined' && Boolean((window as any).Capacitor?.isNativePlatform?.());
  const linkClass = `text-xs sm:text-sm transition-colors hover:underline underline-offset-4 ${
    isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 hover:text-white'
  }`;

  return (
    <footer className={`border-t mt-12 ${isLight ? 'border-slate-200 bg-white/70' : 'border-white/10 bg-slate-950/40'}`}>
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="text-lg font-black tracking-tight mb-2">
              NovaSkill <span className="nova-gradient-text">Tech Campus</span>
            </div>
            <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Plateforme de formations pratiques en IA, développement web, data, SEO et growth marketing avec mentors IA interactifs.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-3 text-blue-500">Plateforme</h3>
            <ul className="space-y-2">
              <li><button type="button" onClick={() => setView(View.Catalog)} className={linkClass}>Catalogue des formations</button></li>
              <li><button type="button" onClick={() => setView(View.SubscriptionPage)} className={linkClass}>Abonnements & Pass</button></li>
              <li><button type="button" onClick={() => setView(View.About)} className={linkClass}>Qui sommes-nous ?</button></li>
              <li><button type="button" onClick={() => setView(View.Contact)} className={linkClass}>Contact & Support</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-3 text-orange-500">Informations légales</h3>
            <ul className="space-y-2">
              <li><button type="button" onClick={() => setView(View.LegalNotice)} className={linkClass}>Mentions légales</button></li>
              <li><button type="button" onClick={() => setView(View.CGV)} className={linkClass}>CGV (Vente)</button></li>
              <li><button type="button" onClick={() => setView(View.CGU)} className={linkClass}>CGU (Utilisation)</button></li>
              <li><button type="button" onClick={() => setView(View.Privacy)} className={linkClass}>Confidentialité & RGPD</button></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest mb-3 text-emerald-500">Accès gratuit</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://antigravity.novaskill.tech/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Antigravity Academy FR ↗
                </a>
              </li>
              <li><button type="button" onClick={() => setView(View.Catalog)} className={linkClass}>Prompt Engineering N1 (0 €)</button></li>
              {!isNativeApp && (
                <li className="pt-2">
                  <a
                    href="/downloads/NovaSkill-Academy.apk"
                    download="NovaSkill-Academy.apk"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-500 text-xs font-bold transition-colors"
                  >
                    📱 Télécharger l'app Android (.apk)
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className={`pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] ${
          isLight ? 'border-slate-200 text-slate-500' : 'border-white/10 text-slate-500'
        }`}>
          <span>© 2026 NovaSkill Tech Campus — OMRAYANAIR (Horizon Solutions). Tous droits réservés.</span>
          <span>Paiements sécurisés par Stripe · Formation indépendante, non affiliée ni certifiée par Google.</span>
        </div>
      </div>
    </footer>
  );
};
