import React, { useId } from 'react';

interface NovaCourseIconProps {
  category: string;
  size?: number;
  className?: string;
}

interface VariantConfig {
  id: string;
  label: string;
  primaryStart: string;
  primaryEnd: string;
  accentStart: string;
  accentEnd: string;
  eyeColor: string;
  tiltDeg: number;
  badgeType: 'spark' | 'brackets' | 'quill' | 'rocket' | 'bars' | 'terminal' | 'briefcase' | 'crown' | 'shield';
}

const getVariant = (category: string): VariantConfig => {
  if (category.includes('AI Strategy')) {
    return {
      id: 'ai',
      label: 'NOVA-256 Stratège IA',
      primaryStart: '#c084fc',
      primaryEnd: '#6d28d9',
      accentStart: '#67e8f9',
      accentEnd: '#0891b2',
      eyeColor: '#22d3ee',
      tiltDeg: -6,
      badgeType: 'spark',
    };
  }
  if (category.includes('Web Development')) {
    return {
      id: 'web',
      label: 'NOVA-256 Développeur Web',
      primaryStart: '#67e8f9',
      primaryEnd: '#0284c7',
      accentStart: '#93c5fd',
      accentEnd: '#2563eb',
      eyeColor: '#38bdf8',
      tiltDeg: 5,
      badgeType: 'brackets',
    };
  }
  if (category.includes('Content & SEO')) {
    return {
      id: 'seo',
      label: 'NOVA-256 Content & SEO',
      primaryStart: '#6ee7b7',
      primaryEnd: '#059669',
      accentStart: '#fde68a',
      accentEnd: '#f59e0b',
      eyeColor: '#34d399',
      tiltDeg: -4,
      badgeType: 'quill',
    };
  }
  if (category.includes('Growth Marketing')) {
    return {
      id: 'growth',
      label: 'NOVA-256 Growth',
      primaryStart: '#fdba74',
      primaryEnd: '#ea580c',
      accentStart: '#fde047',
      accentEnd: '#f97316',
      eyeColor: '#fb923c',
      tiltDeg: 8,
      badgeType: 'rocket',
    };
  }
  if (category.includes('Data Science')) {
    return {
      id: 'data',
      label: 'NOVA-256 Data Analyst',
      primaryStart: '#f9a8d4',
      primaryEnd: '#db2777',
      accentStart: '#a5b4fc',
      accentEnd: '#6366f1',
      eyeColor: '#f472b6',
      tiltDeg: -3,
      badgeType: 'bars',
    };
  }
  if (category.includes('Cybersécurité')) {
    return {
      id: 'cyber',
      label: 'NOVA-256 Cyberdéfense',
      primaryStart: '#fb7185',
      primaryEnd: '#be123c',
      accentStart: '#38bdf8',
      accentEnd: '#0284c7',
      eyeColor: '#fda4af',
      tiltDeg: 0,
      badgeType: 'shield',
    };
  }
  if (category.includes('Coding')) {
    return {
      id: 'code',
      label: 'NOVA-256 Codeur Python',
      primaryStart: '#fde047',
      primaryEnd: '#ca8a04',
      accentStart: '#60a5fa',
      accentEnd: '#1d4ed8',
      eyeColor: '#facc15',
      tiltDeg: 0,
      badgeType: 'terminal',
    };
  }
  if (category.includes('Pack Avantage')) {
    return {
      id: 'pack',
      label: 'NOVA-256 Pack Master',
      primaryStart: '#a5b4fc',
      primaryEnd: '#4338ca',
      accentStart: '#fde68a',
      accentEnd: '#f97316',
      eyeColor: '#fbbf24',
      tiltDeg: 0,
      badgeType: 'crown',
    };
  }
  return {
    id: 'bonus',
    label: 'NOVA-256 Carrière',
    primaryStart: '#93c5fd',
    primaryEnd: '#3b82f6',
    accentStart: '#fdba74',
    accentEnd: '#f97316',
    eyeColor: '#60a5fa',
    tiltDeg: 3,
    badgeType: 'briefcase',
  };
};

/**
 * Icône de formation sur mesure déclinée depuis NOVA-256.
 * Chaque filière possède son propre angle, sa palette d'armure et son micro-attribut.
 */
export const NovaCourseIcon: React.FC<NovaCourseIconProps> = ({
  category,
  size = 44,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const v = getVariant(category);
  const armorId = `ncArmor-${v.id}-${uid}`;
  const accentId = `ncAccent-${v.id}-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={v.label}
      className={`overflow-visible shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={armorId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={v.primaryStart} />
          <stop offset="100%" stopColor={v.primaryEnd} />
        </linearGradient>
        <linearGradient id={accentId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={v.accentStart} />
          <stop offset="100%" stopColor={v.accentEnd} />
        </linearGradient>
      </defs>

      <g transform={`rotate(${v.tiltDeg} 32 34)`}>
        {/* Attribut haut / antenne déclinée selon la filière */}
        {v.badgeType === 'crown' ? (
          <path
            d="M21 15 L25 6 L32 12 L39 6 L43 15 Z"
            fill={`url(#${accentId})`}
            stroke="#0f172a"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        ) : v.badgeType === 'rocket' ? (
          <path
            d="M32 3 L37 13 H27 Z"
            fill={`url(#${accentId})`}
          />
        ) : v.badgeType === 'shield' ? (
          <path
            d="M32 24 L40 27 V32 C40 36.2 36.5 39.2 32 40.5 C27.5 39.2 24 36.2 24 32 V27 L32 24 Z"
            stroke={v.eyeColor}
            strokeWidth="2.4"
            strokeLinejoin="round"
            fill={v.eyeColor}
            fillOpacity="0.22"
          />
        ) : (
          <g>
            <rect x="30" y="7" width="4" height="8" rx="2" fill="#334155" />
            <circle cx="32" cy="6.5" r="3.8" fill={`url(#${accentId})`} />
          </g>
        )}

        {/* Capteurs latéraux */}
        <rect x="8" y="27" width="6" height="14" rx="3" fill={`url(#${accentId})`} />
        <rect x="50" y="27" width="6" height="14" rx="3" fill={`url(#${accentId})`} />

        {/* Tête carrée chibi NOVA-256 */}
        <rect
          x="12"
          y="14"
          width="40"
          height="36"
          rx="10"
          fill={`url(#${armorId})`}
          stroke="#ffffff"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />

        {/* Crête frontale */}
        <rect x="24" y="13" width="16" height="4.5" rx="2.2" fill={`url(#${accentId})`} />

        {/* Visière sombre */}
        <rect x="17" y="21" width="30" height="22" rx="7" fill="#090d16" />
        {/* Reflet spéculaire */}
        <path
          d="M21 24 H31 L24 40 H19 C18.5 40 18.5 39 18.5 38 V26 C18.5 24.8 19.6 24 21 24 Z"
          fill="#ffffff"
          fillOpacity="0.1"
        />

        {/* Regard / Glyphe métier intégré à la visière */}
        {v.badgeType === 'brackets' ? (
          <g stroke={v.eyeColor} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M26 27 L21 32 L26 37" />
            <path d="M38 27 L43 32 L38 37" />
          </g>
        ) : v.badgeType === 'terminal' ? (
          <g stroke={v.eyeColor} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 27 L28 32 L22 37" />
            <path d="M32 37 H41" />
          </g>
        ) : v.badgeType === 'bars' ? (
          <g fill={v.eyeColor}>
            <rect x="22" y="32" width="4" height="7" rx="1.5" />
            <rect x="28" y="27" width="4" height="12" rx="1.5" />
            <rect x="34" y="24" width="4" height="15" rx="1.5" />
            <rect x="40" y="29" width="3" height="10" rx="1.5" />
          </g>
        ) : v.badgeType === 'shield' ? (
          <path
            d="M32 24 L40 27 V32 C40 36.2 36.5 39.2 32 40.5 C27.5 39.2 24 36.2 24 32 V27 L32 24 Z"
            stroke={v.eyeColor}
            strokeWidth="2.4"
            strokeLinejoin="round"
            fill={v.eyeColor}
            fillOpacity="0.22"
          />
        ) : (
          <g fill={v.eyeColor}>
            <rect x="22" y="27" width="7" height="9" rx="3.5" />
            <rect x="35" y="27" width="7" height="9" rx="3.5" />
            <circle cx="24.3" cy="29.5" r="1.4" fill="#ffffff" />
            <circle cx="37.3" cy="29.5" r="1.4" fill="#ffffff" />
          </g>
        )}

        {/* Mini torse / épaulettes compactes */}
        <rect x="22" y="48" width="20" height="8" rx="4" fill={`url(#${armorId})`} />
        <rect x="28" y="49.5" width="8" height="4.5" rx="2" fill={`url(#${accentId})`} />
      </g>

      {/* Micro-badge flottant signature par filière */}
      {v.badgeType === 'spark' && (
        <path
          d="M52 44 L54 48.5 L58.5 50.5 L54 52.5 L52 57 L50 52.5 L45.5 50.5 L50 48.5 Z"
          fill="#22d3ee"
        />
      )}
      {v.badgeType === 'quill' && (
        <path
          d="M56 42 C50 43 47 48 46 55 C51 54 55 50 56 42 Z"
          fill={`url(#${accentId})`}
        />
      )}
      {v.badgeType === 'rocket' && (
        <path
          d="M50 44 L57 44 L57 51 M57 44 L47 54"
          stroke="#fb923c"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {v.badgeType === 'briefcase' && (
        <g>
          <rect x="46" y="47" width="12" height="9" rx="2.5" fill={`url(#${accentId})`} />
          <path d="M49.5 47 V45 C49.5 44.2 50.2 43.5 51 43.5 H53 C53.8 43.5 54.5 44.2 54.5 45 V47" stroke="#f97316" strokeWidth="1.6" />
        </g>
      )}
    </svg>
  );
};
