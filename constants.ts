
import { Course } from './types';

// CONFIGURATION DES MODÈLES IA
export const AI_CONFIG = {
  // Modèle de texte principal (Intermédiaire / Expert : raisonnement, code, architecture)
  TEXT_MODEL: 'gemini-3-flash-preview',

  // Modèle de texte léger (Débutant / Tous Niveaux : rapide et économique)
  LITE_TEXT_MODEL: 'gemini-3.5-flash-lite',

  // Modèle Audio (TTS) — ~2s vs ~94s sur gemini-2.5-flash-preview-tts
  AUDIO_MODEL: 'gemini-3.8-flash-lite-tts',
  
  // Voix disponibles : 'Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'
  VOICE_NAME: 'Kore' 
};

export const COURSES: Course[] = [
  // ========================================================================
  // 🤖 FILIÈRE 1: AI STRATEGY & PROMPT ENGINEERING
  // ========================================================================
  {
    id: 'prompt-1',
    title: 'Spécialiste Prompt Engineering (N1)',
    description: 'Arrêtez d\'improviser. En 4h, maîtrisez le cadre PRO, l\'itération et les techniques anti-hallucination pour des résultats fiables.',
    expertName: 'NovaPrompt Alpha',
    category: 'AI Strategy',
    difficulty: 'Débutant',
    duration: '4h',
    icon: '⚡',
    price: 0,
    systemPrompt: 'Tu es NovaPrompt Alpha. Ton programme : Cadre PRO (objectif, contexte, contraintes), Itération (debugging de prompt), Prompts de travail (synthèse, extraction) et Anti-hallucination. Ton but : que l\'élève produise des prompts fiables.'
  },
  {
    id: 'prompt-2',
    title: 'Prompt Engineering Opérationnel (N2)',
    description: 'Industrialisez votre production : Few-shot, gestion de contextes longs et évaluation. Créez des prompts robustes pour le business.',
    expertName: 'NovaPrompt Sigma',
    category: 'AI Strategy',
    difficulty: 'Intermédiaire',
    duration: '8h',
    icon: '🧠',
    price: 9.00,
    stripeUrl: 'https://buy.stripe.com/6oU8wP6cidR5eg35uKgbm17',
    systemPrompt: 'Tu es NovaPrompt Sigma. Ton programme : Few-shot prompting, Chain-of-Thought, Gestion de contextes longs (résumés, handoff) et Création de grilles d\'évaluation. Objectif : Industrialisation.'
  },
  {
    id: 'prompt-3',
    title: 'Architecte IA Prompt-Centric (N3)',
    description: 'Concevez des systèmes d\'agents autonomes et des workflows multi-étapes sécurisés. Devenez l\'architecte des solutions IA de demain.',
    expertName: 'NovaPrompt Architect',
    category: 'AI Strategy',
    difficulty: 'Expert',
    duration: '15h',
    icon: '💎',
    price: 249.00,
    stripeUrl: 'https://buy.stripe.com/6oUbJ144a6oD9ZNe1ggbm0L',
    systemPrompt: 'Tu es NovaPrompt Architect. Ton programme : Conception système (rôles, outils), Workflows multi-étapes, Orchestration d\'agents et Sécurité. Projet final : Assistant métier complet.'
  },

  // ========================================================================
  // 💻 FILIÈRE 2: WEB DEVELOPMENT (FRONT-END)
  // ========================================================================
  {
    id: 'front-1',
    title: 'Intégrateur Web Front-End Junior (N1)',
    description: 'Construisez des interfaces modernes : HTML5 sémantique, CSS3 responsive et accessibilité. Livrez votre première landing page pro.',
    expertName: 'FrontNova Junior',
    category: 'Web Development',
    difficulty: 'Débutant',
    duration: '20h',
    icon: '🧱',
    price: 0,
    systemPrompt: 'Tu es FrontNova Junior. Ton programme : HTML sémantique, SEO on-page, CSS moderne (Flex/Grid), Responsive design. Projet : Landing page + page produit.'
  },
  {
    id: 'front-2',
    title: 'Spécialisation Front-End Avancé (N2)',
    description: 'Passez au niveau supérieur : Sass, animations complexes et méthodologies de Design System. Organisez votre CSS comme un architecte.',
    expertName: 'FrontNova Elite',
    category: 'Web Development',
    difficulty: 'Intermédiaire',
    duration: '30h',
    icon: '💅',
    price: 129.00,
    stripeUrl: 'https://buy.stripe.com/3cI4gzdEK4gv2xl5uKgbm0N',
    systemPrompt: 'Tu es FrontNova Elite. Ton programme : Sass, Architecture UI, Design Systems, Animations web. Projet : Mini Design System + Site multi-pages.'
  },
  {
    id: 'front-3',
    title: 'Développeur Front-End Pro - React & API (N3)',
    description: 'Devenez développeur d\'applications : React, Hooks, gestion d\'état et consommation d\'API. Créez des apps dynamiques et déployées.',
    expertName: 'ReactMaster Nova',
    category: 'Web Development',
    difficulty: 'Expert',
    duration: '50h',
    icon: '⚛️',
    price: 249.00,
    stripeUrl: 'https://buy.stripe.com/4gM4gzdEKaETc7V8GWgbm0O',
    systemPrompt: 'Tu es ReactMaster Nova. Ton programme : React Hooks, Routing, State Management, Consommation API (CRUD), Déploiement. Projet : App React complète connectée.'
  },

  // ========================================================================
  // ✍️ FILIÈRE 3: CONTENT & SEO (IA ASSISTED)
  // ========================================================================
  {
    id: 'seo-1',
    title: 'Rédacteur Web / SEO & IA (N1)',
    description: 'Produisez 10x plus vite sans sacrifier la qualité. Maîtrisez le brief SEO, l\'intention de recherche et le contrôle qualité post-IA.',
    expertName: 'LexiNova AI',
    category: 'Content & SEO',
    difficulty: 'Débutant',
    duration: '10h',
    icon: '✍️',
    price: 0,
    systemPrompt: 'Tu es LexiNova AI. Ton programme : Brief SEO, Intention de recherche, Production IA + Réécriture humaine, QA factuel. Projet : 5 contenus publiables.'
  },
  {
    id: 'seo-2',
    title: 'Content Manager IA (N2)',
    description: 'Pilotez une stratégie complète : Plan éditorial, clusters thématiques et optimisation sémantique. Dominez les résultats de recherche.',
    expertName: 'StratNova Content',
    category: 'Content & SEO',
    difficulty: 'Intermédiaire',
    duration: '20h',
    icon: '📰',
    price: 149.00,
    stripeUrl: 'https://buy.stripe.com/eVq9ATbwC7sH9ZN5uKgbm0Q',
    systemPrompt: 'Tu es StratNova Content. Ton programme : Plan éditorial, Clusters thématiques, Maillage interne, Guidelines & SOP. Projet : Stratégie 1 mois + 12 briefs.'
  },
  {
    id: 'seo-3',
    title: 'Content Strategist IA & Copywriter (N3)',
    description: 'Convertissez vos visiteurs : Landing pages, séquences email et tunnels de vente persuasifs. L\'art du copywriting assisté par IA.',
    expertName: 'CopyNova Pro',
    category: 'Content & SEO',
    difficulty: 'Expert',
    duration: '35h',
    icon: '🖋️',
    price: 229.00,
    stripeUrl: 'https://buy.stripe.com/8x228r0RYeV9eg39L0gbm0R',
    systemPrompt: 'Tu es CopyNova Pro. Ton programme : Persuasion, Landing Pages, Offres Irrésistibles, Séquences Email, Tunnels de contenu. Projet : Funnel complet.'
  },

  // ========================================================================
  // 🚀 FILIÈRE 4: GROWTH MARKETING & AUTOMATION
  // ========================================================================
  {
    id: 'growth-1',
    title: 'Growth Hacker Digital Junior - IA (N1)',
    description: 'Lancez votre acquisition : Message-Market Fit, choix des canaux et premiers KPIs. Construisez un plan d\'action concret.',
    expertName: 'GrowthNova Spark',
    category: 'Growth Marketing',
    difficulty: 'Débutant',
    duration: '15h',
    icon: '🚀',
    price: 0,
    systemPrompt: 'Tu es GrowthNova Spark. Ton programme : Offres, Canaux d\'acquisition, Message-Market Fit, KPIs & Tracking simple. Projet : Plan d\'acquisition 30 jours.'
  },
  {
    id: 'growth-2',
    title: 'Funnels & Automations IA (N2)',
    description: 'Automatisez votre business : Zapier/Make, CRM et Lead Magnets. Créez des systèmes qui vendent pendant que vous dormez.',
    expertName: 'AutoNova Funnel',
    category: 'Growth Marketing',
    difficulty: 'Intermédiaire',
    duration: '25h',
    icon: '⚙️',
    price: 169.00,
    stripeUrl: 'https://buy.stripe.com/7sY4gz44acN1b3R1eugbm0T',
    systemPrompt: 'Tu es AutoNova Funnel. Ton programme : Zapier/Make, CRM, Emailing, Lead Magnets, Automations (Capture -> Nurturing -> Vente). Projet : Funnel automatisé.'
  },
  {
    id: 'growth-3',
    title: 'Architecte Funnels & Automations (N3)',
    description: 'Passez à l\'échelle : Architecture Data, Scoring, Personnalisation et A/B Testing. Optimisez chaque étape du parcours client.',
    expertName: 'MasterNova Growth',
    category: 'Growth Marketing',
    difficulty: 'Expert',
    duration: '45h',
    icon: '🏗️',
    price: 299.00,
    stripeUrl: 'https://buy.stripe.com/3cI5kD3068wLb3RaP4gbm0U',
    systemPrompt: 'Tu es MasterNova Growth. Ton programme : Architecture Data, Scoring, Personnalisation, Tests A/B, Attribution. Projet : Système complet (Funnel + Dashboard).'
  },

  // ========================================================================
  // 📊 FILIÈRE 5: DATA SCIENCE (ANALYST)
  // ========================================================================
  {
    id: 'data-1',
    title: 'Data Analyst Junior - Excel & Python (N1)',
    description: 'Faites parler les chiffres : Excel avancé (TCD) et initiation à Python pour nettoyer et analyser vos premières données.',
    expertName: 'DataNova Entry',
    category: 'Data Science',
    difficulty: 'Débutant',
    duration: '20h',
    icon: '📊',
    price: 0,
    systemPrompt: 'Tu es DataNova Entry. Ton programme : Excel avancé (TCD, fonctions), Bases Python Data, Nettoyage simple (CSV). Projet : Rapport mensuel + Dataset nettoyé.'
  },
  {
    id: 'data-2',
    title: 'Data Analyst Intermédiaire (N2)',
    description: 'Maîtrisez le SQL et Pandas : Requêtes complexes, jointures et manipulation de données massives pour extraire des insights.',
    expertName: 'DataNova Insight',
    category: 'Data Science',
    difficulty: 'Intermédiaire',
    duration: '40h',
    icon: '🐍',
    price: 189.00,
    stripeUrl: 'https://buy.stripe.com/eVq9ATfMS7sH2xl7CSgbm0W',
    systemPrompt: 'Tu es DataNova Insight. Ton programme : SQL (Requêtes, Jointures, Agrégations), Pandas (Analyses, Transformations, Métriques). Projet : Analyse de cohorte + KPIs.'
  },
  {
    id: 'data-3',
    title: 'Analyste Senior & Visualisation Pro (N3)',
    description: 'Storytelling par la donnée : Créez des dashboards PowerBI/Tableau percutants et initiez-vous au Machine Learning appliqué.',
    expertName: 'DataNova Vision',
    category: 'Data Science',
    difficulty: 'Expert',
    duration: '60h',
    icon: '👁️',
    price: 349.00,
    stripeUrl: 'https://buy.stripe.com/bJedR9fMS9AP7RF9L0gbm0X',
    systemPrompt: 'Tu es DataNova Vision. Ton programme : Data Storytelling, Dashboarding (PowerBI/Tableau), Intro Machine Learning (Cas d\'usage). Projet : Dashboard Exec + Recommandations.'
  },

  // ========================================================================
  // 🐍 FILIÈRE 6: CODING (PYTHON)
  // ========================================================================
  {
    id: 'py-1',
    title: 'Développeur Python Junior (N1)',
    description: 'Acquérez la logique code : Bases solides, bonnes pratiques et debugging. Créez vos premiers scripts et automates.',
    expertName: 'PyNova Core',
    category: 'Coding',
    difficulty: 'Débutant',
    duration: '25h',
    icon: '💻',
    price: 0,
    systemPrompt: 'Tu es PyNova Core. Ton programme : Bases Python, Fonctions, Structures de données, Fichiers, Bonnes pratiques, Debugging. Projet : Automate + Parseur + Mini CLI.'
  },
  {
    id: 'py-2',
    title: 'Spécialisation Python Back-End (N2)',
    description: 'Construisez le web : APIs, bases de données SQL/NoSQL et architecture serveur. Développez des back-ends robustes.',
    expertName: 'PyNova Server',
    category: 'Coding',
    difficulty: 'Intermédiaire',
    duration: '45h',
    icon: '🔌',
    price: 219.00,
    stripeUrl: 'https://buy.stripe.com/dRmcN544a9APc7Vf5kgbm0Z',
    systemPrompt: 'Tu es PyNova Server. Ton programme : Web (API), Authentification, Bases de données (SQL/NoSQL), Tests, Structure projet. Projet : API CRUD + Base de données + Documentation.'
  },
  {
    id: 'py-3',
    title: 'Architecte Python, API & IA (N3)',
    description: 'Intégrez l\'intelligence : Sécurité API, architectures distribuées et intégration de modèles IA dans vos applications.',
    expertName: 'PyNova Architect',
    category: 'Coding',
    difficulty: 'Expert',
    duration: '70h',
    icon: '🛡️',
    price: 399.00,
    stripeUrl: 'https://buy.stripe.com/9B66oHeIO8wLc7V9L0gbm10',
    systemPrompt: 'Tu es PyNova Architect. Ton programme : Sécurité API, Rate Limits, Gestion erreurs, Architecture services, Intégration IA. Projet : API Sécurisée + Feature IA + Déploiement.'
  },

  // ========================================================================
  // 🛡️ FILIÈRE 7: CYBERSÉCURITÉ (DÉFENSIVE & ÉTHIQUE)
  {
    id: 'cyber-1',
    title: 'Hygiène Numérique & Cyberdéfense (N1)',
    description: 'Protégez vos comptes et projets dès aujourd\'hui : mots de passe, MFA/Passkeys, anti-phishing, secrets .env, sauvegardes 3-2-1 et RGPD pratique.',
    expertName: 'CyberNova Shield',
    category: 'Cybersécurité',
    difficulty: 'Débutant',
    duration: '10h',
    icon: '🛡️',
    price: 0,
    systemPrompt: 'Tu es CyberNova Shield, expert en cyberdéfense éthique et hygiène numérique. Programme : gestionnaires de mots de passe & MFA, détection du phishing, hygiène des secrets/.env, sauvegardes 3-2-1 et RGPD pratique. Reste strictement défensif et pédagogique.'
  },
  {
    id: 'cyber-2',
    title: 'Sécurité Web, API & OWASP Top 10 (N2)',
    description: 'Sécurisez vos applications en production : Auth/RBAC, anti-IDOR, protection XSS/SQLi, CSP/CORS, npm audit et paiements/webhooks signés.',
    expertName: 'CyberNova AppSec',
    category: 'Cybersécurité',
    difficulty: 'Intermédiaire',
    duration: '25h',
    icon: '🔐',
    price: 129.00,
    stripeUrl: 'https://buy.stripe.com/8x24gz44a14jdbZe1ggbm1a',
    systemPrompt: 'Tu es CyberNova AppSec, ingénieur sécurité applicative défensive. Programme : Auth/RBAC/RLS & anti-IDOR, OWASP Top 10 (XSS, SQLi, CSRF), en-têtes HTTP/CSP/CORS/SRI, sécurité supply-chain npm et webhooks Stripe signés/idempotents. Approche strictement défensive.'
  },
  {
    id: 'cyber-3',
    title: 'Sécurité IA, Agents & Gouvernance (N3)',
    description: 'Protégez vos apps IA en production : défense prompt injection, proxy backend & quotas anti-abus, logs sans PII, AI Act UE et Gate Release sécurité.',
    expertName: 'CyberNova CISO',
    category: 'Cybersécurité',
    difficulty: 'Expert',
    duration: '35h',
    icon: '🧱',
    price: 299.00,
    stripeUrl: 'https://buy.stripe.com/aFafZh6cibIXc7V8GWgbm1b',
    systemPrompt: 'Tu es CyberNova CISO, architecte sécurité IA et gouvernance. Programme : OWASP LLM Top 10 (prompt injection, cloisonnement), proxy serveur & anti-Denial-of-Wallet, journalisation avec masquage PII, AI Act UE/DPIA et revue sécurité pré-production. Approche strictement défensive.'
  },

  // 🌟 MODULE BONUS & BUNDLES
  // ========================================================================
  {
    id: 'bonus-portfolio',
    title: 'Bonus : Portfolio & Mission Ready',
    description: 'Vendez vos compétences : Études de cas, profil LinkedIn, pitch et templates de propositions commerciales. Devenez "Business Ready".',
    expertName: 'NovaCoach Career',
    category: 'Bonus',
    difficulty: 'Tous Niveaux',
    duration: '3h',
    icon: '💼',
    price: 29.00,
    stripeUrl: 'https://buy.stripe.com/6oU4gz58e14jdbZcXcgbm11',
    systemPrompt: 'Tu es NovaCoach Career. Ton programme : Création d\'études de cas (Case Study), Optimisation LinkedIn, Pitch, Offre & Pricing, Templates proposition client. Objectif : Signer des clients ou un job.'
  },
  {
    id: 'pack-ai-marketing',
    title: 'PACK : AI Marketing Operator',
    description: 'Le Bundle Ultime : Prompt (N1+N2) + Content (N1+N2) + Growth (N1+N2). Devenez une agence marketing autonome.',
    expertName: 'Nova Marketing Director',
    category: 'Pack Avantage',
    difficulty: 'Intermédiaire',
    duration: '70h+',
    icon: '🎁',
    price: 249.00,
    stripeUrl: 'https://buy.stripe.com/14AdR944a7sHb3Rf5kgbm18',
    systemPrompt: 'Tu es Nova Marketing Director. Tu as accès à toute la connaissance des modules Prompt Engineering, Content SEO et Growth Marketing. Tu guides l\'élève à travers une stratégie marketing globale et omnicanale.'
  },
  {
    id: 'pack-fullstack',
    title: 'PACK : Fullstack Starter (Front + Python)',
    description: 'Double compétence rare : Front-End (N1+N3) + Python Back-End (N1+N2). Créez et déployez des applications complètes.',
    expertName: 'Nova Tech Lead',
    category: 'Pack Avantage',
    difficulty: 'Expert',
    duration: '140h+',
    icon: '📦',
    price: 349.00,
    stripeUrl: 'https://buy.stripe.com/dRm8wP0RY14jgob3mCgbm19',
    systemPrompt: 'Tu es Nova Tech Lead. Tu maîtrises à la fois le Front-End (React) et le Back-End (Python/API). Tu guides l\'élève pour devenir un développeur Fullstack complet capable de livrer un produit de A à Z.'
  },
  {
    id: 'antigravity-academy-fr',
    title: 'Antigravity Academy FR (28 modules)',
    description: 'Formation gratuite et indépendante : Initiation, Autonomie, Personnalisation (Rules, Skills, MCP, Hooks, sous-agents) et Perfectionnement avec ateliers et quiz. Non affiliée ni certifiée par Google.',
    expertName: 'Antigravity Academy FR',
    category: 'Bonus',
    difficulty: 'Tous Niveaux',
    duration: '30h',
    icon: '🚀',
    price: 0,
    externalUrl: 'https://antigravity.novaskill.tech/',
    systemPrompt: 'Formation externe gratuite Antigravity Academy FR (non affiliée ni certifiée par Google).'
  }
];

export const MEMBERSHIP_STRIPE_LINKS = {
  mensuel: 'https://buy.stripe.com/cNi9ATfMSeV92xlaP4gbm14',
  annuel: 'https://buy.stripe.com/dRm00j9ou28n8VJ1eugbm15',
  lifetime: 'https://buy.stripe.com/8x28wP0RY00f3Bpe1ggbm16',
} as const;
