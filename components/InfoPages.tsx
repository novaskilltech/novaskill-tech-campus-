import React, { useState } from 'react';
import { Theme, View } from '../types';

interface InfoPageProps {
  view: View;
  theme: Theme;
  setView: (view: View) => void;
  onClearLocalData: () => void;
}

const LOCAL_KEYS = ['novaskill_custom_courses', 'novaskill_purchases', 'novaskill_unlimited', 'novaskill_mode', 'novaskill_progress'];

export const InfoPages: React.FC<InfoPageProps> = ({ view, theme, setView, onClearLocalData }) => {
  const [rgpdMessage, setRgpdMessage] = useState<string | null>(null);
  const isLight = theme === 'light';
  const muted = isLight ? 'text-slate-600' : 'text-slate-300';
  const subtle = isLight ? 'text-slate-500' : 'text-slate-400';
  const box = isLight
    ? 'bg-slate-50 border-slate-200 text-slate-700'
    : 'bg-slate-900/50 border-white/10 text-slate-300';

  const handleExportLocalData = () => {
    const payload: Record<string, unknown> = {
      exportedAt: new Date().toISOString(),
      source: 'academy.novaskill.tech (localStorage)',
    };
    for (const key of LOCAL_KEYS) {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        try {
          payload[key] = JSON.parse(raw);
        } catch {
          payload[key] = raw;
        }
      }
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'novaskill-mes-donnees-locales.json';
    a.click();
    URL.revokeObjectURL(url);
    setRgpdMessage('Export JSON de vos données locales téléchargé.');
  };

  const handleDeleteLocalData = () => {
    if (!window.confirm('Effacer toutes vos données enregistrées localement sur ce navigateur (préférences, achats locaux, cours personnalisés) ?')) {
      return;
    }
    onClearLocalData();
    setRgpdMessage('Vos données locales ont été supprimées de ce navigateur.');
  };

  const BackButton = (
    <button
      type="button"
      onClick={() => setView(View.Home)}
      className={`mb-8 text-sm font-bold inline-flex items-center gap-2 transition-colors ${muted} hover:opacity-100`}
    >
      ← Retour à l'accueil
    </button>
  );

  const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className={`space-y-2 text-sm leading-relaxed ${muted}`}>{children}</div>
    </section>
  );

  const DraftNotice = (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-400">
      <strong>Note :</strong> les champs marqués <code>[À COMPLÉTER]</code> doivent être renseignés avec vos coordonnées légales officielles avant l'ouverture commerciale à grande échelle. Une validation par un juriste local est recommandée.
    </div>
  );

  return (
    <div className="pt-32 px-6 pb-20 max-w-4xl mx-auto">
      {BackButton}

      <div className="glass-card rounded-3xl p-7 sm:p-10 space-y-8">
        {view === View.About && (
          <>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500">À propos</span>
              <h1 className="text-3xl sm:text-4xl font-black mt-2 mb-3">
                Qui sommes-<span className="nova-gradient-text">nous</span> ?
              </h1>
              <p className={`text-base leading-relaxed ${muted}`}>
                <strong>NovaSkill Tech Campus</strong> est une académie en ligne opérée par <strong>OMRAYANAIR</strong> (dépendant de <strong>Horizon Solutions</strong>), dédiée aux compétences numériques pratiques : intelligence artificielle appliquée, développement web, rédaction SEO, growth marketing, data science et Python.
              </p>
            </div>

            <Section title="Notre mission">
              <p>Rendre l'apprentissage technique concret, rapide et accessible grâce à des parcours progressifs (N1 à N3) accompagnés de mentors IA interactifs orientés pratique (méthode ECIA : théorie courte, exercice guidé, feedback immédiat et mode vocal).</p>
            </Section>

            <Section title="Découvrir gratuitement">
              <p>Nous proposons deux portes d'entrée gratuites pour tester notre pédagogie sans carte bancaire :</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Antigravity Academy FR</strong> (28 modules, ~30 h) disponible librement sur <a href="https://antigravity.novaskill.tech/" target="_blank" rel="noopener noreferrer" className="underline text-blue-500">antigravity.novaskill.tech</a>.</li>
                <li><strong>Spécialiste Prompt Engineering (N1)</strong> (4 h) accessible directement depuis notre catalogue.</li>
              </ul>
            </Section>

            <Section title="Indépendance & transparence">
              <p>NovaSkill Tech Campus et Antigravity Academy FR proposent des formations <strong>indépendantes</strong>, non affiliées ni certifiées par Google. Les parcours délivrent des compétences pratiques et ne constituent pas un diplôme reconnu par l'État.</p>
            </Section>
          </>
        )}

        {view === View.LegalNotice && (
          <>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-orange-500">Légal</span>
              <h1 className="text-3xl sm:text-4xl font-black mt-2">Mentions légales</h1>
              <p className={`text-xs mt-2 ${subtle}`}>Dernière mise à jour : 25 décembre 2026</p>
            </div>
            {DraftNotice}

            <Section title="1. Éditeur du site">
              <div className={`rounded-2xl border p-4 space-y-1 text-sm ${box}`}>
                <p><strong>Propriétaire / Exploitant du site :</strong> OMRAYANAIR (dépendant de Horizon Solutions)</p>
                <p><strong>Entité de rattachement :</strong> Horizon Solutions</p>
                <p><strong>Statut juridique :</strong> [À COMPLÉTER — Micro-entreprise / SAS / LLC...]</p>
                <p><strong>Identifiant légal (SIRET / RCS / ICE) :</strong> [À COMPLÉTER]</p>
                <p><strong>Adresse du siège :</strong> [À COMPLÉTER]</p>
                <p><strong>Directeur de la publication :</strong> [À COMPLÉTER]</p>
                <p><strong>Contact :</strong> <a href="mailto:support@novaskill.tech" className="underline text-blue-500">support@novaskill.tech</a></p>
              </div>
            </Section>

            <Section title="2. Hébergement & prestataires techniques">
              <p><strong>Hébergeur du site :</strong> Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (vercel.com).</p>
              <p><strong>Prestataire de paiement :</strong> Stripe (stripe.com) — aucune donnée de carte bancaire n'est stockée ni traitée directement par NovaSkill Tech Campus.</p>
              <p><strong>Services IA :</strong> Google Gemini API (traitement côté serveur via proxy sécurisé pour le chat et la synthèse vocale).</p>
            </Section>

            <Section title="3. Propriété intellectuelle">
              <p>L'ensemble des textes, visuels, parcours, prompts pédagogiques, interfaces et éléments de marque présents sur <code>academy.novaskill.tech</code> sont protégés par le droit d'auteur. Toute reproduction ou redistribution non autorisée est interdite.</p>
              <p>Les marques tierces citées (Google, Stripe, React, Python, etc.) appartiennent à leurs propriétaires respectifs. Ce site est indépendant et non affilié à Google.</p>
            </Section>
          </>
        )}

        {view === View.CGV && (
          <>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-orange-500">Vente</span>
              <h1 className="text-3xl sm:text-4xl font-black mt-2">Conditions Générales de Vente (CGV)</h1>
              <p className={`text-xs mt-2 ${subtle}`}>Dernière mise à jour : 25 décembre 2026</p>
            </div>
            {DraftNotice}

            <Section title="1. Objet">
              <p>Les présentes CGV régissent la vente de contenus numériques de formation (modules individuels, packs, abonnements Mensuel/Annuel et offre Lifetime PRO) proposés sur <code>academy.novaskill.tech</code>.</p>
            </Section>

            <Section title="2. Prix et paiement">
              <p>Les prix sont affichés en euros (€). Le vendeur se réserve le droit de modifier ses tarifs à tout moment, le prix applicable étant celui affiché au moment de la validation sur Stripe Checkout.</p>
              <p>Le règlement est effectué de manière sécurisée via <strong>Stripe</strong> (carte bancaire et moyens compatibles). Aucune donnée bancaire n'est enregistrée sur nos serveurs.</p>
            </Section>

            <Section title="3. Accès aux contenus numériques">
              <p>L'accès aux formations achetées est délivré immédiatement après confirmation du paiement par Stripe (redirection vers le site). Certaines fonctionnalités reposent sur le stockage local du navigateur (<code>localStorage</code>) tant que la gestion de compte cloud n'est pas activée.</p>
            </Section>

            <Section title="4. Abonnements et résiliation">
              <p>Les formules <strong>Pass Mensuel</strong> (29 €/mois) et <strong>Pass Annuel</strong> (199 €/an) sont reconduites automatiquement jusqu'à résiliation. Vous pouvez annuler votre renouvellement à tout moment avant l'échéance suivante en contactant le support : <a href="mailto:support@novaskill.tech" className="underline text-blue-500">support@novaskill.tech</a>.</p>
              <p>L'accès aux mentors IA inclut une politique d'usage raisonnable (texte illimité, quotas audio mensuels sur les abonnements) pour garantir la qualité de service.</p>
            </Section>

            <Section title="5. Droit de rétractation (clients consommateurs UE)">
              <p>Conformément à la réglementation européenne, vous disposez en principe d'un délai de 14 jours pour exercer votre droit de rétractation, sauf si vous demandez l'exécution immédiate de l'accès au contenu numérique en renonçant expressément à ce droit.</p>
            </Section>

            <Section title="6. Remboursements, litiges & médiation">
              <p>Pour toute demande de remboursement ou réclamation : <a href="mailto:support@novaskill.tech" className="underline text-blue-500">support@novaskill.tech</a>. En cas de litige, une solution amiable sera recherchée prioritairement avant tout recours au médiateur de la consommation compétent (<code>[À COMPLÉTER]</code>).</p>
            </Section>

            <Section title="7. Droit applicable">
              <p>Droit applicable et juridiction compétente : <code>[À COMPLÉTER selon le pays d'établissement de l'éditeur]</code>.</p>
            </Section>
          </>
        )}

        {view === View.CGU && (
          <>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500">Utilisation</span>
              <h1 className="text-3xl sm:text-4xl font-black mt-2">Conditions Générales d'Utilisation (CGU)</h1>
              <p className={`text-xs mt-2 ${subtle}`}>Dernière mise à jour : 25 décembre 2026</p>
            </div>

            <Section title="1. Accès au service">
              <p>L'accès à <code>academy.novaskill.tech</code> implique l'acceptation des présentes CGU. Les ressources gratuites sont accessibles librement ; les modules payants nécessitent un achat valide.</p>
            </Section>

            <Section title="2. Usage des mentors IA">
              <p>Les réponses générées par l'IA ont une vocation pédagogique. Malgré le soin apporté aux instructions métier, des erreurs ou imprécisions peuvent survenir : l'utilisateur reste responsable de la vérification avant toute mise en production professionnelle, juridique ou financière.</p>
              <p>Il est interdit de soumettre des contenus illicites, des données bancaires, des mots de passe ou des données personnelles sensibles de tiers dans le chat IA, ainsi que de tenter de contourner les mesures de sécurité ou les quotas du service.</p>
            </Section>

            <Section title="3. Disponibilité et évolution">
              <p>Nous faisons nos meilleurs efforts pour maintenir la plateforme accessible 24/7, sans garantie d'absence totale d'interruption (maintenance, pannes réseau ou limites des fournisseurs cloud/IA).</p>
            </Section>

            <Section title="4. Absence de promesse de résultat">
              <p>NovaSkill Tech Campus fournit des outils et contenus de formation. Aucun résultat commercial, salarial ou d'embauche n'est garanti.</p>
            </Section>
          </>
        )}

        {view === View.Privacy && (
          <>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">RGPD</span>
              <h1 className="text-3xl sm:text-4xl font-black mt-2">Politique de confidentialité & RGPD</h1>
              <p className={`text-xs mt-2 ${subtle}`}>Dernière mise à jour : 25 décembre 2026</p>
            </div>
            {DraftNotice}

            <Section title="1. Données collectées (principe de minimisation)">
              <p><strong>Sans compte cloud actif :</strong> vos préférences, formations débloquées et personnalisations locales sont stockées uniquement dans le <code>localStorage</code> de votre navigateur.</p>
              <p><strong>Lors d'un paiement :</strong> vos données de facturation sont collectées directement par <strong>Stripe</strong> (responsable ou sous-traitant selon le flux). Nous ne stockons aucune donnée carte.</p>
              <p><strong>Lors de l'usage du mentor IA :</strong> les messages saisis et le texte à synthétiser en audio sont transmis via notre proxy serveur à l'API <strong>Google Gemini</strong> afin de générer la réponse pédagogique. Évitez d'y saisir des données personnelles sensibles.</p>
            </Section>

            <Section title="2. Finalités, base légale et conservation">
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Fourniture des cours et mentors IA</strong> : exécution du contrat / intérêt légitime.</li>
                <li><strong>Paiement & comptabilité</strong> : exécution du contrat et obligation légale (Stripe).</li>
                <li><strong>Cookies & traceurs</strong> : aucun cookie publicitaire ou de pistage inter-sites n'est déposé par la plateforme.</li>
              </ul>
            </Section>

            <Section title="3. Sous-traitants & transferts hors UE">
              <p>Nos prestataires techniques (<strong>Vercel</strong>, <strong>Stripe</strong>, <strong>Google</strong>) peuvent traiter des données hors de l'UE sur la base des clauses contractuelles types (SCC) ou cadres de conformité applicables.</p>
            </Section>

            <Section title="4. Vos droits RGPD (DSAR)">
              <p>Vous disposez des droits d'accès, de rectification, d'effacement, de limitation, de portabilité et d'opposition, ainsi que du droit d'introduire une réclamation auprès de la <strong>CNIL</strong> (cnil.fr) ou de l'autorité de votre pays.</p>
              <p><strong>Responsable du traitement :</strong> OMRAYANAIR (dépendant de Horizon Solutions). Pour toute demande liée à des données traitées par Stripe ou notre support : <a href="mailto:support@novaskill.tech" className="underline text-blue-500">support@novaskill.tech</a>.</p>
            </Section>

            <Section title="5. Gérer vos données locales (immédiat)">
              <div className={`rounded-2xl border p-5 space-y-4 ${box}`}>
                <p className="text-xs">Vous pouvez exporter ou effacer immédiatement toutes les données stockées par NovaSkill dans ce navigateur :</p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExportLocalData}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors"
                  >
                    Exporter mes données locales (JSON)
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteLocalData}
                    className="px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 text-xs font-bold transition-colors"
                  >
                    Effacer mes données locales
                  </button>
                </div>
                {rgpdMessage && (
                  <p className="text-xs font-bold text-emerald-500">✓ {rgpdMessage}</p>
                )}
              </div>
            </Section>
          </>
        )}

        {view === View.Contact && (
          <>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500">Support</span>
              <h1 className="text-3xl sm:text-4xl font-black mt-2">Contact & Support</h1>
              <p className={`text-sm mt-2 ${muted}`}>
                Une question sur un parcours, un paiement Stripe, un abonnement ou vos données personnelles ?
              </p>
            </div>
            {DraftNotice}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className={`rounded-2xl border p-5 space-y-2 ${box}`}>
                <h2 className="font-bold text-base">Support pédagogique & technique</h2>
                <p className="text-xs leading-relaxed">Pour tout accès à une formation, bug ou question sur les parcours.</p>
                <p className="text-sm font-mono font-bold text-blue-500">
                  <a href="mailto:support@novaskill.tech" className="hover:underline">support@novaskill.tech</a>
                </p>
              </div>
              <div className={`rounded-2xl border p-5 space-y-2 ${box}`}>
                <h2 className="font-bold text-base">Facturation, remboursements & RGPD</h2>
                <p className="text-xs leading-relaxed">Précisez votre email utilisé lors du paiement Stripe ou l'objet de votre demande DSAR.</p>
                <p className="text-sm font-mono font-bold text-emerald-500">
                  <a href="mailto:support@novaskill.tech" className="hover:underline">support@novaskill.tech</a>
                </p>
              </div>
            </div>

            <Section title="Délai indicatif de réponse">
              <p>Réponse sous 24 à 48 h ouvrées (indiquez l'intitulé de la formation concernée pour accélérer le traitement).</p>
            </Section>
          </>
        )}
      </div>
    </div>
  );
};
