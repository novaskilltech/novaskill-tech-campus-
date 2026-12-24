import React, { useId } from 'react';
import { Theme } from '../types';

export type NovaState = 'idle' | 'thinking' | 'speaking' | 'success';

interface NovaMascot256Props {
  state?: NovaState;
  size?: number;
  headOnly?: boolean;
  theme?: Theme;
  className?: string;
}

/**
 * NOVA-256 — Mascotte officielle de NovaSkill Tech Campus.
 * Mecha chibi rendu 256-bit HD : grosse tête carrée biseautée (~55 %) +
 * petit corps compact façon Mario, palette Electric Blue -> Solar Orange.
 */
export const NovaMascot256: React.FC<NovaMascot256Props> = ({
  state = 'idle',
  size = 160,
  headOnly = false,
  theme = 'dark',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const blueArmor = `novaBlue-${uid}`;
  const orangeAccent = `novaOrange-${uid}`;
  const visorGrad = `novaVisor-${uid}`;
  const darkJoint = `novaJoint-${uid}`;
  const rimGlow = `novaRim-${uid}`;

  const animClass =
    state === 'success'
      ? 'nova-success'
      : state === 'thinking'
      ? 'nova-thinking'
      : 'nova-float';

  const eyeColor =
    state === 'thinking'
      ? '#fbbf24'
      : state === 'success'
      ? '#fdba74'
      : '#60a5fa';

  const eyeGlow =
    state === 'thinking'
      ? 'rgba(251, 191, 36, 0.8)'
      : state === 'success'
      ? 'rgba(249, 115, 22, 0.85)'
      : 'rgba(96, 165, 250, 0.85)';

  const groundShadowColor =
    theme === 'light' ? 'rgba(15, 23, 42, 0.2)' : 'rgba(59, 130, 246, 0.35)';

  return (
    <svg
      width={size}
      height={size}
      viewBox={headOnly ? '14 8 92 84' : '0 0 120 132'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Mascotte NOVA-256 en état ${state}`}
      className={`select-none overflow-visible ${animClass} ${className}`}
    >
      <defs>
        <linearGradient id={blueArmor} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="28%" stopColor="#3b82f6" />
          <stop offset="80%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>

        <linearGradient id={orangeAccent} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="35%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>

        <linearGradient id={visorGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="50%" stopColor="#0a0f1a" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        <linearGradient id={darkJoint} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        <radialGradient id={rimGlow} cx="50%" cy="50%" r="50%">
          <stop
            offset="0%"
            stopColor={state === 'success' ? '#f97316' : '#3b82f6'}
            stopOpacity="0.45"
          />
          <stop offset="100%" stopColor="#0a0f1a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo d'ambiance adaptatif */}
      <circle
        cx="60"
        cy={headOnly ? '50' : '56'}
        r={headOnly ? '42' : '52'}
        fill={`url(#${rimGlow})`}
        className="nova-ring-pulse"
      />

      {/* Ondes vocales (Mode TTS) */}
      {state === 'speaking' && (
        <g>
          <circle
            cx="60"
            cy="52"
            r="38"
            stroke="#3b82f6"
            strokeWidth="2"
            strokeOpacity="0.7"
            fill="none"
            className="nova-wave"
          />
          <circle
            cx="60"
            cy="52"
            r="38"
            stroke="#f97316"
            strokeWidth="1.6"
            strokeOpacity="0.65"
            fill="none"
            className="nova-wave-delay"
          />
        </g>
      )}

      {/* Ombre portée au sol (corps complet uniquement) */}
      {!headOnly && (
        <ellipse
          cx="60"
          cy="124"
          rx="28"
          ry="6"
          fill={groundShadowColor}
        />
      )}

      {/* Étincelles solaires (Mode Succès) */}
      {state === 'success' && (
        <g className="nova-spark">
          <path
            d="M16 26 L19 32 L25 35 L19 38 L16 44 L13 38 L7 35 L13 32 Z"
            fill="#fbbf24"
          />
          <path
            d="M104 20 L106.5 25 L111.5 27.5 L106.5 30 L104 35 L101.5 30 L96.5 27.5 L101.5 25 Z"
            fill="#f97316"
          />
        </g>
      )}

      {/* Antenne latérale orange */}
      <g className="nova-antenna">
        <rect x="57" y="13" width="6" height="12" rx="3" fill={`url(#${darkJoint})`} />
        <circle cx="60" cy="11" r="5.2" fill={`url(#${orangeAccent})`} />
        <circle cx="58.3" cy="9.4" r="1.6" fill="#fef3c7" fillOpacity="0.9" />
      </g>

      {/* Petit corps compact façon Mario */}
      {!headOnly && (
        <g>
          {/* Mini jetpack / réacteur */}
          <rect x="36" y="88" width="48" height="14" rx="6" fill={`url(#${darkJoint})`} />

          {/* Bras gauche + gantelet */}
          <g transform={state === 'success' ? 'rotate(-42 36 92)' : undefined}>
            <rect x="24" y="86" width="14" height="15" rx="6" fill={`url(#${blueArmor})`} />
            <circle cx="29" cy="103" r="8.5" fill={`url(#${orangeAccent})`} />
            <circle cx="26.5" cy="100.5" r="2.2" fill="#fed7aa" fillOpacity="0.85" />
          </g>

          {/* Bras droit + gantelet */}
          <g transform={state === 'success' ? 'rotate(42 84 92)' : undefined}>
            <rect x="82" y="86" width="14" height="15" rx="6" fill={`url(#${blueArmor})`} />
            <circle cx="91" cy="103" r="8.5" fill={`url(#${orangeAccent})`} />
            <circle cx="88.5" cy="100.5" r="2.2" fill="#fed7aa" fillOpacity="0.85" />
          </g>

          {/* Torse robuste chibi */}
          <rect x="39" y="81" width="42" height="29" rx="11" fill={`url(#${blueArmor})`} stroke="#93c5fd" strokeOpacity="0.35" strokeWidth="1" />
          {/* Ceinture / plastron sombre */}
          <rect x="44" y="99" width="32" height="6" rx="3" fill={`url(#${darkJoint})`} />
          {/* Emblème "N" orange sur le torse */}
          <circle cx="60" cy="91" r="7.5" fill="#0a0f1a" stroke={`url(#${orangeAccent})`} strokeWidth="1.8" />
          <path
            d="M56.5 94.5V87.5L63.5 94.5V87.5"
            stroke={`url(#${orangeAccent})`}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Bottes mécaniques arrondies façon Mario */}
          <rect x="41" y="107" width="16" height="13" rx="6.5" fill={`url(#${orangeAccent})`} />
          <rect x="40" y="116" width="18" height="4.5" rx="2.2" fill="#0f172a" />
          <rect x="63" y="107" width="16" height="13" rx="6.5" fill={`url(#${orangeAccent})`} />
          <rect x="62" y="116" width="18" height="4.5" rx="2.2" fill="#0f172a" />
        </g>
      )}

      {/* === GROSSE TÊTE CARRÉE (~55 % de la hauteur) === */}
      <g>
        {/* Écouteurs / capteurs audio latéraux */}
        <rect x="19" y="42" width="9" height="22" rx="4.5" fill={`url(#${orangeAccent})`} />
        <rect x="92" y="42" width="9" height="22" rx="4.5" fill={`url(#${orangeAccent})`} />
        <rect x="21" y="47" width="3" height="12" rx="1.5" fill="#fef3c7" fillOpacity="0.6" />
        <rect x="96" y="47" width="3" height="12" rx="1.5" fill="#fef3c7" fillOpacity="0.6" />

        {/* Casque carré biseauté 256-bit */}
        <rect
          x="25"
          y="23"
          width="70"
          height="59"
          rx="16"
          fill={`url(#${blueArmor})`}
          stroke="#bfdbfe"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />

        {/* Crête frontale orange solaire */}
        <rect x="47" y="21" width="26" height="7" rx="3.5" fill={`url(#${orangeAccent})`} />

        {/* Visière en verre sombre spéculaire */}
        <rect
          x="33"
          y="34"
          width="54"
          height="36"
          rx="11"
          fill={`url(#${visorGrad})`}
          stroke="#60a5fa"
          strokeOpacity="0.35"
          strokeWidth="1"
        />

        {/* Reflet spéculaire diagonale verre */}
        <path
          d="M39 38 H56 L45 64 H36 C35 64 35 63 35 62 V43 C35 40 36.8 38 39 38 Z"
          fill="#ffffff"
          fillOpacity="0.08"
        />

        {/* Yeux expressifs lumineux */}
        {state === 'success' ? (
          <g style={{ filter: `drop-shadow(0 0 6px ${eyeGlow})` }}>
            <path d="M44 55 Q49 46 54 55" stroke={eyeColor} strokeWidth="4.2" strokeLinecap="round" fill="none" />
            <path d="M66 55 Q71 46 76 55" stroke={eyeColor} strokeWidth="4.2" strokeLinecap="round" fill="none" />
          </g>
        ) : state === 'thinking' ? (
          <g style={{ filter: `drop-shadow(0 0 6px ${eyeGlow})` }}>
            <rect x="43" y="47" width="12" height="10" rx="5" fill={eyeColor} />
            <rect x="65" y="49" width="12" height="6" rx="3" fill={eyeColor} />
            <circle cx="46.5" cy="50" r="2" fill="#ffffff" />
            <circle cx="69" cy="51.2" r="1.4" fill="#ffffff" />
          </g>
        ) : (
          <g style={{ filter: `drop-shadow(0 0 6px ${eyeGlow})` }}>
            <rect x="43" y="45" width="12" height="14" rx="6" fill={eyeColor} />
            <rect x="65" y="45" width="12" height="14" rx="6" fill={eyeColor} />
            <circle cx="46.8" cy="48.8" r="2.6" fill="#ffffff" />
            <circle cx="68.8" cy="48.8" r="2.6" fill="#ffffff" />
          </g>
        )}

        {/* Égaliseur vocal minimaliste sur la visière en mode speaking */}
        {state === 'speaking' && (
          <g fill="#f97316">
            <rect x="53" y="61" width="2.6" height="5" rx="1.3" />
            <rect x="57.2" y="59" width="2.6" height="8" rx="1.3" />
            <rect x="61.4" y="60.5" width="2.6" height="6" rx="1.3" />
            <rect x="65.6" y="62" width="2.6" height="3.5" rx="1.3" />
          </g>
        )}
      </g>
    </svg>
  );
};
